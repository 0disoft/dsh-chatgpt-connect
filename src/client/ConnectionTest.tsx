import type { ConnectionState } from "./useConnection.ts";
import { CheckSummary } from "./ModelTools.tsx";
export function ConnectionTest({
  t,
  selected,
  disabled,
  state,
  choose,
  tell,
  run,
}: Pick<
  ConnectionState,
  "t" | "selected" | "disabled" | "choose" | "tell" | "run"
> & { state: NonNullable<ConnectionState["state"]> }) {
  return (
    <>
      <strong>{t("models.testTitle")}</strong>
      <p className="cg-muted">{t("models.testCost")}</p>
      <div className="cg-actions">
        <select
          aria-label={t("models.testModel")}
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
            if (confirm(t("models.confirmResponse"))) void run("test");
          }}
        >
          {t("models.testResponse")}
        </button>
        <button
          disabled={disabled || !selected}
          onClick={() => {
            if (confirm(t("models.confirmTool"))) void run("test-tool");
          }}
        >
          {t("models.testTool")}
        </button>
      </div>
      {selected && <CheckSummary model={selected} t={t} detailed />}
    </>
  );
}
