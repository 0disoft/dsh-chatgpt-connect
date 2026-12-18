import { useState } from "react";
import type { Policy } from "../plugin/advisor-budget.ts";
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
        <b>{t("advisor.limits")}</b>{" "}
        <span className="cg-review-today">
          {t("usage.today")} {t("usage.requests")} {format(today.calls)}
          {policy.calls > 0 && " / " + format(policy.calls)} ·{" "}
          {format(today.input + today.output)}
          {policy.tokens > 0 && " / " + format(policy.tokens)}{" "}
          {t("statistics.tokens")}
        </span>
        {reached && " · " + t("usage.reached")}
      </summary>
      {model && (
        <ReviewForm
          key={JSON.stringify([state.accountId, model, policy])}
          {...{ model, policy, t, run, disabled }}
        />
      )}
      <details className="cg-review-stats">
        <summary>{t("advisor.stats")}</summary>
        {[today, week].map((row, i) => (
          <div className="cg-compare" key={i}>
            <b>{i ? t("usage.days", weekDays) : t("usage.today")} · UTC</b>
            <div className="cg-row">
              <span>
                {t("usage.requests")} {format(row.calls)}
              </span>
              <span>
                {t("advisor.success")} {format(row.success)}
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
      </details>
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

function ReviewForm({
  policy,
  model,
  t,
  run,
  disabled,
}: Pick<ConnectionState, "t" | "run" | "disabled"> & {
  policy: Policy;
  model: string;
}) {
  const [trigger, setTrigger] = useState<string>(policy.trigger ?? "always");
  const [postReview, setPostReview] = useState(policy.postReview ?? false);
  const [onRepeat, setOnRepeat] = useState(policy.onRepeat ?? false);
  const minimum = minimumReviews(postReview, onRepeat);
  return (
    <form
      className="cg-review-form"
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
      <div className="cg-review-fields">
        <label>
          {t("advisor.trigger")}
          <select
            name="trigger"
            disabled={disabled}
            value={trigger}
            onChange={(e) => setTrigger(e.currentTarget.value)}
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
      </div>
      {trigger === "smart" && (
        <p className="cg-muted">{t("advisor.smartHint")}</p>
      )}
      {trigger === "manual" && (
        <p className="cg-muted">{t("advisor.manualHint")}</p>
      )}
      <div className="cg-review-extras">
        <label className="cg-extra">
          <input
            type="checkbox"
            disabled={disabled}
            checked={postReview}
            onChange={(e) => setPostReview(e.currentTarget.checked)}
            name="postReview"
          />
          {t("advisor.postReview")}
        </label>
        <label className="cg-extra">
          <input
            type="checkbox"
            disabled={disabled}
            checked={onRepeat}
            onChange={(e) => setOnRepeat(e.currentTarget.checked)}
            name="onRepeat"
          />
          {t("advisor.onRepeat")}
        </label>

        {minimum > 1 && <p className="cg-muted">{t("advisor.extraHelp")}</p>}
      </div>
      <div className="cg-review-budget">
        <div className="cg-review-fields">
          <label>
            {t("advisor.turn")}
            <input
              type="number"
              min={minimum}
              max={advisorLimits.maxPerTurn}
              required
              name="turn"
              defaultValue={policy.turn}
              disabled={disabled}
            />
          </label>
          <label>
            {t("advisor.dailyCalls")}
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
            {t("advisor.dailyTokens")}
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
        </div>
        {minimum > 1 && (
          <p className="cg-muted" role="status">
            {t("advisor.minimum", minimum)}
          </p>
        )}
        <p className="cg-muted">{t("advisor.daily")}</p>
      </div>
      <div className="cg-review-save">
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
        <button className="cg-main" disabled={disabled}>
          {t("profiles.save")}
        </button>
      </div>
      <details className="cg-review-help">
        <summary>{t("advisor.help")}</summary>
        <p>{t("advisor.routing")}</p>
        <p>{t("advisor.rules")}</p>
      </details>
    </form>
  );
}
