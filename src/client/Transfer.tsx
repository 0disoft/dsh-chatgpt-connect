import { settingsFetch, withPanelDeadline } from "./requests.ts";
import { useState, useEffect, useRef } from "react";
import {
  accountBoundSection,
  backupLimit,
  restoreSections,
  restoreSettings,
  type RestoreSection,
} from "../plugin/contract.ts";
import { publicCode, hints } from "../plugin/errors.ts";
import type { Request, Preview, history } from "../plugin/transfer.ts";
import type { ConnectionState } from "./useConnection.ts";

const labels = {
  alias: "profiles.alias",
  favorites: "transfer.favorites",
  models: "transfer.models",
  presets: "presets.title",
  budget: "statistics.limits",
  advisor: "advisor.title",
  usage: "usage.title",
} as const satisfies Record<RestoreSection, string>;
type Props = ConnectionState & { account: string };
export function Transfer(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="cg-card cg-transfer">
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "▾" : "▸"} {props.t("transfer.title")}
      </button>
      {open && <Form {...props} />}
    </div>
  );
}
function Form({ account, t, run, disabled, pending }: Props) {
  const [list, setList] = useState<{
    sources: string[];
    history: ReturnType<typeof history>;
  }>({ sources: [], history: [] });
  const [source, setSource] = useState(""),
    [file, setFile] = useState<File>(),
    [include, setInclude] = useState(false);
  const [selected, setSelected] = useState<RestoreSection[]>([
      ...restoreSettings,
    ]),
    [merge, setMerge] = useState(true);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [listError, setListError] = useState<ReturnType<typeof publicCode>>();
  const [preview, setPreview] = useState<Preview>();
  const owner = useRef<AbortController | null>(null);
  const visibleSections = restoreSections.filter(
    (k) => !source || !accountBoundSection(k),
  );
  const included = selected.filter((k) => visibleSections.includes(k));
  const only = included.join(",");
  async function send(body: Request, caller = owner.current?.signal) {
    if (!caller || caller.aborted)
      throw new DOMException("Aborted", "AbortError");
    return withPanelDeadline("transfer", caller, async (signal) => {
      const response = await settingsFetch({
        method: "POST",
        signal,
        cache: "no-store",
        redirect: "error",
        headers: {
          "content-type": "application/json",
          "x-chatgpt-connect": "1",
          "x-connect-action": "transfer",
          "x-connect-account": account,
        },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "HOST");
      return data;
    });
  }
  async function refreshList(caller?: AbortSignal) {
    try {
      setList(await send({ op: "list" }, caller));
      setListError(undefined);
    } catch (error) {
      if (caller?.aborted || owner.current?.signal.aborted) return;
      setList({ sources: [], history: [] });
      setSource("");
      setListError(publicCode(error));
    }
  }
  function reset() {
    setPreview(undefined);
    setMessage("");
  }
  async function perform(
    action: "list" | "export" | "preview" | "undo" | "apply",
    caller?: AbortSignal,
  ) {
    setBusy(true);
    if (action !== "list") reset();
    try {
      if (action === "list") {
        await refreshList(caller);
        return;
      }
      if (action === "export") {
        const data = await send({ op: "export", usage: include }, caller);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(data)], { type: "application/json" }),
        );
        a.download = "chatgpt-connect.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        return;
      }
      const confirm = action === "apply" ? preview?.token : undefined;
      let request: Request;
      if (action === "undo" || (action === "apply" && preview?.undo))
        request = { op: "undo", confirm };
      else if (source) request = { op: "copy", source, only, merge, confirm };
      else {
        if (!file || file.size > backupLimit) throw Error("INVALID_BACKUP");
        let data;
        try {
          data = JSON.parse(
            new TextDecoder("utf-8", { fatal: true }).decode(
              await file.arrayBuffer(),
            ),
          );
        } catch {
          throw Error("INVALID_BACKUP");
        }
        request = { op: "import", file: data, only, merge, confirm };
      }
      const result: Preview = await send(request, caller);
      if (!result.applied) {
        setPreview(result);
        return;
      }
      setMessage(t("transfer.done"));
      void run("local");
      await refreshList(caller);
    } catch (e) {
      if (caller?.aborted || owner.current?.signal.aborted) return;
      const code = publicCode(e);
      setMessage(t(hints[code]));
      if (code === "RESTORE_CHANGED") await refreshList(caller);
    } finally {
      if (!caller?.aborted && !owner.current?.signal.aborted) setBusy(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    owner.current = controller;
    void perform("list", controller.signal);
    return () => {
      controller.abort();
      if (owner.current === controller) owner.current = null;
    };
  }, []);
  const label = (name: string) =>
    Object.entries(labels).find(([k]) => k === name)?.[1];
  function names(csv: string) {
    return csv
      .split(",")
      .map((k) => {
        const key = label(k);
        return key ? t(key) : k;
      })
      .join(", ");
  }
  return (
    <>
      <b>{t("transfer.target", account)}</b>
      <fieldset disabled={busy || disabled || pending} onChange={reset}>
        <p>{t("transfer.note")}</p>
        <div className="cg-actions">
          <button onClick={() => perform("export")}>
            {t("transfer.download")}
          </button>
          <label>
            <input
              type="checkbox"
              checked={include}
              onChange={(e) => setInclude(e.target.checked)}
            />
            {t("usage.title")}
          </label>
        </div>
        <hr />
        {list.sources.length > 0 && (
          <label>
            {t("transfer.copy")}{" "}
            <select
              value={source}
              onChange={(e) => {
                setSource(e.target.value);
                setFile(undefined);
                setSelected((keys) => keys.filter((k) => k !== "usage"));
                setMerge(true);
              }}
            >
              <option value="">{t("transfer.file")}</option>
              {list.sources.map((id) => (
                <option key={id}>{id}</option>
              ))}
            </select>
          </label>
        )}
        {!source && (
          <label>
            {t("transfer.file")}{" "}
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => setFile(e.target.files?.[0])}
            />
          </label>
        )}
        <div className="cg-actions">
          {visibleSections.map((k) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={selected.includes(k)}
                onChange={(e) => {
                  if (k === "usage" && e.target.checked) setMerge(false);
                  setSelected(
                    e.target.checked
                      ? [...selected, k]
                      : selected.filter((s) => s !== k),
                  );
                }}
              />
              {t(k === "usage" ? "transfer.usage" : labels[k])}
            </label>
          ))}
        </div>
        <div className="cg-actions">
          <select
            value={merge ? "merge" : "replace"}
            onChange={(e) => setMerge(e.target.value === "merge")}
          >
            <option value="merge" disabled={included.includes("usage")}>
              {t("transfer.merge")}
            </option>
            <option value="replace">{t("transfer.replace")}</option>
          </select>
          <button
            disabled={!only || (!source && !file)}
            onClick={() => perform("preview")}
          >
            {t("transfer.preview")}
          </button>
        </div>
        {list.history.length > 0 && (
          <>
            <hr />
            <b>{t("transfer.history")}</b>
            {list.history.map((h) => (
              <small key={h.seq}>
                {new Date(h.at).toLocaleString(t.locale)} ·{" "}
                {t(h.mode === "merge" ? "transfer.merge" : "transfer.replace")}{" "}
                · {names(h.sections)}
              </small>
            ))}
            <button onClick={() => perform("undo")}>
              {t("transfer.undo")}
            </button>
          </>
        )}
        {preview && (
          <div className="cg-card" aria-live="polite">
            <strong>
              {preview.undo
                ? t("transfer.undo")
                : t(
                    preview.mode === "merge"
                      ? "transfer.merge"
                      : "transfer.replace",
                  )}
            </strong>
            <small>{t("transfer.legend")}</small>
            {Object.entries(preview.changes).map(([k, c]) => (
              <div key={k} className="cg-row">
                <span>
                  {names(k)} {"reordered" in c && t("transfer.order")}
                </span>
                <b>
                  {[c.added, c.changed, c.removed, c.keptConflicts].join(" / ")}
                </b>
              </div>
            ))}
            {preview.usage && (
              <p>
                {t("usage.title")} · {preview.usage.before} →{" "}
                {preview.usage.after}
              </p>
            )}
            {!!preview.missing.length && (
              <p>
                {t("transfer.missing")} · {preview.missing.join(", ")}
              </p>
            )}
            {!!preview.invalid.length && (
              <p>
                {t("transfer.invalid")} · {preview.invalid.join(", ")}
              </p>
            )}
            <button onClick={() => perform("apply")}>
              {t("models.apply")}
            </button>
          </div>
        )}
      </fieldset>
      {message && <p role="status">{message}</p>}
      {listError && (
        <div role="alert">
          <p>{t(hints[listError])}</p>
          <button
            disabled={busy || disabled || pending}
            onClick={() => perform("list")}
          >
            {t("transfer.reloadList")}
          </button>
        </div>
      )}
    </>
  );
}
