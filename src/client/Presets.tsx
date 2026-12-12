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
          {t("현재 → 적용 후", "Current → after apply")} ·{" "}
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
          {t("프리셋 적용", "Apply preset")}
        </button>
        <button disabled={disabled} onClick={() => open("edit")}>
          {t("편집", "Edit preset")}
        </button>
        <button
          disabled={disabled || state.presets?.length === presetLimits.count}
          onClick={() => open("copy")}
        >
          {t("복제", "Duplicate preset")}
        </button>
        <button
          disabled={disabled}
          onClick={() => {
            if (confirm(t("프리셋을 삭제할까요?", "Delete preset?")))
              void run("delete-preset", false, preset.model, preset.name);
          }}
        >
          {t("삭제", "Delete preset")}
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
            if (
              !plan.valid &&
              !confirm(
                t(
                  "지원하지 않는 옵션은 기본값으로 바뀝니다. 저장할까요?",
                  "Unsupported options will use defaults. Save?",
                ),
              )
            )
              return;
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
            {t("저장할 이름", "Save as")}
            <input
              name="name"
              required
              pattern=".*\S.*"
              maxLength={presetLimits.nameLength}
              defaultValue={mode === "copy" ? "" : preset.name}
            />
          </label>
          <label className="cg-description">
            {t("작업 설명", "Task description")}
            <input
              name="description"
              maxLength={presetLimits.descriptionLength}
              defaultValue={preset.description}
            />
          </label>
          <label>
            {t("대상 모델", "Target model")}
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
              {t("저장할 한도", "Preset limit")}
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
              {t("저장할 추론 수준", "Preset effort")}
              <select
                key={target}
                name="effort"
                defaultValue={plan.options.effort ?? ""}
              >
                <option value="">{t("기본값", "Default")}</option>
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
            {mode === "copy"
              ? t("사본 저장", "Save copy")
              : t("변경 저장", "Save changes")}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode(undefined)}
          >
            {t("닫기", "Close")}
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
        {t("작업 프리셋", "Task presets")} · {state.presets.length}/
        {presetLimits.count}
        {affected > 0 && " · " + t("검토 필요 ", "Review ") + affected}
      </summary>
      <p className="cg-muted">
        {t(
          "적용하면 모델 기본 설정과 테스트 대상이 바뀝니다. 채팅에서는 모델을 직접 선택하세요.",
          "Applying changes model defaults and the test selection. Select the model in chat yourself.",
        )}
      </p>
      {state.presets.map((p) => (
        <PresetRow key={JSON.stringify(p)} preset={p} {...props} />
      ))}
    </details>
  );
}
