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
  list,
  selected,
  choose,
  tell,
}: ConnectionState) {
  if (!state) return null;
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
            <button disabled={disabled} onClick={() => run("sync")}>
              {t("동기화", "Sync models")}
            </button>
          </div>
          {state.updated && (
            <div className="cg-muted">
              {t("최근 동기화", "Last synced")}{" "}
              {new Date(state.updated).toLocaleString(ko ? "ko-KR" : "en-US")}
            </div>
          )}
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
                            m.image
                              ? t("이미지 지원", "Images")
                              : t("텍스트 전용", "Text only"),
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
                    {(m.limit || m.efforts.length > 0) && (
                      <details className="cg-tune">
                        <summary>
                          {t("모델 설정", "Model settings")}
                          {m.cap || m.effort
                            ? " · " + t("사용자 지정", "Custom")
                            : ""}
                        </summary>
                        <form
                          key={JSON.stringify([state.accountId, m])}
                          onSubmit={(e) => {
                            e.preventDefault();
                            const data = new FormData(e.currentTarget);
                            void run(
                              "configure",
                              false,
                              m.id,
                              JSON.stringify({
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
                        </form>
                      </details>
                    )}
                  </div>
                ))}
                {!list.length && (
                  <p>{t("검색 결과가 없어요.", "No matching models.")}</p>
                )}
              </div>
              <strong>{t("모델 응답 테스트", "Connection test")}</strong>
              <p className="cg-muted">
                {t(
                  "요청 1회가 플랜 한도나 크레딧을 사용해요. 기본 모델은 유지돼요.",
                  "One short request uses plan allowance or credits. Your chat model stays unchanged.",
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
              </div>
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
