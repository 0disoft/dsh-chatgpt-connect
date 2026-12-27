import { SectionLinks } from "./SectionLinks.tsx";
import { Recommendations } from "./Recommendations.tsx";
import { Capabilities } from "./Capabilities.tsx";

import { ModelRows } from "./ModelRows.tsx";
import { useState, useMemo } from "react";
import { filterModels } from "../plugin/contract.ts";
import { Presets } from "./Presets.tsx";
import { CatalogChanges, Impact } from "./ModelTools.tsx";
import type { ConnectionState } from "./useConnection.ts";
export function Models({
  t,
  ask,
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
  if (!active) return <p className="cg-muted">{t("account.disconnected")}</p>;
  return (
    <>
      <div className="cg-models-header">
        <div className="cg-row">
          <h3>
            {t("models.title")} · {state.models.length}
          </h3>
          {state.updated && (
            <div className="cg-muted">
              {t("models.updated")}{" "}
              {new Date(state.updated).toLocaleString(t.locale)}
            </div>
          )}
          <button
            disabled={disabled}
            data-step="sync"
            onClick={() => run("sync")}
          >
            {t("models.sync")}
          </button>
        </div>
      </div>
      <CatalogChanges changes={state.changes} t={t} />
      <Impact state={state} run={run} t={t} ask={ask} disabled={disabled} />
      {state.models.length > 0 ? (
        <>
          <SectionLinks
            label={t("ui.tabModels")}
            links={[
              [".cg-capabilities", t("batch.title")],
              [".cg-pick", t("pick.title")],
              !!state.presets?.length && [".cg-presets", t("presets.title")],
            ]}
          />
          <div className="cg-models-toolbar">
            <input
              value={query}
              type="search"
              aria-label={t("models.search")}
              placeholder={t("models.search")}
              onChange={(e) => filter(e.target.value)}
            />
            <section className="cg-tune cg-model-filters">
              <div className="cg-row cg-row-start">
                <h3>
                  {t("models.filters")} · {list.length}/{state.models.length}
                </h3>
                <small className="cg-muted">{t("models.period")}</small>
              </div>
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
                  {t("models.observed")} {usage && t("usage.days", usage.days)}
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                  >
                    <option value="">{t("models.all")}</option>
                    <option value="errors">{t("models.errors")}</option>
                    <option value="clean">{t("models.clean")}</option>
                    <option value="fast">{t("models.fastest")} (n ≥ 3)</option>
                    <option value="speed">
                      {t("models.throughput")} (n ≥ 3)
                    </option>
                  </select>
                </label>
                <button
                  type="button"
                  className="cg-link"
                  onClick={() => {
                    setImages(false);
                    setMin("");
                    setMode("");
                  }}
                >
                  {t("models.clear")}
                </button>
              </form>
            </section>
            <p className="cg-note">{t("models.order")}</p>
          </div>
          <ModelRows
            sample={selected && samples.get(selected.id)}
            {...{ list, selected, t, ask, state, disabled, choose, tell, run }}
          />
          <Capabilities {...{ state, t, ask, disabled, batch }} />
        </>
      ) : (
        <p className="cg-secondary">{t("models.empty")}</p>
      )}
      <Recommendations t={t} state={state} usage={usage} />
      <Presets
        usage={usage}
        state={state}
        run={run}
        t={t}
        ask={ask}
        disabled={disabled}
      />
    </>
  );
}
