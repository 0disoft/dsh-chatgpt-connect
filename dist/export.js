export function csv(report, model) {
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
    ];
    const metrics = [
        "avgMs",
        "textMs",
        "textSamples",
        "tps",
        "speedSamples",
        "cachePct",
        "failurePct",
        "successPct",
        "limitedPct",
        "tokenSharePct",
    ];
    const extra = [
        "textP50Ms",
        "textP95Ms",
        "textN",
        "completionP50Ms",
        "completionP95Ms",
        "completionN",
        "previousRequests",
        "previousTokens",
    ];
    const rows = [
        [
            "group",
            "from_utc",
            "through_utc",
            "model",
            ...counts,
            ...metrics,
            ...extra,
        ],
        ...(model === undefined ? report.daily : []).map((d) => [
            "day",
            d.day,
            d.day,
            "",
            ...counts.map((k) => d[k]),
            ...metrics.map(() => ""),
            ...extra.map(() => ""),
        ]),
        ...report.models
            .filter((m) => model === undefined || model === m.model)
            .map((m) => [
            "model",
            report.from,
            report.through,
            m.model,
            ...counts.map((k) => m[k]),
            ...metrics.map((k) => m[k]),
            ...[m.latency?.text, m.latency?.completion].flatMap((v) => [
                v?.p50 ?? null,
                v?.p95 ?? null,
                v?.n ?? null,
            ]),
            m.previous?.requests ?? null,
            m.previous?.total ?? null,
        ]),
    ];
    return rows.map((row) => row.map((v) => csvCell(v, true)).join(",")).join("\r\n") + "\r\n";
}
export function csvCell(v, quoteAll = true) {
    const text = String(v ?? "");
    // Neutralize spreadsheet formulas even when a model id starts with whitespace.
    const safe = /^\s*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
    if (!quoteAll && !/[",\r\n']/.test(safe))
        return safe;
    return '"' + safe.replaceAll('"', '""') + '"';
}
