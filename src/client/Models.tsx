import { AdvisorLimits } from "./Advisor.tsx";
import { Recommendations } from "./Recommendations.tsx";
import { Capabilities } from "./Capabilities.tsx";
import { ConnectionTest } from "./ConnectionTest.tsx";
import { ModelRows } from "./ModelRows.tsx";
import { useState, useMemo } from "react";
import { filterModels } from "../plugin/contract.ts";
import { Presets } from "./Presets.tsx";
import { CatalogChanges, Impact } from "./ModelTools.tsx";
import type { ConnectionState } from "./useConnection.ts";
export function Models({
  t,
  state,
  active,
  disabled,
  run,
  batch,
  query,
  filter,
  list: matching,
  usage,
  selected,
  choose,
  tell,
}: ConnectionState) {
  const [images, setImages] = useState(false),
    [min, setMin] = useState(""),
    [mode, setMode] = useState("");
  const samples = useMemo(
    () => new Map(usage?.models.map((m) => [m.model, m])),
    [usage?.models],
  );
  const list = useMemo(
    () => filterModels(matching, usage, images, Number(min), mode, samples),
    [matching, usage, images, min, mode, samples],
  );
  if (!state) return null;
  return (
    <>
      {" "}
      {active && (
        <>
          <section className="cg-card">
            <label className="cg-row">
              <strong>{t("advisor.title")}</strong>
              <select
                aria-label={t("advisor.title")}
                disabled={
                  disabled || (!state.advisor && !state.prefs?.favorites.length)
                }
                value={state.advisor ?? ""}
                onChange={(event) => {
                  const next = event.currentTarget.value;
                  if (!next && state.advisor)
                    void run("advisor-off", false, state.advisor);
                  else if (next && window.confirm(t("advisor.confirm")))
                    void run("advise", false, next);
                }}
              >
                <option value="">{t("advisor.off")}</option>
                {state.advisor &&
                  !state.models.some((m) => m.id === state.advisor) && (
                    <option value={state.advisor}>
                      {state.advisor} · {t("account.unavailable")}
                    </option>
                  )}
                {state.models
                  .filter((m) => state.prefs?.favorites.includes(m.id))
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </label>
            {!state.advisor && (
              <p className="cg-muted">
                {state.prefs?.favorites.length
                  ? t("advisor.chooseMenu")
                  : t("advisor.hint")}
              </p>
            )}
            <AdvisorLimits t={t} state={state} run={run} disabled={disabled} />
          </section>
          <div className="cg-row">
            <strong>
              {t("models.title")} · {state.models.length}
            </strong>
            <button
              disabled={disabled}
              data-step="sync"
              onClick={() => run("sync")}
            >
              {t("models.sync")}
            </button>
          </div>
          {state.updated && (
            <div className="cg-muted">
              {t("models.updated")}{" "}
              {new Date(state.updated).toLocaleString(t.locale)}
            </div>
          )}
          <CatalogChanges changes={state.changes} t={t} />
          <Impact state={state} run={run} t={t} disabled={disabled} />
          <Recommendations t={t} state={state} usage={usage} />
          <Presets
            usage={usage}
            state={state}
            run={run}
            t={t}
            disabled={disabled}
          />
          {state.models.length > 0 ? (
            <>
              <input
                value={query}
                type="search"
                aria-label={t("models.search")}
                placeholder={t("models.search")}
                onChange={(e) => filter(e.target.value)}
              />
              <p className="cg-muted">{t("models.order")}</p>
              <details className="cg-tune">
                <summary>
                  {t("models.filters")} · {list.length}/{state.models.length}
                </summary>
                <form onSubmit={(e) => e.preventDefault()}>
                  <button
                    type="button"
                    aria-pressed={images}
                    onClick={() => setImages(!images)}
                  >
                    {t("models.imagesOnly")}
                  </button>
                  <label>
                    {t("models.minContext")}
                    <input
                      type="number"
                      min={0}
                      value={min}
                      onChange={(e) => setMin(e.target.value)}
                    />
                  </label>
                  <label>
                    {t("models.observed")}{" "}
                    {usage && t("usage.days", usage.days)}
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                    >
                      <option value="">{t("models.all")}</option>
                      <option value="errors">{t("models.errors")}</option>
                      <option value="clean">{t("models.clean")}</option>
                      <option value="fast">
                        {t("models.fastest")} (n ≥ 3)
                      </option>
                      <option value="speed">
                        {t("models.throughput")} (n ≥ 3)
                      </option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setImages(false);
                      setMin("");
                      setMode("");
                    }}
                  >
                    {t("models.clear")}
                  </button>
                </form>
                <small>{t("models.period")}</small>
              </details>
              <ModelRows {...{ list, t, state, disabled, choose, tell, run }} />
              <Capabilities {...{ state, t, disabled, batch }} />
              <ConnectionTest
                {...{ t, selected, disabled, state, choose, tell, run }}
              />
            </>
          ) : (
            <p>{t("models.empty")}</p>
          )}
        </>
      )}
    </>
  );
}
