import { removalWarning } from "./Account.tsx";
import { useState } from "react";
import type { ConnectionState } from "./useConnection.ts";

export function Accounts({
  t,
  ask,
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
        <strong>{t("profiles.title")}</strong>
        <button
          aria-expanded={managing}
          disabled={blocked}
          onClick={() => (managing ? manage(false) : run("accounts"))}
        >
          {managing ? t("profiles.hide") : t("profiles.manage")}
        </button>
      </div>
      {managing && (
        <>
          <p className="cg-muted">{t("profiles.switchHelp")}</p>
          {state.accounts?.map((row) => {
            const current = row.id === state.accountId;
            return (
              <div key={row.id} className="cg-entry" data-current={current}>
                <div className="cg-row">
                  <b>{row.alias || row.id}</b>
                  {current && (
                    <span className="cg-recent">{t("profiles.active")}</span>
                  )}
                </div>
                <div className="cg-muted">
                  {[
                    row.alias && row.id,
                    row.account,
                    row.business && "Business",
                    !row.connected && t("profiles.loginRequired"),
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
                      aria-label={t("profiles.alias")}
                      maxLength={48}
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                    />
                    <button disabled={blocked}>{t("profiles.save")}</button>
                    <button type="button" onClick={() => setEdit("")}>
                      {t("profiles.cancel")}
                    </button>
                  </form>
                ) : (
                  <div className="cg-actions">
                    {!current &&
                      (row.connected ? (
                        <button
                          className="cg-main"
                          disabled={blocked}
                          onClick={async () => {
                            if (
                              await ask(
                                t("profiles.confirmSwitch") + "\n" + row.id,
                              )
                            )
                              void run("switch", false, row.id);
                          }}
                        >
                          {t("profiles.switch")}
                        </button>
                      ) : (
                        <button
                          disabled={blocked}
                          onClick={() => run("reconnect", false, row.id)}
                        >
                          {t("account.reconnect")}
                        </button>
                      ))}
                    <button
                      disabled={blocked}
                      onClick={() => {
                        setLabel(row.alias);
                        setEdit(row.id);
                      }}
                    >
                      {t("profiles.editAlias")}
                    </button>
                    {!current && (
                      <button
                        disabled={blocked}
                        className="cg-link"
                        onClick={async () => {
                          if (await ask(removalWarning(t, row.id)))
                            void run("remove", false, row.id);
                        }}
                      >
                        {t("profiles.remove")}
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
              aria-label={t("profiles.newId")}
              placeholder={t("profiles.example")}
            />
            <button disabled={blocked || !id || id === state.accountId}>
              {t("profiles.add")}
            </button>
          </form>
          <p className="cg-muted">{t("profiles.idRules")}</p>
        </>
      )}
    </div>
  );
}
