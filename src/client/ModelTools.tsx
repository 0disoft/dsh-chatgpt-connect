import type { ConnectionState } from "./useConnection.ts";
import type { Changes, Preset } from "../plugin/operations.ts";
import { compatibleOptions, type View } from "../plugin/contract.ts";
type T = ConnectionState["t"];
export function CatalogChanges({ changes, t }: { changes?: Changes; t: T }) {
  if (!changes) return null;
  const describe = (e: Changes["changed"][number]["after"]) =>
    [
      e.context?.toLocaleString(t.locale) ?? "—",
      e.efforts.join("/") || "—",
      e.defaultEffort ?? "—",
      e.image ? t("diagnostics.images") : t("catalog.text"),
    ].join(" · ");
  return (
    <section className="cg-tune">
      <h3>
        {t("catalog.changes")} · +{changes.added.length} / −
        {changes.removed.length} / Δ{changes.changed.length}
      </h3>
      {changes.added.length > 0 && (
        <p>
          {t("catalog.added")} · {changes.added.join(", ")}
        </p>
      )}
      {changes.removed.length > 0 && (
        <p>
          {t("catalog.removed")} · {changes.removed.join(", ")}
        </p>
      )}
      {changes.changed.length > 0 && <small>{t("catalog.fields")}</small>}
      {changes.changed.map(({ before, after }) => (
        <div key={after.id} className="cg-compare">
          <b>{after.id}</b>
          <small>
            {describe(before)} → {describe(after)}
          </small>
        </div>
      ))}
    </section>
  );
}
export type ModelProps = Pick<
  ConnectionState,
  "run" | "disabled" | "t" | "ask"
> & {
  state: View;
};
type Model = View["models"][number];
type Options = Pick<Preset, "context" | "effort">;
export function describe(value: Options, t: T) {
  return [
    value.context?.toLocaleString(t.locale) ?? t("catalog.defaultContext"),
    value.effort ?? t("catalog.defaultEffort"),
  ].join(" · ");
}

export function CheckSummary({
  model,
  t,
  detailed = false,
}: {
  model: Model;
  t: T;

  detailed?: boolean;
}) {
  return (
    <div className={detailed ? "cg-section cg-probes cg-probe-panel" : "cg-probes"}>
      {detailed && (
        <>
          <strong>{model.name}</strong>
          <dl className="cg-kv">
            <dt>{t("catalog.title")}</dt>
            <dd>
              {model.image ? t("catalog.multimodal") : t("catalog.text")} ·{" "}
              {model.efforts.join(" / ") || "—"}
            </dd>
            <dt>{t("catalog.defaults")}</dt>
            <dd>
              {describe({ context: model.limit, effort: model.defaultEffort }, t)}
            </dd>
            <dt>{t("catalog.effective")}</dt>
            <dd>
              {describe(
                {
                  context: model.context,
                  effort: model.effort ?? model.defaultEffort,
                },
                t,
              )}
            </dd>
          </dl>
          <small className="cg-muted">{t("catalog.checks")}</small>
        </>
      )}
      <div className="cg-probe-line">
        {(["text", "tool"] as const).map((k) => {
          const check = model.checks?.[k];
          return (
            <small
              key={k}
              className={
                !check ? "cg-unchecked" : check.passed ? "cg-good" : "cg-alert"
              }
            >
              {k === "text" ? t("catalog.response") : t("catalog.tool")} ·{" "}
              {!check
                ? t("catalog.untested")
                : check.passed
                  ? t("catalog.passed")
                  : t("catalog.mismatch")}
              {check &&
                detailed &&
                " · " + new Date(check.at).toLocaleString(t.locale)}
            </small>
          );
        })}
      </div>
    </div>
  );
}

export function Conflict({
  model,
  saved,
  t,
}: {
  model?: Model;
  saved: Options;
  t: T;
}) {
  const plan = compatibleOptions(model, saved);
  if (plan.valid) return null;
  return (
    <small className="cg-alert">
      {plan.missing
        ? t("catalog.missing")
        : [
            plan.contextConflict &&
              t("catalog.changedContext") +
                " (" +
                saved.context +
                " → " +
                (model?.limit ?? "—") +
                ")",
            plan.effortConflict &&
              t("catalog.unsupportedEffort") + ": " + saved.effort,
          ]
            .filter(Boolean)
            .join(" · ")}
    </small>
  );
}
export function Impact({ state, t, ask, run, disabled }: ModelProps) {
  if (!state.incompatible?.length) return null;
  return (
    <section className="cg-tune">
      <h3 className="cg-alert">
        {t("catalog.review")} · {state.incompatible.length}
      </h3>
      {state.incompatible.map((saved) => {
        const model = state.models.find((m) => m.id === saved.model);
        const plan = compatibleOptions(model, saved);
        return (
          <div key={saved.model} className="cg-compare">
            <strong>{saved.model}</strong>
            <Conflict model={model} saved={saved} t={t} />
            <small>
              {describe(saved, t)} →{" "}
              {model ? describe(plan.options, t) : t("catalog.remove")}
            </small>
            <button
              disabled={disabled || state.error === "STALE"}
              onClick={async () => {
                if (await ask(t("catalog.removeInvalid")))
                  void run("repair", false, saved.model);
              }}
            >
              {t("catalog.keepCompatible")}
            </button>
          </div>
        );
      })}
    </section>
  );
}
