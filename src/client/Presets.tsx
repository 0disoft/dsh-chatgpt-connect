import { useState } from "react";
import { compatibleOptions, presetLimits } from "../plugin/contract.ts";
import type { Preset } from "../plugin/operations.ts";
import { Conflict, describe, type ModelProps } from "./ModelTools.tsx";

function PresetRow({
  preset,
  state,
  t,
  run,
  disabled,
}: ModelProps & { preset: Preset }) {
  const [mode, setMode] = useState<"edit" | "copy">();
  const [target, choose] = useState(preset.model);
  const model = state.models.find((m) => m.id === preset.model);
  const dest = state.models.find((m) => m.id === target);
  const plan = compatibleOptions(dest, preset);
  const valid = compatibleOptions(model, preset).valid;
  const open = (m: "edit" | "copy") => {
    choose(preset.model);
    setMode(m);
  };
  return (
    <div className="cg-compare">
      <b>{preset.name}</b>
      {preset.description && <small>{preset.description}</small>}
      <small>
        {preset.model} · {describe(preset, t)}
      </small>
      <Conflict model={model} saved={preset} t={t} />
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
          onClick={() => {
            if (confirm(t("presets.confirmDelete")))
              void run("delete-preset", false, preset.model, preset.name);
          }}
        >
          {t("presets.delete")}
        </button>
      </div>
      {mode && (
        <form
          key={mode}
          onSubmit={(e) => {
            e.preventDefault();
            if (!dest) return;
            const data = new FormData(e.currentTarget);
            const name = String(data.get("name")).trim();
            if (!name) return;
            if (!plan.valid && !confirm(t("presets.confirmDefaults"))) return;
            void run(
              "edit-preset",
              false,
              dest.id,
              JSON.stringify({
                source: preset.name,
                copy: mode === "copy",
                name,
                description:
                  String(data.get("description")).trim() || undefined,
                context: data.get("cap") ? Number(data.get("cap")) : undefined,
                effort: data.get("effort") || undefined,
              }),
            ).then((saved) => {
              if (saved) setMode(undefined);
            });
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
export function Presets(props: ModelProps) {
  const { state, t } = props;
  if (!state.presets?.length) return null;
  const affected = state.presets.filter(
    (p) =>
      !compatibleOptions(
        state.models.find((m) => m.id === p.model),
        p,
      ).valid,
  ).length;
  return (
    <details className="cg-tune">
      <summary>
        {t("presets.title")} · {state.presets.length}/{presetLimits.count}
        {affected > 0 && " · " + t("presets.review") + affected}
      </summary>
      <p className="cg-muted">{t("presets.warning")}</p>
      {state.presets.map((p) => (
        <PresetRow key={JSON.stringify(p)} preset={p} {...props} />
      ))}
    </details>
  );
}
