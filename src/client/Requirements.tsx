import type { Requirements } from "../plugin/operations.ts";
import type { ConnectionState } from "./useConnection.ts";
export function requirements(data: FormData) {
  const result = {
    minContext: data.get("minimum") ? Number(data.get("minimum")) : undefined,
    image: data.has("needsImage") || undefined,
    verifiedTool: data.has("needsTool") || undefined,
    preferredEffort: data.get("preferred") || undefined,
    priority: data.get("priority") || undefined,
  };
  return Object.values(result).some((v) => v !== undefined)
    ? result
    : undefined;
}
export function RequirementsEditor({
  t,
  value,
  efforts,
}: {
  t: ConnectionState["t"];
  value?: Requirements;
  efforts: string[];
}) {
  return (
    <fieldset className="cg-requirements">
      <legend>{t("pick.requirements")}</legend>
      <div className="cg-actions">
        <label>
          {t("models.minContext")}
          <input
            type="number"
            min={1}
            max={Number.MAX_SAFE_INTEGER}
            name="minimum"
            defaultValue={value?.minContext}
          />
        </label>
        <label>
          {t("pick.priority")}
          <select
            aria-label={t("pick.priority")}
            name="priority"
            defaultValue={value?.priority ?? ""}
          >
            <option value="">{t("presets.default")}</option>
            <option value="speed">{t("pick.speed")}</option>
            <option value="success">{t("pick.success")}</option>
          </select>
        </label>
        <label>
          {t("pick.preferred")}
          <select
            aria-label={t("pick.preferred")}
            name="preferred"
            defaultValue={value?.preferredEffort ?? ""}
          >
            <option value="">{t("presets.default")}</option>
            {[
              ...new Set([
                ...efforts,
                ...(value?.preferredEffort ? [value.preferredEffort] : []),
              ]),
            ].map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            name="needsImage"
            defaultChecked={value?.image}
          />
          {t("pick.needsImage")}
        </label>
        <label>
          <input
            type="checkbox"
            name="needsTool"
            defaultChecked={value?.verifiedTool}
          />
          {t("pick.needsTool")}
        </label>
      </div>
    </fieldset>
  );
}
