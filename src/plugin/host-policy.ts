import hosts from "./hosts.json" with { type: "json" };

// Installation eligibility stays independent of the exact releases exercised in CI.
export const hostRange = ">=0.2.2-rc.5";
export const matrix = hosts;
