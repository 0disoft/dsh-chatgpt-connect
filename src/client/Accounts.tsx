import { useState } from "react";
import type { ConnectionState } from "./useConnection.ts";

export function Accounts({
  t,
  state,
  managing,
  manage,
  run,
  disabled,
  pending,
}: ConnectionState) {
  const [id, setId] = useState("");
  const [edit, setEdit] = useState("");
  const [label, setLabel] = useState("");
  const blocked = disabled || pending;
  if (!state) return null;
  return (
    <div className="cg-card cg-dashboard">
      <div className="cg-row">
        <strong>{t("프로필 계정", "Profile accounts")}</strong>
        <button
          aria-expanded={managing}
          disabled={blocked}
          onClick={() => (managing ? manage(false) : run("accounts"))}
        >
          {managing
            ? t("목록 닫기", "Hide accounts")
            : t("계정 추가 및 전환", "Add or switch accounts")}
        </button>
      </div>
      {managing && (
        <>
          <p className="cg-muted">
            {t(
              "전환하면 이 프로필의 기본 계정이 바뀌어요. 다른 워크스페이스에서는 새 채팅을 시작하세요.",
              "Switching saves this profile’s default. Start a new chat when changing workspaces.",
            )}
          </p>
          {state.accounts?.map((row) => {
            const current = row.id === state.accountId;
            return (
              <div key={row.id} className="cg-entry" data-current={current}>
                <div className="cg-row">
                  <b>{row.alias || row.id}</b>
                  {current && (
                    <span className="cg-recent">{t("사용 중", "Active")}</span>
                  )}
                </div>
                <div className="cg-muted">
                  {[
                    row.alias && row.id,
                    row.account,
                    row.business && "Business",
                    !row.connected && t("로그인 필요", "Sign-in required"),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
                {edit === row.id ? (
                  <form
                    className="cg-actions"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void run("rename", false, row.id, label);
                      setEdit("");
                    }}
                  >
                    <input
                      aria-label={t("별칭", "Alias")}
                      maxLength={48}
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                    />
                    <button disabled={blocked}>{t("저장", "Save")}</button>
                    <button type="button" onClick={() => setEdit("")}>
                      {t("취소", "Cancel")}
                    </button>
                  </form>
                ) : (
                  <div className="cg-actions">
                    {!current &&
                      (row.connected ? (
                        <button
                          className="cg-main"
                          disabled={blocked}
                          onClick={() => {
                            if (
                              confirm(
                                t(
                                  "이 계정을 프로필 기본값으로 설정할까요? 기존 대화에는 다른 계정의 내용이 포함될 수 있어요.",
                                  "Switch this profile to this account? Existing chats may contain another account’s data.",
                                ) +
                                  "\n" +
                                  row.id,
                              )
                            )
                              void run("switch", false, row.id);
                          }}
                        >
                          {t("전환", "Switch")}
                        </button>
                      ) : (
                        <button
                          disabled={blocked}
                          onClick={() => run("reconnect", false, row.id)}
                        >
                          {t("다시 로그인", "Sign in again")}
                        </button>
                      ))}
                    <button
                      disabled={blocked}
                      onClick={() => {
                        setLabel(row.alias);
                        setEdit(row.id);
                      }}
                    >
                      {t("별칭 편집", "Edit alias")}
                    </button>
                    {!current && (
                      <button
                        disabled={blocked}
                        className="cg-link"
                        onClick={() => {
                          if (
                            confirm(
                              t(
                                "이 등록을 삭제하면 공유 중인 모든 프로필에서 로그아웃됩니다.",
                                "Removing this registration signs out every profile sharing it.",
                              ) +
                                "\n" +
                                row.id,
                            )
                          )
                            void run("remove", false, row.id);
                        }}
                      >
                        {t("삭제", "Remove")}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <form
            className="cg-actions"
            onSubmit={(e) => {
              e.preventDefault();
              void run("add", false, id);
            }}
          >
            <input
              value={id}
              pattern="[a-z][a-z0-9\-]{0,47}"
              required
              maxLength={48}
              onChange={(e) => setId(e.target.value)}
              aria-label={t("새 계정 ID", "New account ID")}
              placeholder={t(
                "새 계정 ID (예: personal)",
                "New ID (e.g. personal)",
              )}
            />
            <button disabled={blocked || !id || id === state.accountId}>
              {t("계정 추가", "Add account")}
            </button>
          </form>
          <p className="cg-muted">
            {t(
              "소문자로 시작하고 영문 소문자·숫자·하이픈만 사용하세요. 로그인해도 자동 전환되지 않아요.",
              "Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.",
            )}
          </p>
        </>
      )}
    </div>
  );
}
