import { SectionLinks } from "./SectionLinks.tsx";
import { useExternalAdvisors } from "./useExternalAdvisors.ts";
import { DockPreference } from "./AdvisorDock.tsx";
import { useEffect, useState, type ReactNode } from "react";
import type { Policy } from "../plugin/advisor-budget.ts";
import {
  advisorLimits,
  minimumReviews,
  type ExternalAdvisor,
} from "../plugin/contract.ts";
import { AdvisorHistory } from "./AdvisorHistory.tsx";
import type { ConnectionState } from "./useConnection.ts";
import { previewReview } from "../plugin/advisor-preview.ts";
import type { AdvisorReport } from "../plugin/contract.ts";
import { dayMs, weekDays } from "../plugin/usage-period.ts";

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

function AdvisorOptions({
  chatgptChoices,
  externalGroups,
}: {
  chatgptChoices: NonNullable<ConnectionState["state"]>["models"];
  externalGroups: ReturnType<typeof groupExternal>;
}) {
  return (
    <>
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
    </>
  );
}

const dualPairPresets = [
  { key: "advisor.pairArchDevil", primary: "architect", secondary: "devil" },
  {
    key: "advisor.pairReviewPerf",
    primary: "reviewer",
    secondary: "performance",
  },
  { key: "advisor.pairBalDevil", primary: "balanced", secondary: "devil" },
] as const;

function advisorDisplayName(
  key: string,
  chatgptChoices: NonNullable<ConnectionState["state"]>["models"],
  externalChoices: ExternalAdvisor[],
) {
  return (
    chatgptChoices.find((m) => m.id === key)?.name ??
    externalChoices.find((m) => m.key === key)?.name ??
    key
  );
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
  const external = useExternalAdvisors(state, true);
  if (!state) return null;
  const favorites = state.prefs?.favorites ?? [];
  const chatgptChoices = active
    ? state.models.filter((m) => favorites.includes(m.id))
    : [];
  const externalChoices = external ?? [];
  const externalGroups = groupExternal(externalChoices);
  if (!active && !externalChoices.length && !state.advisor && !state.advisorReport?.history.recent.length)
    return (
      <>
        <p className="cg-muted">{t(external === undefined && state.accountId && !state.pending ? "usage.loading" : "account.disconnected")}</p>
        <DockPreference label={t("live.show")} />
      </>
    );
  const hasAnyChoice = chatgptChoices.length > 0 || externalChoices.length > 0;
  const advisorListed =
    !!state.advisor &&
    (chatgptChoices.some((m) => m.id === state.advisor) ||
      externalChoices.some((m) => m.key === state.advisor));
  const selectedEfforts =
    state.models.find((m) => m.id === state.advisor)?.efforts ??
    externalChoices.find((m) => m.key === state.advisor)?.efforts ??
    [];
  const chooseAdvisor = async (next: string) => {
    if (!next && state.advisor) return run("advisor-off", false, state.advisor);
    const ext = externalChoices.find(m => m.key === next);
    if (!ext && !chatgptChoices.some(m => m.id === next)) return;
    const prompt = ext ? t("advisor.confirmExternal", ext.providerName) : t("advisor.confirm");
    if (await ask(prompt)) await run("advise", false, next);
  };
  return (
    <section className="cg-section">
      <div className="cg-row cg-review-choice">
        <h3>{t("advisor.title")}</h3>
        <select
          aria-label={t("advisor.title")}
          disabled={disabled || (!state.advisor && !hasAnyChoice)}
          value={state.advisor ?? ""}
          onChange={(event) => void chooseAdvisor(event.currentTarget.value)}
        >
          <option value="">{t("advisor.off")}</option>
          {state.advisor && !advisorListed && (
            <option value={state.advisor}>
              {state.advisor} · {t("account.unavailable")}
            </option>
          )}
          <AdvisorOptions
            chatgptChoices={chatgptChoices}
            externalGroups={externalGroups}
          />
        </select>
      </div>
      {state.advisor && state.advisorReport?.policy.secondary && (
        <p className="cg-muted cg-dual-summary">
          <b>{t("advisor.dualBadge")}</b>:{" "}
          {advisorDisplayName(state.advisor, chatgptChoices, externalChoices)} ·{" "}
          {t(`advisor.${state.advisorReport.policy.preset ?? "balanced"}`)} +{" "}
          {advisorDisplayName(
            state.advisorReport.policy.secondary.model,
            chatgptChoices,
            externalChoices,
          )}{" "}
          ·{" "}
          {t(
            `advisor.${state.advisorReport.policy.secondary.preset ?? state.advisorReport.policy.preset ?? "balanced"}`,
          )}
        </p>
      )}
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
      <DockPreference label={t("live.show")} />
      <AdvisorLimits
        chooseAdvisor={chooseAdvisor}
        t={t}
        ask={ask}
        state={state}
        run={run}
        disabled={disabled}
        efforts={selectedEfforts}
        chatgptChoices={chatgptChoices}
        externalChoices={externalChoices}
      />
    </section>
  );
}

