import { useState } from "react";
import type { Policy } from "../plugin/advisor-budget.ts";
import {
  advisorLimits,
  minimumReviews,
  type ExternalAdvisor,
} from "../plugin/contract.ts";
import { AdvisorHistory } from "./AdvisorHistory.tsx";
import type { ConnectionState } from "./useConnection.ts";
import { weekDays } from "../plugin/usage-period.ts";

function groupExternal(list: ExternalAdvisor[]) {
  const groups = new Map<
    string,
    { provider: string; providerName: string; items: ExternalAdvisor[] }
  >();
  for (const item of list) {
    let group = groups.get(item.provider);
    if (!group) {
      group = {
        provider: item.provider,
        providerName: item.providerName,
        items: [],
      };
      groups.set(item.provider, group);
    }
    group.items.push(item);
  }
  return [...groups.values()];
}

export function AdvisorSection({
  t,
  ask,
  state,
  active,
  disabled,
  run,
  onOpenModels,
}: Pick<
  ConnectionState,
  "t" | "ask" | "state" | "active" | "disabled" | "run"
> & { onOpenModels?: () => void }) {
  if (!state) return null;
  const favorites = state.prefs?.favorites ?? [];
  const chatgptChoices = active
    ? state.models.filter((m) => favorites.includes(m.id))
    : [];
  const externalChoices = state.externalAdvisors ?? [];
  const externalGroups = groupExternal(externalChoices);
  if (!active && !externalChoices.length && !state.advisor)
    return <p className="cg-muted">{t("account.disconnected")}</p>;
  const hasAnyChoice = chatgptChoices.length > 0 || externalChoices.length > 0;
  const advisorListed =
    !!state.advisor &&
    (chatgptChoices.some((m) => m.id === state.advisor) ||
      externalChoices.some((m) => m.key === state.advisor));
  const selectedEfforts =
    state.models.find((m) => m.id === state.advisor)?.efforts ??
    externalChoices.find((m) => m.key === state.advisor)?.efforts ??
    [];
  return (
    <section className="cg-card">
      <label className="cg-row">
        <strong>{t("advisor.title")}</strong>
        <select
          aria-label={t("advisor.title")}
          disabled={disabled || (!state.advisor && !hasAnyChoice)}
          value={state.advisor ?? ""}
          onChange={async (event) => {
            const next = event.currentTarget.value;
            if (!next && state.advisor)
              void run("advisor-off", false, state.advisor);
            else if (next) {
              const ext = externalChoices.find((m) => m.key === next);
              const prompt = ext
                ? t("advisor.confirmExternal", ext.providerName)
                : t("advisor.confirm");
              if (await ask(prompt)) void run("advise", false, next);
            }
          }}
        >
          <option value="">{t("advisor.off")}</option>
          {state.advisor && !advisorListed && (
            <option value={state.advisor}>
              {state.advisor} · {t("account.unavailable")}
            </option>
          )}
          {chatgptChoices.length > 0 &&
            (externalGroups.length > 0 ? (
              <optgroup label="ChatGPT Connect">
                {chatgptChoices.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ) : (
              chatgptChoices.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))
            ))}
          {externalGroups.map((group) => (
            <optgroup key={group.provider} label={group.providerName}>
              {group.items.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {!state.advisor && (
        <div className="cg-row">
          <p className="cg-muted">
            {hasAnyChoice ? t("advisor.chooseMenu") : t("advisor.hint")}
          </p>
          {active && !favorites.length && onOpenModels && (
            <button type="button" className="cg-link" onClick={onOpenModels}>
              {t("ui.tabModels")}
            </button>
          )}
        </div>
      )}
      <AdvisorLimits
        t={t}
        state={state}
        run={run}
        disabled={disabled}
        efforts={selectedEfforts}
        defaultOpen
      />
    </section>
  );
}

export function AdvisorLimits({
  t,
  state,
  run,
  disabled,
  efforts = [],
  defaultOpen = false,
}: Pick<ConnectionState, "t" | "state" | "run" | "disabled"> & {
  efforts?: string[];
  defaultOpen?: boolean;
}) {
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
    <details className="cg-tune cg-advisor" open={defaultOpen}>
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
          {...{ accountId: state.accountId, model, policy, efforts, t, run, disabled }}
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
  accountId,
  policy,
  model,
  efforts,
  t,
  run,
  disabled,
}: Pick<ConnectionState, "t" | "run" | "disabled"> & {
  accountId?: string;
  policy: Policy;
  model: string;
  efforts: string[];
}) {
  const [dirty, setDirty] = useState(false);
  const serverKey = JSON.stringify([accountId, model, policy]);
  const [lockedKey, setLockedKey] = useState(serverKey);
  const [trigger, setTrigger] = useState<string>(policy.trigger ?? "always");
  const [postReview, setPostReview] = useState(policy.postReview ?? false);
  const [onRepeat, setOnRepeat] = useState(policy.onRepeat ?? false);
  if (!dirty && lockedKey !== serverKey) {
    setLockedKey(serverKey);
    setTrigger(policy.trigger ?? "always");
    setPostReview(policy.postReview ?? false);
    setOnRepeat(policy.onRepeat ?? false);
  }
  const minimum = minimumReviews(postReview, onRepeat);
  const effortChoices = [...new Set([...efforts, ...(policy.effort && policy.effort !== "default" ? [policy.effort] : [])])];
  return (
    <form
      key={lockedKey}
      className="cg-review-form"
      onChange={() => setDirty(true)}
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const effort = String(data.get("effort") ?? "");
        const maxWords = Number(data.get("maxWords"));
        const allMainProviders = data.has("allMainProviders");
        const ok = await run(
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
            ...(effort ? { effort } : {}),
            ...(maxWords && maxWords !== advisorLimits.words.default
              ? { maxWords }
              : {}),
            ...(allMainProviders ? { allMainProviders: true } : {}),
            ...(policy.toolPatterns ? { toolPatterns: policy.toolPatterns } : {}),
          }),
        );
        if (ok) {
          setDirty(false);
          setLockedKey(serverKey);
        }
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
        <label>
          {t("advisor.effort")}
          <select
            name="effort"
            disabled={disabled}
            defaultValue={policy.effort ?? ""}
          >
            <option value="">{t("ui.auto")}</option>
            <option value="default">{t("models.default")}</option>
            {effortChoices.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("advisor.maxWords")}
          <input
            type="number"
            min={advisorLimits.words.min}
            max={advisorLimits.words.max}
            step={50}
            required
            name="maxWords"
            defaultValue={policy.maxWords ?? advisorLimits.words.default}
            disabled={disabled}
          />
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
        <label className="cg-extra">
          <input
            type="checkbox"
            disabled={disabled}
            defaultChecked={policy.allMainProviders ?? false}
            name="allMainProviders"
          />
          {t("advisor.allMain")}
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
