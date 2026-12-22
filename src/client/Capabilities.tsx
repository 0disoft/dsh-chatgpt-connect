import { useEffect, useRef, useState } from "react";
import type { ConnectionState } from "./useConnection.ts";
import { planChecks, type CheckKind } from "./batch.ts";

type Props = Pick<ConnectionState, "t" | "ask" | "disabled" | "batch"> & {
  state: NonNullable<ConnectionState["state"]>;
};
export function Capabilities({ state, t, ask, disabled, batch }: Props) {
  const [selected, select] = useState(new Set<string>());
  const [kind, choose] = useState<CheckKind>("text");
  const [again, recheck] = useState(false);
  const [progress, setProgress] = useState<{
    count: number;
    total: number;
    status: "running" | "stopped" | "done";
  }>();
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  const plan = planChecks(state.models, selected, kind, again);
  const running = progress?.status === "running";
  const cost = t("batch.maximum", plan.maximum);
  async function start() {
    if (
      !state.checkContext ||
      !plan.maximum ||
      current.current ||
      !(await ask(cost + " " + t("batch.confirm")))
    )
      return;
    const controller = (current.current = new AbortController());
    let count = 0;
    const total = plan.ids.length;
    setProgress({ count, total, status: "running" });
    const ok = await batch(plan, state.checkContext, controller.signal, (n) => {
      count = n;
      setProgress({ count, total, status: "running" });
    });
    current.current = null;
    setProgress({ count, total, status: ok ? "done" : "stopped" });
  }
  const outcomes = {
    completed: t("statistics.completed"),
    limited: t("usage.limited"),
    failed: t("setup.failed"),
    cancelled: t("statistics.cancelled"),
  };
  return (
    <section className="cg-section cg-capabilities">
      <h3>{t("batch.title")}</h3>

      <small className="cg-secondary">
        {t("batch.description")}{" "}
        {state.checkHost && " · DSH " + state.checkHost}
      </small>
      <div className="cg-table">
        <table>
          <thead>
            <tr>
              {[
                t("batch.model"),
                t("batch.image"),
                t("batch.context"),
                t("batch.text"),
                t("batch.tool"),
                t("batch.observed"),
              ].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className={label === t("batch.context") ? "cg-num" : undefined}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {state.models.map((m) => (
              <tr key={m.id}>
                <th scope="row">
                  <label className="cg-model-check">
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={selected.has(m.id)}
                      onChange={(e) => {
                        const next = new Set(selected);
                        if (e.target.checked) next.add(m.id);
                        else next.delete(m.id);
                        select(next);
                        setProgress(undefined);
                      }}
                    />
                    <span>
                      <span>{m.name}</span>
                      <small>{m.id}</small>
                    </span>
                  </label>
                </th>
                <td>
                  {m.declaredImage
                    ? m.image
                      ? t("batch.declared")
                      : t("batch.noReader")
                    : t("batch.unspecified")}
                </td>
                <td className="cg-num">
                  {m.context?.toLocaleString(t.locale) ?? "—"}
                </td>
                {(["text", "tool"] as const).map((k) => {
                  const result = m.checks?.[k];
                  return (
                    <td key={k}>
                      {result ? (
                        <>
                          <span
                            className={result.passed ? "cg-good" : "cg-alert"}
                          >
                            {result.passed
                              ? t("catalog.passed")
                              : t("catalog.mismatch")}
                          </span>
                          <small>
                            {new Date(result.at).toLocaleString(t.locale)}
                          </small>
                        </>
                      ) : (
                        t("catalog.untested")
                      )}
                    </td>
                  );
                })}
                <td>
                  {m.observed ? (
                    <>
                      {outcomes[m.observed.outcome]}
                      <small>
                        {new Date(m.observed.at).toLocaleString(t.locale)}
                      </small>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cg-batch-bar">
        <div className="cg-actions">
          <select
            aria-label={t("batch.type")}
            disabled={disabled}
            value={kind}
            onChange={(e) => {
              choose(e.target.value === "tool" ? "tool" : "text");
              setProgress(undefined);
            }}
          >
            <option value="text">{t("batch.text")}</option>
            <option value="tool">{t("batch.tool")}</option>
          </select>
          <label className="cg-inline-label">
            <input
              type="checkbox"
              checked={again}
              disabled={disabled}
              onChange={(e) => {
                recheck(e.target.checked);
                setProgress(undefined);
              }}
            />
            {t("batch.again")}
          </label>
        </div>
        <div className="cg-actions">
          {!running && <small className="cg-muted">{cost}</small>}
          {progress && (
            <span className="cg-muted" role="status">
              {progress.status === "running"
                ? t("diagnostics.working")
                : progress.status === "done"
                  ? t("statistics.completed")
                  : t("batch.stopped")}{" "}
              · {progress.count}/{progress.total}
            </span>
          )}
          {running ? (
            <button onClick={() => current.current?.abort()}>
              {t("profiles.cancel")}
            </button>
          ) : (
            <button
              disabled={disabled || !plan.maximum || !state.checkContext}
              onClick={() => void start()}
            >
              {t("batch.start")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
