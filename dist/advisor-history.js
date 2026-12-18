import { bump } from "./operations.js";
import { historyStart, utcDay, weekDays } from "./usage-period.js";
export const historySchema = `
CREATE TABLE IF NOT EXISTS advisor_history(
 id TEXT NOT NULL,day TEXT NOT NULL,request TEXT NOT NULL,
 model TEXT NOT NULL,main TEXT NOT NULL,stage TEXT NOT NULL,preset TEXT NOT NULL,
 reported TEXT,correction TEXT,
 PRIMARY KEY(id,day,request)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS clear_advisor_history AFTER DELETE ON advisor_attempt BEGIN
 DELETE FROM advisor_history WHERE id=OLD.id AND day=OLD.day AND request=OLD.request;
END;
CREATE INDEX IF NOT EXISTS advisor_started ON advisor_attempt(id,started DESC,request DESC);`;
export const decisions = [
    "applied",
    "partial",
    "declined",
    "unchanged",
];
export function isAssessment(value) {
    return decisions.some((d) => d === value);
}
export function describe(db, id, ticket, model, context) {
    db.prepare("INSERT INTO advisor_history(id,day,request,model,main,stage,preset) VALUES(?,?,?,?,?,?,?)").run(id, ticket.day, ticket.request, model, context.main, context.manual ? "consultation" : context.stage, context.preset);
}
export function assess(db, id, model, ticket, decision, source) {
    if (!isAssessment(decision) && !(source === "user" && decision === null))
        throw Error("INVALID_REQUEST");
    const update = source === "agent" ? "reported=?" : "correction=?";
    const changed = db
        .prepare(`UPDATE advisor_history SET ${update} WHERE id=? AND day=? AND request=? AND model=? AND EXISTS(
 SELECT 1 FROM advisor_attempt a WHERE a.id=advisor_history.id AND a.day=advisor_history.day AND a.request=advisor_history.request AND a.ok=1)`)
        .run(decision, id, ticket.day, ticket.request, model);
    if (!changed.changes)
        throw Error("SESSION_CHANGED");
    bump(db, id);
}
function pairStats(db, id, from, today) {
    const rows = db
        .prepare(`SELECT h.main AS main, h.model AS advisor,
       COUNT(*) AS calls,
       COALESCE(SUM(CASE WHEN a.ok=1 THEN 1 ELSE 0 END),0) AS success,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='applied' THEN 1 ELSE 0 END),0) AS applied,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='partial' THEN 1 ELSE 0 END),0) AS partial,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='declined' THEN 1 ELSE 0 END),0) AS declined,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='unchanged' THEN 1 ELSE 0 END),0) AS unchanged,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported) IS NULL THEN 1 ELSE 0 END),0) AS unknown,
       AVG(CASE WHEN a.elapsed IS NOT NULL THEN a.elapsed END) AS avgElapsed,
       COALESCE(SUM(CASE WHEN a.input IS NOT NULL THEN a.input+COALESCE(a.output,0) ELSE 0 END),0) AS totalTokens,
       COUNT(a.input) AS tokenSamples
       FROM advisor_attempt a
       JOIN advisor_history h USING(id,day,request)
       WHERE a.id=? AND a.day BETWEEN ? AND ?
       GROUP BY h.main, h.model
       ORDER BY calls DESC, h.model ASC, h.main ASC`)
        .all(id, from, today);
    return rows.map((row) => {
        const applied = Number(row.applied);
        const partial = Number(row.partial);
        const declined = Number(row.declined);
        const rated = applied + partial + declined;
        const totalTokens = Number(row.totalTokens);
        const tokenSamples = Number(row.tokenSamples);
        return {
            main: String(row.main),
            advisor: String(row.advisor),
            calls: Number(row.calls),
            success: Number(row.success),
            applied,
            partial,
            declined,
            unchanged: Number(row.unchanged),
            unknown: Number(row.unknown),
            adoptionPct: rated ? Math.round((1000 * (applied + partial)) / rated) / 10 : null,
            avgElapsedMs: row.avgElapsed === null ? null : Math.round(Number(row.avgElapsed)),
            totalTokens,
            avgTokens: tokenSamples ? Math.round(totalTokens / tokenSamples) : null,
        };
    });
}
export function history(db, id, now) {
    const today = utcDay(now);
    const recent = db
        .prepare(`SELECT day,request,started,ok,elapsed,input,output,model,main,stage,preset,reported,correction
 FROM advisor_attempt JOIN advisor_history USING(id,day,request)
 WHERE id=? AND day BETWEEN ? AND ? ORDER BY started DESC,request DESC LIMIT 30`)
        .all(id, historyStart(now), today)
        .map((row) => ({
        day: String(row.day),
        request: String(row.request),
        started: Number(row.started),
        success: row.ok === null ? null : row.ok === 1,
        elapsed: row.elapsed === null ? null : Number(row.elapsed),
        tokens: row.input === null ? null : Number(row.input) + Number(row.output),
        model: String(row.model),
        main: String(row.main),
        stage: String(row.stage),
        preset: String(row.preset),
        reported: isAssessment(row.reported) ? row.reported : null,
        correction: isAssessment(row.correction) ? row.correction : null,
    }));
    const empty = () => ({
        applied: 0,
        partial: 0,
        declined: 0,
        unchanged: 0,
        unknown: 0,
    });
    const counts = empty();
    const byStage = {
        plan: empty(),
        consultation: empty(),
        implementation: empty(),
        diagnosis: empty(),
    };
    for (const row of db
        .prepare(`SELECT stage,coalesce(correction,reported) decision,count(*) n FROM advisor_attempt JOIN advisor_history USING(id,day,request)
 WHERE id=? AND day BETWEEN ? AND ? AND ok=1 GROUP BY stage,decision`)
        .all(id, utcDay(now, weekDays - 1), today)) {
        const key = isAssessment(row.decision) ? row.decision : "unknown";
        counts[key] += Number(row.n);
        const stage = String(row.stage);
        if (Object.hasOwn(byStage, stage))
            byStage[stage][key] += Number(row.n);
    }
    return {
        recent,
        counts,
        byStage,
        byPair: pairStats(db, id, utcDay(now, weekDays - 1), today),
        byPair30d: pairStats(db, id, historyStart(now), today),
    };
}
