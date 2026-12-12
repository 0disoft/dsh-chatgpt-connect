import type { ConnectionState } from "./useConnection.ts";
import type { Changes, Preset } from "../plugin/operations.ts";
import { compatibleOptions, type View } from "../plugin/contract.ts";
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
export type ModelProps = Pick<ConnectionState, "run" | "disabled" | "t"> & {
  state: View;
};
type Model = View["models"][number];
type Options = Pick<Preset, "context" | "effort">;
export function describe(value: Options, t: T) {
  return [
    value.context?.toLocaleString() ?? t("기본 컨텍스트", "Default context"),
    value.effort ?? t("기본 추론", "Default effort"),
  ].join(" · ");
}

export function CheckSummary({
  model,
  t,
  ko,
  detailed = false,
}: {
  model: Model;
  t: T;
  ko: boolean;
  detailed?: boolean;
}) {
  return (
    <div className={detailed ? "cg-card cg-probes" : "cg-probes"}>
      {detailed && (
        <>
          <strong>{model.name}</strong>
          <small>
            {t("카탈로그", "Catalog")} ·{" "}
            {model.image
              ? t("텍스트 + 이미지", "Text + images")
              : t("텍스트", "Text")}{" "}
            · {model.efforts.join(" / ") || "—"}
          </small>
          <small>
            {t("서버 기본값", "Server defaults")} ·{" "}
            {describe({ context: model.limit, effort: model.defaultEffort }, t)}
          </small>
          <small>
            {t("적용값", "Effective settings")} ·{" "}
            {describe(
              {
                context: model.context,
                effort: model.effort ?? model.defaultEffort,
              },
              t,
            )}
          </small>
          <small className="cg-muted">
            {t(
              "현재 프로필에서 완료된 최근 검사 · 모델 사양이나 적용값이 바뀌면 초기화됩니다.",
              "Last completed checks in this profile. Changes to capabilities or effective settings clear these results.",
            )}
          </small>
        </>
      )}
      <div className="cg-row">
        {(["text", "tool"] as const).map((k) => {
          const check = model.checks?.[k];
          return (
            <small
              key={k}
              className={
                !check ? "cg-unchecked" : check.passed ? "cg-good" : "cg-alert"
              }
            >
              {k === "text" ? t("응답", "Response") : t("도구", "Tool")} ·{" "}
              {!check
                ? t("미검사", "Not tested")
                : check.passed
                  ? t("통과", "Passed")
                  : t("불일치", "Mismatch")}
              {check &&
                detailed &&
                " · " +
                  new Date(check.at).toLocaleString(ko ? "ko-KR" : "en-US")}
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
        ? t("모델이 목록에 없습니다.", "Model unavailable.")
        : [
            plan.contextConflict &&
              t("컨텍스트 한도 변경", "Context limit changed") +
                " (" +
                saved.context +
                " → " +
                (model?.limit ?? "—") +
                ")",
            plan.effortConflict &&
              t("지원하지 않는 추론 수준", "Unsupported effort") +
                ": " +
                saved.effort,
          ]
            .filter(Boolean)
            .join(" · ")}
    </small>
  );
}
export function Impact({ state, t, run, disabled }: ModelProps) {
  if (!state.incompatible?.length) return null;
  return (
    <details className="cg-tune">
      <summary className="cg-alert">
        {t("검토할 모델 설정", "Review saved settings")} ·{" "}
        {state.incompatible.length}
      </summary>
      {state.incompatible.map((saved) => {
        const model = state.models.find((m) => m.id === saved.model);
        const plan = compatibleOptions(model, saved);
        return (
          <div key={saved.model} className="cg-compare">
            <strong>{saved.model}</strong>
            <Conflict model={model} saved={saved} t={t} />
            <small>
              {describe(saved, t)} →{" "}
              {model
                ? describe(plan.options, t)
                : t("설정 삭제", "Remove settings")}
            </small>
            <button
              disabled={disabled || state.error === "STALE"}
              onClick={() => {
                if (
                  confirm(
                    t(
                      "호환되지 않는 저장값을 삭제할까요?",
                      "Remove incompatible saved values?",
                    ),
                  )
                )
                  void run("repair", false, saved.model);
              }}
            >
              {t("호환되는 값만 유지", "Keep compatible settings")}
            </button>
          </div>
        );
      })}
    </details>
  );
}
