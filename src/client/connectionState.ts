import type { View } from "../plugin/contract.ts";
import type { PanelAction } from "../plugin/contract.ts";
type State = {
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
    case "query":
    case "notice":
      return { ...prev, [event.type]: event.value };
    case "result": {
      const { op, quiet, data } = event;
      if (op === "doctor") return { ...prev, report: data.report, error: "" };
      if (data.adding && prev.state && (op === "add" || op === "reconnect")) {
        return {
          ...prev,
          state: {
            ...prev.state,
            pending: true,
            adding: data.adding,
            error: undefined,
          },
          error: "",
        };
      }
      const reset =
        data.accountId !== prev.state?.accountId ||
        data.connected !== prev.state?.connected ||
        op === "logout" ||
        op === "forget";
      const probe =
        prev.notice === "verified"
          ? "text"
          : prev.notice === "tool-verified"
            ? "tool"
            : undefined;
      const staleProbe =
        probe &&
        !data.models.some(
          (m) =>
            m.checks?.[probe]?.passed &&
            m.checks[probe]?.at === prev.state?.checkedAt,
        );
      const keep =
        quiet &&
        !reset &&
        !data.error &&
        ["REVOCATION_UNCONFIRMED", "MISMATCH"].includes(prev.error);
      return {
        ...prev,
        state:
          reset || data.checkedAt !== undefined
            ? data
            : { ...data, checkedAt: prev.state?.checkedAt },
        retrySeconds: data.retrySeconds,
        managing: prev.managing || op === "accounts",
        report: quiet && !reset ? prev.report : undefined,
        chosen: reset ? "" : prev.chosen,
        query: reset ? "" : prev.query,
        notice: data.verified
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
            : data.verified === false
              ? "MISMATCH"
              : keep
                ? prev.error
                : "",
      };
    }
  }
}
