import type { ConnectionState } from "./useConnection.ts";
import type { Changes } from "../plugin/operations.ts";
import type { View } from "../plugin/contract.ts";
type T = ConnectionState["t"];
export function CatalogChanges({ changes, t }: { changes?: Changes; t: T }) {
  if (!changes) return null;
  const describe = (e: Changes["changed"][number]["after"]) =>
    [
      e.context?.toLocaleString() ?? "—",
      e.efforts.join("/") || "—",
      e.defaultEffort ?? "—",
      e.image ? t("이미지", "Images") : t("텍스트", "Text"),
    ].join(" · ");
  return (
    <details className="cg-tune">
      <summary>
        {t("최근 모델 변경", "Latest catalog changes")} · +
        {changes.added.length} / −{changes.removed.length} / Δ
        {changes.changed.length}
      </summary>
      {changes.added.length > 0 && (
        <p>
          {t("추가", "Added")} · {changes.added.join(", ")}
        </p>
      )}
      {changes.removed.length > 0 && (
        <p>
          {t("제외", "Removed")} · {changes.removed.join(", ")}
        </p>
      )}
      {changes.changed.length > 0 && (
        <small>
          {t(
            "컨텍스트 · 추론 수준 · 기본값 · 입력",
            "Context · Efforts · Default · Input",
          )}
        </small>
      )}
      {changes.changed.map(({ before, after }) => (
        <div key={after.id} className="cg-compare">
          <b>{after.id}</b>
          <small>
            {describe(before)} → {describe(after)}
          </small>
        </div>
      ))}
    </details>
  );
}
export function Presets({
  state,
  run,
  t,
  disabled,
}: {
  state: View;
  run: ConnectionState["run"];
  t: T;
  disabled: boolean;
}) {
  if (!state.presets?.length) return null;
  return (
    <details className="cg-tune">
      <summary>
        {t("작업 프리셋", "Task presets")} · {state.presets.length}
      </summary>
      <p className="cg-muted">
        {t(
          "적용하면 해당 모델의 기본 설정과 테스트 대상이 바뀝니다. 채팅에서는 모델을 직접 선택하세요.",
          "Applying changes model defaults and the test selection. Select the model in chat yourself.",
        )}
      </p>
      {state.presets.map(({ name, model, context, effort }) => {
        const m = state.models.find((v) => v.id === model);
        const valid =
          m &&
          (!context || (m.limit && context <= m.limit)) &&
          (!effort || m.efforts.includes(effort));
        return (
          <div key={name} className="cg-compare">
            <b>{name}</b>
            <small>
              {model} · {effort ?? t("기본 추론", "Default effort")} ·{" "}
              {context?.toLocaleString() ??
                t("기본 컨텍스트", "Default context")}
            </small>
            {!valid && (
              <small>
                {t(
                  "현재 모델 목록에서 지원하지 않는 설정입니다.",
                  "Unavailable in the current catalog.",
                )}
              </small>
            )}
            <div className="cg-actions">
              <button
                disabled={disabled || !valid}
                onClick={() =>
                  void run(
                    "configure",
                    false,
                    model,
                    JSON.stringify({ context, effort }),
                  )
                }
              >
                {t("프리셋 적용", "Apply preset")}
              </button>
              <button
                disabled={disabled}
                onClick={() => {
                  if (confirm(t("프리셋을 삭제할까요?", "Delete preset?")))
                    void run("delete-preset", false, model, name);
                }}
              >
                {t("삭제", "Delete preset")}
              </button>
            </div>
          </div>
        );
      })}
    </details>
  );
}
