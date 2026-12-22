import { RequirementsEditor, requirements } from "./Requirements.tsx";
import { evidence, fits, recommend } from "./recommend.ts";
import type { ConnectionState } from "./useConnection.ts";
type Props = ModelProps & { usage: ConnectionState["usage"] };
import { useState, useMemo } from "react";
import { compatibleOptions, presetLimits } from "../plugin/contract.ts";
import type { Preset } from "../plugin/operations.ts";
import { Conflict, describe, type ModelProps } from "./ModelTools.tsx";

function PresetRow({
  preset,
  stats,
  state,
  t,
  ask,
  run,
  disabled,
}: ModelProps & { preset: Preset; stats: ReturnType<typeof evidence> }) {
  const [mode, setMode] = useState<"edit" | "copy">();
  const [target, choose] = useState(preset.model);
  const model = state.models.find((m) => m.id === preset.model);
  const dest = state.models.find((m) => m.id === target);
  const plan = compatibleOptions(dest, preset);
  const valid = model && fits(model, preset);
  const alternatives = useMemo(
    () =>
      valid && !preset.requirements
        ? []
        : recommend(
            state.models,
            stats,
            preset.requirements?.priority ?? "success",
            preset,
          )
            .filter((c) => c.m.id !== preset.model)
            .slice(0, 3),
    [state.models, stats, preset, valid],
  );
  const open = (m: "edit" | "copy") => {
    choose(preset.model);
    setMode(m);
  };
  return (
    <div className="cg-compare">
      <b>{preset.name}</b>
      {preset.description && (
        <small className="cg-secondary">{preset.description}</small>
      )}
      <small className="cg-muted">
        {preset.model} · {describe(preset, t)}
      </small>
      <Conflict model={model} saved={preset} t={t} />
      {(!valid || preset.requirements) && (
        <div className="cg-alternatives">
          {!valid && (
            <small className="cg-alert">{t("pick.incompatible")}</small>
          )}
          <small className="cg-muted">{t("pick.alternatives")}</small>
          {alternatives.length > 0 && (
            <div className="cg-alt-buttons">
              {alternatives.map(({ m, a, effortMatch, limitedEvidence }) => (
                <button
                  key={m.id}
                  disabled={disabled}
                  onClick={() => {
                    choose(m.id);
                    setMode("edit");
                  }}
                >
                  {m.name} · n={a.n}
                  {effortMatch ? " · " + preset.requirements?.preferredEffort : ""}
                  {limitedEvidence ? " *" : ""}
                </button>
              ))}
            </div>
          )}
          {!alternatives.length && (
            <small className="cg-muted">{t("pick.none")}</small>
          )}
          {alternatives.some((c) => c.limitedEvidence) && (
            <small className="cg-muted">* {t("pick.caution")}</small>
          )}
        </div>
      )}
      {model && valid && (
        <small className="cg-muted">
          {t("presets.preview")} ·{" "}
          {describe({ context: model.cap, effort: model.effort }, t)} →{" "}
          {describe(preset, t)}
        </small>
      )}
      <div className="cg-actions">
        <button
          disabled={disabled || !valid}
          onClick={() =>
            void run(
              "configure",
              false,
              preset.model,
              JSON.stringify({
                context: preset.context,
                effort: preset.effort,
              }),
            )
          }
        >
          {t("presets.apply")}
        </button>
        <button disabled={disabled} onClick={() => open("edit")}>
          {t("presets.edit")}
        </button>
        <button
          disabled={disabled || state.presets?.length === presetLimits.count}
          onClick={() => open("copy")}
        >
          {t("presets.duplicate")}
        </button>
        <button
          disabled={disabled}
          className="cg-link"
          onClick={async () => {
            if (await ask(t("presets.confirmDelete")))
              void run("delete-preset", false, preset.model, preset.name);
          }}
        >
          {t("presets.delete")}
        </button>
      </div>
      {mode && (
        <form
          key={mode}
          onSubmit={async (e) => {
            e.preventDefault();
            if (!dest) return;
            const data = new FormData(e.currentTarget);
            const name = String(data.get("name")).trim();
            if (!name) return;
            if (!plan.valid && !(await ask(t("presets.confirmDefaults"))))
              return;
            const saved = await run(
              "edit-preset",
              false,
              dest.id,
              JSON.stringify({
                source: preset.name,
                requirements: requirements(data),
                copy: mode === "copy",
                name,
                description:
                  String(data.get("description")).trim() || undefined,
                context: data.get("cap") ? Number(data.get("cap")) : undefined,
                effort: data.get("effort") || undefined,
              }),
            );
            if (saved) setMode(undefined);
          }}
        >
          <label>
            {t("presets.saveAs")}
            <input
              name="name"
              required
              pattern=".*\S.*"
              maxLength={presetLimits.nameLength}
              defaultValue={mode === "copy" ? "" : preset.name}
            />
          </label>
          <label className="cg-description">
            {t("presets.description")}
            <input
              name="description"
              maxLength={presetLimits.descriptionLength}
              defaultValue={preset.description}
            />
          </label>
          <label>
            {t("presets.target")}
            <select value={target} onChange={(e) => choose(e.target.value)}>
              {!model && (
                <option disabled value={preset.model}>
                  {preset.model}
                </option>
              )}
              {state.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          {dest?.limit && (
            <label>
              {t("presets.limit")}
              <input
                key={target}
                type="number"
                name="cap"
                min={1}
                max={dest.limit}
                defaultValue={plan.options.context}
                placeholder={String(dest.limit)}
              />
            </label>
          )}
          {!!dest?.efforts.length && (
            <label>
              {t("presets.effort")}
              <select
                key={target}
                name="effort"
                defaultValue={plan.options.effort ?? ""}
              >
                <option value="">{t("presets.default")}</option>
                {dest.efforts.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          )}
          <RequirementsEditor
            t={t}
            value={preset.requirements}
            efforts={Array.from(
              new Set(state.models.flatMap((m) => m.efforts)),
            )}
          />
          {target !== preset.model && (
            <Conflict model={dest} saved={preset} t={t} />
          )}
          <button disabled={disabled || !dest} type="submit">
            {mode === "copy" ? t("presets.saveCopy") : t("presets.saveChanges")}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode(undefined)}
          >
            {t("presets.close")}
          </button>
        </form>
      )}
    </div>
  );
}
export function Presets(props: Props) {
  const stats = useMemo(
    () => evidence(props.usage?.workloads ?? []),
    [props.usage],
  );
  const { state, t } = props;
  if (!state.presets?.length) return null;
  const affected = state.presets.filter(
    (p) => !state.models.some((m) => m.id === p.model && fits(m, p)),
  ).length;
  return (
    <section className="cg-tune cg-presets">
      <h3>
        {t("presets.title")} · {state.presets.length}/{presetLimits.count}
        {affected > 0 && " · " + t("presets.review") + affected}
      </h3>
      <p className="cg-secondary">{t("presets.warning")}</p>
      {state.presets.map((p) => (
        <PresetRow
          stats={stats}
          key={p.name}
          preset={p}
          {...props}
        />
      ))}
    </section>
  );
}
