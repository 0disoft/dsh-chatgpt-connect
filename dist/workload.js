import { accountingStatement } from "./operations.js";
export const modes = [
    "text",
    "tools",
    "call",
    "image",
    "mixed",
    "probe",
    "advisor",
];
export const sizes = ["small", "medium", "large", "unknown"];
const mediumStart = 4096;
const largeStart = 32768;
export const inputRanges = {
    small: { min: 0, max: mediumStart - 1 },
    medium: { min: mediumStart, max: largeStart - 1 },
    large: { min: largeStart, max: Infinity },
};
export function inputSize(tokens) {
    if (!tokens)
        return "unknown";
    const n = tokens.inputTokens + (tokens.cacheReadTokens ?? 0);
    return n < mediumStart ? "small" : n < largeStart ? "medium" : "large";
}
export const workloadSchema = `
CREATE TABLE IF NOT EXISTS workload_daily(
 id TEXT NOT NULL,day TEXT NOT NULL,model TEXT NOT NULL,
 mode TEXT NOT NULL CHECK(mode IN ('text','tools','call','image','mixed','probe','advisor')),
 size TEXT NOT NULL CHECK(size IN ('small','medium','large','unknown')),
 n INTEGER NOT NULL,completed INTEGER NOT NULL,failed INTEGER NOT NULL,limited INTEGER NOT NULL,cancelled INTEGER NOT NULL,
 text_n INTEGER NOT NULL,text_ms INTEGER NOT NULL,speed_n INTEGER NOT NULL,output INTEGER NOT NULL,ms INTEGER NOT NULL,
 PRIMARY KEY(id,day,model,mode,size)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS clear_workload AFTER DELETE ON usage_daily BEGIN
 DELETE FROM workload_daily WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
END;`;
export function speedSample({ outcome, tokens, textMs, elapsedMs }) {
    if (outcome === "completed" &&
        tokens &&
        textMs !== undefined &&
        elapsedMs > textMs)
        return { output: tokens.outputTokens, ms: elapsedMs - textMs };
    return null;
}
export function recordWorkload(db, id, day, model, a, speed = speedSample(a)) {
    if (!a.mode)
        return;
    const done = a.outcome === "completed";
    const timed = done && a.textMs !== undefined;
    accountingStatement(db, `INSERT INTO workload_daily(id,day,model,mode,size,n,completed,failed,limited,cancelled,text_n,text_ms,speed_n,output,ms) VALUES(?,?,?,?,?,1,?,?,?,?,?,?,?,?,?)
 ON CONFLICT(id,day,model,mode,size) DO UPDATE SET n=n+1,
 completed=completed+excluded.completed, failed=failed+excluded.failed, limited=limited+excluded.limited,
 cancelled=cancelled+excluded.cancelled,text_n=text_n+excluded.text_n,text_ms=text_ms+excluded.text_ms,
 speed_n=speed_n+excluded.speed_n,output=output+excluded.output,ms=ms+excluded.ms`).run(id, day, model, a.mode, inputSize(a.tokens), Number(done), Number(a.outcome === "failed"), Number(a.outcome === "limited"), Number(a.outcome === "cancelled"), Number(timed), timed ? a.textMs : 0, Number(speed !== null), speed?.output ?? 0, speed?.ms ?? 0);
}
export function workloads(db, id, from, through) {
    return db
        .prepare(`SELECT model,mode,size,SUM(n) n,SUM(completed) completed,SUM(failed) failed,SUM(limited) limited,SUM(cancelled) cancelled,
 SUM(text_n) textN,SUM(text_ms) textMs,SUM(speed_n) speedN,SUM(output) output,SUM(ms) ms,
 MAX(CASE WHEN completed>0 THEN day END) lastSuccess
 FROM workload_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY model,mode,size`)
        .all(id, from, through);
}
