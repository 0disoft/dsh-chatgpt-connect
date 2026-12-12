import { useState, type ReactNode } from "react";
import { filterModels, presetLimits } from "../plugin/contract.ts";
import { Presets } from "./Presets.tsx";
import { CatalogChanges, Impact, CheckSummary } from "./ModelTools.tsx";
import type { ConnectionState } from "./useConnection.ts";
export function Models({
  t,
  state,
  ko,
  active,
  disabled,
  run,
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
  if (!state) return null;
  const list = filterModels(matching, usage, images, Number(min), mode);
  return (
    <>
      {" "}
      {active && (
        <>
          <div className="cg-row">
            <strong>
              {t("사용 가능한 모델", "Available models")} ·{" "}
              {state.models.length}
            </strong>
            <button
              disabled={disabled}
              data-step="sync"
              onClick={() => run("sync")}
            >
              {t("동기화", "Sync models")}
            </button>
          </div>
          {state.updated && (
            <div className="cg-muted">
              {t("최근 동기화", "Last synced")}{" "}
              {new Date(state.updated).toLocaleString(ko ? "ko-KR" : "en-US")}
            </div>
          )}
          <CatalogChanges changes={state.changes} t={t} />
          <Impact state={state} run={run} t={t} disabled={disabled} />
          <Presets state={state} run={run} t={t} disabled={disabled} />
          {state.models.length > 0 ? (
            <>
              <input
                value={query}
                type="search"
                aria-label={t("모델 검색", "Search models")}
                placeholder={t("모델 검색", "Search models")}
                onChange={(e) => filter(e.target.value)}
              />
              <p className="cg-muted">
                {t(
                  "즐겨찾기와 최근 모델을 먼저 표시해요. 모델 이름을 누르면 응답 테스트 대상으로 선택돼요.",
                  "Favorites and recent models appear first. Select a name to use it for testing.",
                )}
              </p>
              <details className="cg-tune">
                <summary>
                  {t("모델 필터", "Model filters")} · {list.length}/
                  {state.models.length}
                </summary>
                <form onSubmit={(e) => e.preventDefault()}>
                  <button
                    type="button"
                    aria-pressed={images}
                    onClick={() => setImages(!images)}
                  >
                    {t("이미지 지원만", "Images only")}
                  </button>
                  <label>
                    {t("최소 컨텍스트", "Minimum context")}
                    <input
                      type="number"
                      min={0}
                      value={min}
                      onChange={(e) => setMin(e.target.value)}
                    />
                  </label>
                  <label>
                    {t("관측 통계", "Observed results")} {usage?.days}
                    {t("일", " days")}
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                    >
                      <option value="">{t("전체", "All")}</option>
                      <option value="errors">
                        {t("실패 또는 요청 제한", "Errors or limits")}
                      </option>
                      <option value="clean">
                        {t("오류 없는 모델", "No observed errors")}
                      </option>
                      <option value="fast">
                        {t("첫 텍스트 빠른 순", "First text, fastest")} (n ≥ 3)
                      </option>
                      <option value="speed">
                        {t("생성 속도 높은 순", "Highest tok/s")} (n ≥ 3)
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
                    {t("필터 해제", "Clear filters")}
                  </button>
                </form>
                <small>
                  {t(
                    "로컬 사용량에서 선택한 기간의 기록을 사용해요.",
                    "Uses the period selected in Local usage.",
                  )}
                </small>
              </details>
              <div className="cg-list">
                {list.map((m) => (
                  <div key={m.id}>
                    <div className="cg-row">
                      <button
                        disabled={disabled}
                        className="cg-model"
                        onClick={() => {
                          choose(m.id);
                          tell("");
                          void run("recent", false, m.id);
                        }}
                      >
                        <b>{m.name}</b>
                      </button>
                      {state.prefs?.recent.includes(m.id) && (
                        <small className="cg-recent">
                          {t("최근", "Recent")}
                        </small>
                      )}
                      <button
                        className="cg-star"
                        disabled={disabled}
                        aria-pressed={!!state.prefs?.favorites.includes(m.id)}
                        aria-label={t("즐겨찾기", "Favorite") + " " + m.name}
                        onClick={() =>
                          run(
                            state.prefs?.favorites.includes(m.id)
                              ? "unfavorite"
                              : "favorite",
                            false,
                            m.id,
                          )
                        }
                      >
                        {state.prefs?.favorites.includes(m.id) ? "★" : "☆"}
                      </button>
                    </div>
                    <div className="cg-muted">
                      {[
                        m.id,
                        m.image
                          ? t("이미지 지원", "Images")
                          : t("텍스트 전용", "Text only"),
                        m.context
                          ? t(
                              m.context.toLocaleString() + " 토큰",
                              m.context.toLocaleString() + " tokens",
                            )
                          : null,
                        m.efforts.join(" / "),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                    <CheckSummary model={m} t={t} ko={ko} />
                    <ModelSettings
                      label={
                        t("모델 설정", "Model settings") +
                        (m.cap || m.effort
                          ? " · " + t("사용자 지정", "Custom")
                          : "")
                      }
                    >
                      {() => (
                        <form
                          key={JSON.stringify([
                            state.accountId,
                            m.id,
                            m.limit,
                            m.cap,
                            m.effort,
                            m.efforts,
                          ])}
                          onSubmit={(e) => {
                            e.preventDefault();
                            const data = new FormData(e.currentTarget);
                            const save =
                              (
                                e.nativeEvent as SubmitEvent
                              ).submitter?.getAttribute("name") === "save";
                            const name = String(data.get("name") ?? "").trim();
                            if (save && !name) {
                              e.currentTarget
                                .querySelector<HTMLInputElement>(
                                  'input[name="name"]',
                                )
                                ?.focus();
                              return;
                            }
                            if (
                              save &&
                              state.presets?.some((p) => p.name === name) &&
                              !confirm(
                                t(
                                  "같은 이름의 프리셋을 덮어쓸까요?",
                                  "Replace this preset?",
                                ),
                              )
                            )
                              return;
                            void run(
                              save ? "preset" : "configure",
                              false,
                              m.id,
                              JSON.stringify({
                                name: save ? name : undefined,
                                description: save
                                  ? String(
                                      data.get("description") ?? "",
                                    ).trim() || undefined
                                  : undefined,
                                context: data.get("cap")
                                  ? Number(data.get("cap"))
                                  : undefined,
                                effort: data.get("effort") || undefined,
                              }),
                            );
                          }}
                        >
                          {m.limit && (
                            <label>
                              {t("컨텍스트 한도", "Context limit")}
                              <input
                                name="cap"
                                type="number"
                                min="1"
                                max={m.limit}
                                placeholder={String(m.limit)}
                                defaultValue={m.cap}
                                disabled={disabled}
                              />
                            </label>
                          )}
                          {m.efforts.length > 0 && (
                            <label>
                              {t("기본 추론 수준", "Reasoning effort")}
                              <select
                                name="effort"
                                defaultValue={m.effort ?? ""}
                                disabled={disabled}
                              >
                                <option value="">
                                  {t("모델 기본값", "Model default")}{" "}
                                  {m.defaultEffort}
                                </option>
                                {m.efforts.map((v) => (
                                  <option key={v} value={v}>
                                    {v}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                          <button type="submit" disabled={disabled}>
                            {t("적용", "Apply")}
                          </button>
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={(e) => {
                              e.currentTarget.form?.reset();
                              void run("configure", false, m.id, "{}");
                            }}
                          >
                            {t("초기화", "Reset")}
                          </button>
                          <label>
                            {t("프리셋 이름", "Preset name")}
                            <input
                              name="name"
                              maxLength={presetLimits.nameLength}
                              disabled={disabled}
                            />
                          </label>
                          <label className="cg-description">
                            {t("설명 · 작업 목적", "Description or purpose")}
                            <input
                              name="description"
                              maxLength={presetLimits.descriptionLength}
                              disabled={disabled}
                            />
                          </label>
                          <button disabled={disabled} name="save" type="submit">
                            {t("프리셋 저장", "Save preset")}
                          </button>
                        </form>
                      )}
                    </ModelSettings>
                  </div>
                ))}
                {!list.length && (
                  <p>{t("검색 결과가 없어요.", "No matching models.")}</p>
                )}
              </div>
              <ConnectionTest
                {...{ t, ko, selected, disabled, state, choose, tell, run }}
              />
            </>
          ) : (
            <p>
              {t(
                "사용할 수 있는 모델이 없어요. 플랜 권한을 확인해 주세요.",
                "No models available. Check your plan access.",
              )}
            </p>
          )}
        </>
      )}
    </>
  );
}

function ModelSettings({
  label,
  children,
}: {
  label: string;
  children: () => ReactNode;
}) {
  const [mounted, mount] = useState(false);
  return (
    <details
      className="cg-tune"
      onToggle={
        mounted
          ? undefined
          : (e) => {
              if (e.currentTarget.open) mount(true);
            }
      }
    >
      <summary>{label}</summary>
      {mounted && children()}
    </details>
  );
}

function ConnectionTest({
  t,
  ko,
  selected,
  disabled,
  state,
  choose,
  tell,
  run,
}: Pick<
  ConnectionState,
  "t" | "ko" | "selected" | "disabled" | "choose" | "tell" | "run"
> & { state: NonNullable<ConnectionState["state"]> }) {
  return (
    <>
      <strong>{t("모델 응답 테스트", "Connection test")}</strong>
      <p className="cg-muted">
        {t(
          "응답 검사는 1회, 도구 검사는 최대 2회 플랜 한도나 크레딧을 사용해요. 모델이 제안한 코드는 실행하지 않아요.",
          "Response checks use one plan request. Tool checks use up to two. No model-provided code runs.",
        )}
      </p>
      <div className="cg-actions">
        <select
          aria-label={t("테스트 모델", "Test model")}
          disabled={disabled}
          value={selected?.id}
          onChange={(e) => {
            choose(e.target.value);
            tell("");
          }}
        >
          {state.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <button
          disabled={disabled}
          data-step="test"
          className="cg-main"
          onClick={() => {
            if (
              confirm(
                t(
                  "선택한 모델에 테스트 요청을 한 번 보낼까요?",
                  "Send one test request to the selected model?",
                ),
              )
            )
              void run("test");
          }}
        >
          {t("응답 테스트", "Test response")}
        </button>
        <button
          disabled={disabled || !selected}
          onClick={() => {
            if (
              confirm(
                t(
                  "도구 호출과 결과 전달을 검사할까요? 플랜 요청을 최대 2회 사용합니다.",
                  "Check tool calling and result delivery? Uses up to two plan requests.",
                ),
              )
            )
              void run("test-tool");
          }}
        >
          {t("도구 호출 검사", "Test tool call")}
        </button>
      </div>
      {selected && <CheckSummary model={selected} t={t} ko={ko} detailed />}
    </>
  );
}
