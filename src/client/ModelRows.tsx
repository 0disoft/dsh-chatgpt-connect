import type { ConnectionState } from "./useConnection.ts";
import { CheckSummary } from "./ModelTools.tsx";
import { RequirementsEditor, requirements } from "./Requirements.tsx";
import { useState, memo, type ReactNode, useId } from "react";
import { presetLimits } from "../plugin/contract.ts";
export const ModelRows = memo(function ModelRows({
  list,
  t,
  ask,
  state,
  disabled,
  choose,
  tell,
  run,
}: Pick<
  ConnectionState,
  "list" | "t" | "ask" | "disabled" | "choose" | "tell" | "run"
> & { state: NonNullable<ConnectionState["state"]> }) {
  return (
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
              <small className="cg-recent">{t("models.recent")}</small>
            )}
            <button
              className="cg-star"
              disabled={disabled}
              aria-pressed={!!state.prefs?.favorites.includes(m.id)}
              aria-label={t("models.favorite") + " " + m.name}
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
          <div className="cg-model-spec">
            <span>{m.id}</span>
            <span>{m.image ? t("models.images") : t("models.text")}</span>
            <span>{m.context ? t("models.tokens", m.context) : "—"}</span>
          </div>
          {m.efforts.length > 0 && (
            <small className="cg-efforts">{m.efforts.join(" / ")}</small>
          )}
          <CheckSummary model={m} t={t} />
          <ModelSettings
            label={
              t("models.settings") +
              (m.cap || m.effort ? " · " + t("models.custom") : "")
            }
          >
            {() => (
              <ModelSettingsForm
                m={m}
                state={state}
                t={t}
                ask={ask}
                disabled={disabled}
                run={run}
              />
            )}
          </ModelSettings>
        </div>
      ))}
      {!list.length && <p>{t("models.noMatch")}</p>}
    </div>
  );
});
function ModelSettingsForm({
  m,
  state,
  t,
  ask,
  disabled,
  run,
}: Pick<ConnectionState, "t" | "ask" | "disabled" | "run"> & {
  state: NonNullable<ConnectionState["state"]>;
  m: NonNullable<ConnectionState["state"]>["models"][number];
}) {
  const [dirty, setDirty] = useState(false);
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
    <form
      key={lockedKey}
      onChange={() => setDirty(true)}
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
      <button type="submit" disabled={disabled}>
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
    </form>
  );
}
function ModelSettings({
  label,
  children,
}: {
  label: string;
  children: () => ReactNode;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState<boolean>();
  return (
    <>
      <button
        type="button"
        className="cg-edit-model"
        aria-expanded={!!expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        {label}
      </button>
      <div className="cg-tune" id={id} hidden={!expanded}>
        {expanded !== undefined && children()}
      </div>
    </>
  );
}