export function AdvisorLimits({
  chooseAdvisor,
  t,
  ask,
  state,
  run,
  disabled,
  efforts = [],
  chatgptChoices = [],
  externalChoices = [],
}: Pick<ConnectionState, "t" | "state" | "run" | "disabled"> & {
  chooseAdvisor: (key: string) => void;
  ask?: ConnectionState["ask"];
  efforts?: string[];
  chatgptChoices?: NonNullable<ConnectionState["state"]>["models"];
  externalChoices?: ExternalAdvisor[];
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
  const budgetHeading = (
      <h3 className="cg-budget-heading">
        <b>{t("advisor.limits")}</b>{" "}
        <span className="cg-review-today">
          {t("usage.today")} {t("usage.requests")} {format(today.calls)}
          {policy.calls > 0 && " / " + format(policy.calls)} ·{" "}
          {format(today.input + today.output)}
          {policy.tokens > 0 && " / " + format(policy.tokens)}{" "}
          {t("statistics.tokens")}
        </span>
        {reached && " · " + t("usage.reached")}
      </h3>
  );
  return (
    <section className="cg-tune cg-advisor">
      <SectionLinks label={t("advisor.title")} links={[
        !!model && [".cg-review-budget",t("advisor.limits")],
        [".cg-review-stats",t("advisor.stats")],
        !!report.history?.recent.length && [".cg-history",t("history.title")]
      ]}/>
      {!model && budgetHeading}
      {model && (
        <ReviewForm key={JSON.stringify([state.accountId, model])}
          {...{
            budgetHeading,
            accountId: state.accountId,
            model,
            policy,
            report,
            efforts,
            chatgptChoices,
            externalChoices,
            t,
            ask,
            run,
            disabled,
          }}
        />
      )}
      <section className="cg-review-stats">
        <h3>{t("advisor.stats")} · UTC</h3>
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">{t("usage.today")}</th>
              <th scope="col">{t("usage.days", weekDays)}</th>
            </tr>
          </thead>
          <tbody>
            {[
              [t("usage.requests"), format(today.calls), format(week.calls)],
              [
                t("advisor.success"),
                format(today.success),
                format(week.success),
              ],
              [
                t("usage.duration"),
                format(today.duration) + " ms",
                format(week.duration) + " ms",
              ],
              [
                t("usage.uncached") + " + " + t("usage.cachedTokens"),
                format(today.input),
                format(week.input),
              ],
              [t("usage.output"), format(today.output), format(week.output)],
            ].map(([label, dayValue, weekValue]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{dayValue}</td>
                <td>{weekValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {[today, week].map(
          (row, i) =>
            row.missing > 0 && (
              <small key={i}>
                {i ? t("usage.days", weekDays) : t("usage.today")} ·{" "}
                {t("usage.unreported", row.missing)}
              </small>
            ),
        )}
      </section>
      {report.history && (
        <AdvisorHistory
          key={state.accountId}
          history={report.history}
          chooseAdvisor={chooseAdvisor}
          available={new Set([
            ...chatgptChoices.map(m => m.id),
            ...externalChoices.map(m => m.key),
          ].filter(key => key !== model && key !== policy.secondary?.model))}
          run={run}
          t={t}
          disabled={disabled}
        />
      )}
    </section>
  );
}

function ReviewForm({
  budgetHeading,
  accountId,
  report,
  policy,
  model,
  efforts,
  chatgptChoices,
  externalChoices,
  t,
  ask,
  run,
  disabled,
}: Pick<ConnectionState, "t" | "run" | "disabled"> & {
  ask?: ConnectionState["ask"];
  budgetHeading: ReactNode;
  accountId?: string;
  policy: Policy;
  report: AdvisorReport;
  model: string;
  efforts: string[];
  chatgptChoices: NonNullable<ConnectionState["state"]>["models"];
  externalChoices: ExternalAdvisor[];
}) {
  const [dirty, setDirty] = useState(false);
  const [draft, setDraft] = useState<Pick<Policy, "calls" | "tokens" | "maxWords" | "continueOnFailure">>();
  const [length, setLength] = useState("");
  const day = report.budgetWindow?.day;
  const expiry = report.budgetWindow?.expires;
  useEffect(() => {
    if (!day) return;
    const reset = Date.parse(day) + dayMs;
    const delay = Math.min(expiry ?? reset, reset) - Date.now();
    const timer = setTimeout(() => void run("status", true), Math.max(0, delay) + 100);
    return () => clearTimeout(timer);
  }, [day, expiry, run]);
  const amount = (n: number | null) => n === null ? t("preview.unlimited") : n.toLocaleString(t.locale);
  const serverKey = JSON.stringify([accountId, model, policy]);
  const [lockedKey, setLockedKey] = useState(serverKey);
  const [trigger, setTrigger] = useState<string>(policy.trigger ?? "always");
  const [primaryPreset, setPrimaryPreset] = useState<string>(
    policy.preset ?? "balanced",
  );
  const [postReview, setPostReview] = useState(policy.postReview ?? false);
  const [onRepeat, setOnRepeat] = useState(policy.onRepeat ?? false);
  const [secondaryModel, setSecondaryModel] = useState(
    policy.secondary?.model ?? "",
  );
  const [secondaryPreset, setSecondaryPreset] = useState<string>(
    policy.secondary?.preset ??
      ((policy.preset ?? "balanced") === "devil" ? "architect" : "devil"),
  );
  const [secondaryMode, setSecondaryMode] = useState<string>(
    policy.secondary?.mode ?? "always",
  );
  const [secondaryEffort, setSecondaryEffort] = useState<string>(
    policy.secondary?.effort ?? "",
  );
  if (!dirty && lockedKey !== serverKey) {
    setLockedKey(serverKey);
    setTrigger(policy.trigger ?? "always");
    setPrimaryPreset(policy.preset ?? "balanced");
    setPostReview(policy.postReview ?? false);
    setOnRepeat(policy.onRepeat ?? false);
    setSecondaryModel(policy.secondary?.model ?? "");
    setSecondaryPreset(
      policy.secondary?.preset ??
        ((policy.preset ?? "balanced") === "devil" ? "architect" : "devil"),
    );
    setSecondaryMode(policy.secondary?.mode ?? "always");
    setSecondaryEffort(policy.secondary?.effort ?? "");
  }
  const active = dirty && draft ? draft : policy;
  const planLength = /^\d+$/.test(length) && Number(length) > 0 &&
    Number(length) <= advisorLimits.planLength ? Number(length) : undefined;
  const estimate = (dual: boolean) => previewReview(
    { ...active, turn: policy.turn },
    { ...report.today, reserved: report.budgetWindow?.reserved ?? 0 },
    dual,
    planLength,
  );
  const preview = estimate(!!secondaryModel);
  const single = secondaryModel && secondaryMode !== "always" ? estimate(false) : undefined;
  const minimum = minimumReviews(postReview, onRepeat);
  const effortChoices = [
    ...new Set([
      ...efforts,
      ...(policy.effort && policy.effort !== "default" ? [policy.effort] : []),
    ]),
  ];
  const secondaryChatgpt = chatgptChoices.filter((m) => m.id !== model);
  const secondaryExternal = externalChoices.filter((m) => m.key !== model);
  const secondaryGroups = groupExternal(secondaryExternal);
  const secondaryListed =
    !!secondaryModel &&
    (secondaryChatgpt.some((m) => m.id === secondaryModel) ||
      secondaryExternal.some((m) => m.key === secondaryModel));
  const secondaryEfforts = [
    ...new Set([
      ...(secondaryChatgpt.find((m) => m.id === secondaryModel)?.efforts ??
        secondaryExternal.find((m) => m.key === secondaryModel)?.efforts ??
        []),
      ...(secondaryEffort && secondaryEffort !== "default"
        ? [secondaryEffort]
        : []),
    ]),
  ];
  const hasSecondaryChoices =
    secondaryChatgpt.length > 0 ||
    secondaryExternal.length > 0 ||
    !!secondaryModel;
  return (
    <form
      key={lockedKey}
      className="cg-review-form"
      onChange={(event) => {
        const data = new FormData(event.currentTarget);
        setDraft({
          calls: Number(data.get("calls")),
          tokens: Number(data.get("tokens")),
          maxWords: Number(data.get("maxWords")),
          continueOnFailure: data.get("failure") === "solo",
        });
        setDirty(true);
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const effort = String(data.get("effort") ?? "");
        const maxWords = Number(data.get("maxWords"));
        const allMainProviders = data.has("allMainProviders");
        const secModel = String(data.get("secondaryModel") ?? "");
        const secPreset = String(data.get("secondaryPreset") ?? "");
        const secMode = String(data.get("secondaryMode") ?? "always");
        const secEffort = String(data.get("secondaryEffort") ?? "");
        const secondary =
          secModel && secModel !== model
            ? {
                model: secModel,
                ...(secPreset ? { preset: secPreset } : {}),
                ...(secMode ? { mode: secMode } : {}),
                ...(secEffort ? { effort: secEffort } : {}),
              }
            : undefined;
        if (ask && secondary && secondary.model !== policy.secondary?.model) {
          const ext = externalChoices.find((m) => m.key === secondary.model);
          const confirmed = await ask(
            ext
              ? t("advisor.confirmExternal", ext.providerName)
              : t("advisor.confirm"),
          );
          if (!confirmed) return;
        }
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
            ...(policy.toolPatterns
              ? { toolPatterns: policy.toolPatterns }
              : {}),
            ...(secondary ? { secondary } : {}),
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
            value={primaryPreset}
            onChange={(e) => setPrimaryPreset(e.currentTarget.value)}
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
      {hasSecondaryChoices && (
        <div className="cg-review-dual">
          <div className="cg-review-fields">
            <label>
              {t("advisor.dual")}
              <select
                name="secondaryModel"
                disabled={disabled}
                value={secondaryModel}
                onChange={(e) => {
                  const next = e.currentTarget.value;
                  setSecondaryModel(next);
                  if (next && !secondaryModel) {
                    setSecondaryPreset(
                      primaryPreset === "devil" ? "architect" : "devil",
                    );
                  }
                }}
              >
                <option value="">{t("advisor.off")}</option>
                {secondaryModel && !secondaryListed && (
                  <option value={secondaryModel}>
                    {secondaryModel} · {t("account.unavailable")}
                  </option>
                )}
                <AdvisorOptions
                  chatgptChoices={secondaryChatgpt}
                  externalGroups={secondaryGroups}
                />
              </select>
            </label>
            {secondaryModel && (
              <>
                <label>
                  {t("advisor.dualMode")}
                  <select
                    name="secondaryMode"
                    disabled={disabled}
                    value={secondaryMode}
                    onChange={(e) => setSecondaryMode(e.currentTarget.value)}
                  >
                    <option value="always">{t("advisor.dualAlways")}</option>
                    <option value="conditional">
                      {t("advisor.dualConditional")}
                    </option>
                    <option value="manual">{t("advisor.dualManual")}</option>
                  </select>
                </label>
                <label>
                  {t("advisor.dualPreset")}
                  <select
                    name="secondaryPreset"
                    disabled={disabled}
                    value={secondaryPreset}
                    onChange={(e) => setSecondaryPreset(e.currentTarget.value)}
                  >
                    <option value="balanced">{t("advisor.balanced")}</option>
                    <option value="architect">{t("advisor.architect")}</option>
                    <option value="reviewer">{t("advisor.reviewer")}</option>
                    <option value="performance">
                      {t("advisor.performance")}
                    </option>
                    <option value="devil">{t("advisor.devil")}</option>
                  </select>
                </label>
                <label>
                  {t("advisor.dualEffort")}
                  <select
                    name="secondaryEffort"
                    disabled={disabled}
                    value={secondaryEffort}
                    onChange={(e) => setSecondaryEffort(e.currentTarget.value)}
                  >
                    <option value="">{t("ui.auto")}</option>
                    <option value="default">{t("models.default")}</option>
                    {secondaryEfforts.map((id) => (
                      <option key={id} value={id}>
                        {id}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>
          {secondaryModel && (
            <>
              <div className="cg-dual-pairs">
                <span className="cg-muted">{t("advisor.dualPairs")}:</span>
                {dualPairPresets.map((pair) => (
                  <button
                    key={pair.key}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setPrimaryPreset(pair.primary);
                      setSecondaryPreset(pair.secondary);
                      setDirty(true);
                    }}
                  >
                    {t(pair.key)}
                  </button>
                ))}
              </div>
              <p className="cg-muted">{t("advisor.dualPrivacy")}</p>
            </>
          )}
        </div>
      )}
      <div className="cg-review-budget" aria-label={t("advisor.limits")} role="group">
        {budgetHeading}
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
        <div className="cg-estimate">
          <label className="cg-inline-label cg-plan-length">
            {t("preview.length")}
            <input type="text" size={5} inputMode="numeric" maxLength={4}
              disabled={disabled} value={length}
              aria-invalid={!!length && !planLength}
              onChange={event => {
                event.stopPropagation();
                setLength(event.currentTarget.value);
              }} />
          </label>
          <div className="cg-review-preview" role="status">
            <div className="cg-remaining">
              <strong>{t("preview.remaining")}</strong>
              <span>{t("usage.requests")} <b>{amount(preview.remainingCalls)}</b></span>
              <span>{t("statistics.tokens")} <b>{amount(preview.remainingTokens)}</b></span>
            </div>
            {single && <p>{t("preview.single")}
              {single.estimate !== undefined && <> · {t("preview.estimate", single.estimate)}</>}
              {single.blocked && <> · {t("preview.blocked")}</>}
            </p>}
            <p>{t(secondaryModel ? "preview.dual" : "preview.single")}
              {preview.estimate !== undefined && <> · {t("preview.estimate", preview.estimate)}</>}
              {preview.blocked && <span className="cg-alert"> · {t("preview.blocked")}</span>}
            </p>
            {report.today.pending > 0 && <p>{t("preview.reserved", report.budgetWindow?.reserved ?? 0)}</p>}
            {preview.second && <p>{t("preview.primaryOnly")}</p>}
            <p className="cg-secondary">
              {t("advisor.failure")} · {t(active.continueOnFailure ? "advisor.solo" : "advisor.block")}
            </p>
          </div>
        </div>
      </div>
      <div className="cg-review-save" role="group" aria-label={t("advisor.failure")}>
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
      <section className="cg-review-help">
        <h3>{t("advisor.help")}</h3>
        <ul>
          <li>{t("advisor.rules")}</li>
          <li>{t("advisor.retryHint")}</li>
          <li>{t("advisor.routing")}</li>
        </ul>
      </section>
    </form>
  );
}
