import type { UsageReport } from "./meter.ts";
export function csv(report: UsageReport) {
  const counts = [
    "requests",
    "completed",
    "failed",
    "limited",
    "cancelled",
    "reported",
    "input",
    "cached",
    "output",
    "reasoning",
    "total",
    "elapsed",
  ] as const;
  const metrics = [
    "avgMs",
    "textMs",
    "textSamples",
    "tps",
    "speedSamples",
    "cachePct",
    "failurePct",
  ] as const;
  const rows = [
    ["group", "from_utc", "through_utc", "model", ...counts, ...metrics],
    ...report.daily.map((d) => [
      "day",
      d.day,
      d.day,
      "",
      ...counts.map((k) => d[k]),
      ...metrics.map(() => ""),
    ]),
    ...report.models.map((m) => [
      "model",
      report.from,
      report.through,
      m.model,
      ...counts.map((k) => m[k]),
      ...metrics.map((k) => m[k]),
    ]),
  ];
  function field(v: string | number | null) {
    const text = String(v ?? "");
    // Neutralize spreadsheet formulas even when a model id starts with whitespace.
    const safe = /^\s*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }
  return rows.map((row) => row.map(field).join(",")).join("\r\n") + "\r\n";
}
