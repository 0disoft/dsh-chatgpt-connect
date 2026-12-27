import type { ConnectionState } from "./useConnection.ts";
import { ConnectionTest } from "./ConnectionTest.tsx";
import { RequirementsEditor, requirements } from "./Requirements.tsx";
import { useState, memo, useId } from "react";
import { presetLimits } from "../plugin/contract.ts";
export const ModelRows = memo(function ModelRows({
  list,
  selected,
  sample,
  t,
  ask,
  state,
  disabled,
  choose,
  tell,
  run,
}: Pick<
  ConnectionState,
  "list" | "selected" | "t" | "ask" | "disabled" | "choose" | "tell" | "run"
> & {
  sample?: NonNullable<ConnectionState["usage"]>["models"][number];
  state: NonNullable<ConnectionState["state"]>;
}) {
  const favorites = new Set(state.prefs?.favorites);
  const recent = new Set(state.prefs?.recent);
  const panel = useId();
  const [drafts, setDrafts] = useState<Set<string>>(() => new Set());
  function markDraft(id: string, dirty: boolean) {
    setDrafts((previous) => {
      if (previous.has(id) === dirty) return previous;
      const next = new Set(previous);
      if (dirty) next.add(id);
      else next.delete(id);
      return next;
    });
  }
  return (
    <div className="cg-workbench">
      <div className="cg-list" role="group" aria-label={t("models.title")}>
        {list.map((m) => {
          const favorite = favorites.has(m.id);
          return (
            <div key={m.id} data-selected={selected?.id === m.id}>
              <button
                className="cg-model"
                disabled={disabled}
                aria-controls={panel}
                aria-pressed={selected?.id === m.id}
                onClick={() => {
                  choose(m.id);
                  tell("");
                  void run("recent", false, m.id);
                }}
              >
                <b>{m.name}</b>
                <small>
                  {[
                    m.effort ?? m.defaultEffort,
                    m.context?.toLocaleString(t.locale),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  {recent.has(m.id) && (
                    <>
                      {" "}
                      · <span>{t("models.recent")}</span>
                    </>
                  )}
                </small>
              </button>
              <button
                className="cg-star"
                disabled={disabled}
                aria-pressed={favorite}
                aria-label={t("models.favorite") + " " + m.name}
                onClick={() =>
                  run(favorite ? "unfavorite" : "favorite", false, m.id)
                }
              >
                <svg
                  width="18"
                  height="18"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  fill={favorite ? "currentColor" : "none"}
                >
                  <path d="M12 2.5l3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" />
                </svg>
              </button>
            </div>
          );
        })}
        {!list.length && <p role="status">{t("models.noMatch")}</p>}
      </div>
      <section
        className="cg-inspector"
        id={panel}
        aria-label={t("models.settings")}
      >
        {selected && (
          <>
            <h3 aria-live="polite">{selected.name}</h3>
            <div className="cg-model-spec">
              <span>{selected.id}</span>
              <span>
                {selected.image ? t("models.images") : t("models.text")}
              </span>
              <span>
                {selected.context ? t("models.tokens", selected.context) : "—"}
              </span>
              {(selected.cap || selected.effort) && (
                <strong>{t("models.custom")}</strong>
              )}
            </div>
            {sample && (
              <dl className="cg-facts">
                <div>
                  <dt>{t("statistics.success")}</dt>
                  <dd>
                    {sample.successPct == null ? "—" : sample.successPct + "%"}
                  </dd>
                </div>
                <div>
                  <dt>{t("statistics.firstText")}</dt>
                  <dd>
                    {sample.textSamples >= 3 ? sample.textMs + " ms" : "—"}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t("statistics.completed")} / {t("usage.requests")}
                  </dt>
                  <dd>
                    {sample.completed} / {sample.requests}
                  </dd>
                </div>
              </dl>
            )}
          </>
        )}
        {state.models
          .filter((m) => m.id === selected?.id || drafts.has(m.id))
          .map((m) => (
            <ModelSettingsForm
              dirty={drafts.has(m.id)}
              setDirty={(value) => markDraft(m.id, value)}
              key={m.id}
              active={m.id === selected?.id}
              {...{ m, state, t, ask, disabled, run }}
            />
          ))}
        <ConnectionTest
          {...{ t, ask, selected, disabled, state, choose, tell, run }}
        />
      </section>
    </div>
  );
});
function ModelSettingsForm({
  active,
  dirty,
  setDirty,
  m,
  state,
  t,
  ask,
  disabled,
  run,
}: Pick<ConnectionState, "t" | "ask" | "disabled" | "run"> & {
  state: NonNullable<ConnectionState["state"]>;
  active: boolean;
  dirty: boolean;
  setDirty: (value: boolean) => void;
  m: NonNullable<ConnectionState["state"]>["models"][number];
}) {
  const [savingPreset, setSavingPreset] = useState(false);
  const presetId = useId();
  const serverKey = JSON.stringify([
    state.accountId,
    m.id,
    m.limit,
    m.cap,
    m.effort,
    m.efforts,
  ]);
  const [lockedKey, setLockedKey] = useState(serverKey);

  if (!dirty && lockedKey !== serverKey) setLockedKey(serverKey);
  return (
    <div className="cg-tune cg-config" hidden={!active}>
      <form
        key={lockedKey}
        onChange={() => {
          if (!dirty) setDirty(true);
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = new FormData(form);
          const save =
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("name") ===
            "save";
          const name = String(data.get("name") ?? "").trim();
          if (save && !name) {
            form.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
            return;
          }
          if (
            save &&
            state.presets?.some((p) => p.name === name) &&
            !(await ask(t("models.replacePreset")))
          )
            return;
          const ok = await run(
            save ? "preset" : "configure",
            false,
            m.id,
            JSON.stringify({
              name: save ? name : undefined,
              requirements: save ? requirements(data) : undefined,
              description: save
                ? String(data.get("description") ?? "").trim() || undefined
                : undefined,
              context: data.get("cap") ? Number(data.get("cap")) : undefined,
              effort: data.get("effort") || undefined,
            }),
          );
          if (ok) {
            setDirty(false);
            setLockedKey(serverKey);
          }
        }}
      >
        {m.limit && (
          <label>
            {t("models.context")}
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
            {t("models.effort")}
            <select
              name="effort"
              defaultValue={m.effort ?? ""}
              disabled={disabled}
            >
              <option value="">
                {t("models.default")} {m.defaultEffort}
              </option>
              {m.efforts.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        )}
        <button className="cg-main" type="submit" disabled={disabled}>
          {t("models.apply")}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={async (e) => {
            const form = e.currentTarget.form;
            if (await run("configure", false, m.id, "{}")) {
              setDirty(false);
              form?.reset();
            }
          }}
        >
          {t("models.reset")}
        </button>
        <button
          type="button"
          className="cg-link"
          aria-expanded={savingPreset}
          aria-controls={presetId}
          onClick={() => setSavingPreset(!savingPreset)}
        >
          {savingPreset ? t("ui.collapse") : t("models.savePreset")}
        </button>
        <fieldset
          className="cg-preset-fields"
          id={presetId}
          hidden={!savingPreset}
          disabled={!savingPreset}
        >
          <label>
            {t("models.presetName")}
            <input
              name="name"
              maxLength={presetLimits.nameLength}
              disabled={disabled}
            />
          </label>
          <label className="cg-description">
            {t("models.description")}
            <input
              name="description"
              maxLength={presetLimits.descriptionLength}
              disabled={disabled}
            />
          </label>
          <RequirementsEditor t={t} efforts={m.efforts} />
          <button disabled={disabled} name="save" type="submit">
            {t("models.savePreset")}
          </button>
        </fieldset>
      </form>
    </div>
  );
}
