import type { View } from "../plugin/contract.ts";
import type { PanelAction } from "../plugin/contract.ts";
export function selectedModel(state: View | undefined, chosen: string) {
  return (
    state?.models.find((m) => m.id === chosen) ??
    state?.models.find((m) => m.id === state.prefs?.recent[0]) ??
    state?.models[0]
  );
}
type State = {
  probeKind?: "text" | "tool";
  state?: View;
  report?: View["report"];
  busy: string;
  error: string;
  retrySeconds?: number;
  notice: string;
  chosen: string;
  query: string;
  managing: boolean;
};
export const initialState: State = {
  busy: "",
  error: "",
  notice: "",
  chosen: "",
  query: "",
  managing: false,
};
type Event =
  | { type: "begin"; op: PanelAction }
  | { type: "end" }
  | { type: "failed"; error: string; retrySeconds?: number }
  | { type: "manage"; value: boolean }
  | { type: "chosen" | "query" | "notice"; value: string }
  | { type: "result"; op: PanelAction; quiet: boolean; data: View };
export function transition(prev: State, event: Event): State {
  switch (event.type) {
    case "begin":
      return { ...prev, busy: event.op, report: undefined, notice: "" };
    case "end":
      return { ...prev, busy: "" };
    case "failed":
      return { ...prev, error: event.error, retrySeconds: event.retrySeconds };
    case "manage":
      return { ...prev, managing: event.value };
    case "chosen":
      return {
        ...prev,
        chosen: event.value,
        error: prev.error === "MISMATCH" ? "" : prev.error,
        notice:
          prev.notice === "verified" || prev.notice === "tool-verified"
            ? ""
            : prev.notice,
      };
    case "query":
    case "notice":
      return { ...prev, [event.type]: event.value };
    case "result": {
      const { op, quiet, data } = event;
      if (op === "doctor") return { ...prev, report: data.report, error: "" };
      if (prev.state && (op === "add" || op === "reconnect")) {
        return {
          ...prev,
          state: {
            ...prev.state,
            pending: Boolean(data.adding),
            adding: data.adding,
            error: data.adding ? undefined : data.error,
          },
          error: "",
        };
      }
      const reset =
        data.accountId !== prev.state?.accountId ||
        data.connected !== prev.state?.connected ||
        op === "logout" ||
        op === "forget";
      const probeKind =
        data.verified !== undefined
          ? op === "test-tool"
            ? "tool"
            : "text"
          : prev.probeKind;
      const selected = selectedModel(data, reset ? "" : prev.chosen);
      const check = probeKind && selected?.checks?.[probeKind];
      const currentProbe =
        !reset &&
        check &&
        selected?.id === selectedModel(prev.state, prev.chosen)?.id &&
        check.at === (data.checkedAt ?? prev.state?.checkedAt);
      const staleProbe =
        (prev.notice === "verified" || prev.notice === "tool-verified") &&
        !(currentProbe && check.passed);
      const keep =
        quiet &&
        !reset &&
        !data.error &&
        (prev.error === "REVOCATION_UNCONFIRMED" ||
          (prev.error === "MISMATCH" && currentProbe && !check.passed));
      return {
        ...prev,
        state:
          reset || data.checkedAt !== undefined
            ? data
            : { ...data, checkedAt: prev.state?.checkedAt },
        probeKind: currentProbe ? probeKind : undefined,
        retrySeconds: data.retrySeconds,
        managing: prev.managing || op === "accounts",
        report: quiet && !reset ? prev.report : undefined,
        chosen: reset ? "" : prev.chosen,
        query: reset ? "" : prev.query,
        notice:
          data.verified && currentProbe && check.passed
            ? op === "test-tool"
              ? "tool-verified"
              : "verified"
            : op === "sync" && !data.error
              ? "synced"
              : reset || staleProbe
                ? ""
                : prev.notice,
        error:
          data.revoked === false
            ? "REVOCATION_UNCONFIRMED"
            : data.verified === false && currentProbe && !check.passed
              ? "MISMATCH"
              : keep
                ? prev.error
                : "",
      };
    }
  }
}
