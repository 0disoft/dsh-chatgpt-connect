import { advisorLimits, minimumReviews } from "../plugin/contract.ts";
import { AdvisorHistory } from "./AdvisorHistory.tsx";
import type { ConnectionState } from "./useConnection.ts";
import { weekDays } from "../plugin/usage-period.ts";

export function AdvisorLimits({
  t,
  state,
  run,
  disabled,
}: Pick<ConnectionState, "t" | "state" | "run" | "disabled">) {
  const report = state?.advisorReport;
  if (!report) return null;
  const { policy, today, week } = report;
  const model = state.advisor;
  const format = (n: number) => n.toLocaleString(t.locale);
  const reached =
    (policy.calls > 0 && today.calls >= policy.calls) ||
    (policy.tokens > 0 && today.input + today.output >= policy.tokens);
  if (!model && !week.calls && !report.history?.recent.length) return null;
  return (
    <details className="cg-tune cg-advisor">
      <summary>
        {t("advisor.limits")} · {t("usage.today")} {format(today.calls)}
        {policy.calls > 0 && " / " + format(policy.calls)} ·{" "}
        {format(today.input + today.output)}
        {policy.tokens > 0 && " / " + format(policy.tokens)}{" "}
        {t("statistics.tokens")}
        {reached && " · " + t("usage.reached")}
      </summary>
      {model && (
        <>
          <p className="cg-muted">{t("advisor.routing")}</p>
          <p className="cg-muted">{t("advisor.rules")}</p>
          <p className="cg-muted">{t("advisor.extraHelp")}</p>
          <form
            onChange={(e) => {
              const form = e.currentTarget;
              const data = new FormData(form);
              const turn = form.querySelector('input[name="turn"]');
              if (turn instanceof HTMLInputElement)
                turn.min = String(
                  minimumReviews(data.has("postReview"), data.has("onRepeat")),
                );
            }}
            key={JSON.stringify([state.accountId, model, policy])}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              void run(
                "advisor-policy",
                false,
                model,
                JSON.stringify({
                  postReview: data.has("postReview"),
                  onRepeat: data.has("onRepeat"),
                  trigger: data.get("trigger"),
                  preset: data.get("preset"),
                  turn: Number(data.get("turn")),
                  calls: Number(data.get("calls")),
                  tokens: Number(data.get("tokens")),
                  continueOnFailure: data.get("failure") === "solo",
                }),
              );
            }}
          >
            <label>
              {t("advisor.trigger")}
              <select
                name="trigger"
                disabled={disabled}
                defaultValue={policy.trigger ?? "always"}
              >
                <option value="always">{t("advisor.always")}</option>
                <option value="smart">{t("advisor.smart")}</option>
                <option value="manual">{t("advisor.manual")}</option>
              </select>
            </label>
            <label>
              {t("advisor.preset")}
              <select
                name="preset"
                disabled={disabled}
                defaultValue={policy.preset ?? "balanced"}
              >
                <option value="balanced">{t("advisor.balanced")}</option>
                <option value="architect">{t("advisor.architect")}</option>
                <option value="reviewer">{t("advisor.reviewer")}</option>
                <option value="performance">{t("advisor.performance")}</option>
                <option value="devil">{t("advisor.devil")}</option>
              </select>
            </label>
            <label className="cg-extra">
              <input
                type="checkbox"
                disabled={disabled}
                defaultChecked={policy.postReview ?? false}
                name="postReview"
              />
              {t("advisor.postReview")}
            </label>
            <label className="cg-extra">
              <input
                type="checkbox"
                disabled={disabled}
                defaultChecked={policy.onRepeat ?? false}
                name="onRepeat"
              />
              {t("advisor.onRepeat")}
            </label>
            <label>
              {t("advisor.turn")}
              <input
                type="number"
                min={minimumReviews(policy.postReview, policy.onRepeat)}
                max={advisorLimits.maxPerTurn}
                required
                name="turn"
                defaultValue={policy.turn}
                disabled={disabled}
              />
            </label>
            <label>
              {t("statistics.dayRequests")}
              <input
                type="number"
                min={advisorLimits.calls.min}
                max={advisorLimits.calls.max}
                required
                name="calls"
                defaultValue={policy.calls}
                disabled={disabled}
              />
            </label>
            <label>
              {t("statistics.dayTokens")}
              <input
                type="number"
                min={advisorLimits.tokens.min}
                max={advisorLimits.tokens.max}
                required
                name="tokens"
                defaultValue={policy.tokens}
                disabled={disabled}
              />
            </label>
            <label>
              {t("advisor.failure")}
              <select
                name="failure"
                disabled={disabled}
                defaultValue={policy.continueOnFailure ? "solo" : "block"}
              >
                <option value="block">{t("advisor.block")}</option>
                <option value="solo">{t("advisor.solo")}</option>
              </select>
            </label>
            <button disabled={disabled}>{t("profiles.save")}</button>
          </form>
        </>
      )}
      {[today, week].map((row, i) => (
        <div className="cg-compare" key={i}>
          <b>{i ? t("usage.days", weekDays) : t("usage.today")} · UTC</b>
          <div className="cg-row">
            <span>
              {t("usage.requests")} {format(row.calls)}
            </span>
            <span>
              {t("statistics.success")} {format(row.success)}
            </span>
            <span>
              {t("usage.duration")} {format(row.duration)} ms
            </span>
          </div>
          <div className="cg-row">
            <span>
              {t("usage.uncached")} + {t("usage.cached")} {format(row.input)}
            </span>
            <span>
              {t("usage.output")} {format(row.output)}
            </span>
          </div>
          {row.missing > 0 && (
            <small>{t("usage.unreported", row.missing)}</small>
          )}
        </div>
      ))}
      {report.history && (
        <AdvisorHistory
          key={state.accountId}
          history={report.history}
          run={run}
          t={t}
          disabled={disabled}
        />
      )}
    </details>
  );
}
