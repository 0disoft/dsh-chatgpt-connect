import { dayMs, weekDays } from "./usage-period.js";
import { fields } from "./operations.js";
// The seven preceding full UTC days provide a fixed rate. At each UTC midnight
// drop the oldest day before projecting further into the rolling window.
function forecast(limit, days, now, weekly) {
    const history = days.slice(0, weekDays);
    if (history.filter((v) => v > 0).length < 3)
        return null;
    const pace = history.reduce((a, b) => a + b, 0) / weekDays;
    const window = days.slice(weekly ? 1 : weekDays);
    let start = now, end = (Math.floor(now / dayMs) + 1) * dayMs;
    for (let i = 0; i < (weekly ? weekDays : 1); i++) {
        const remaining = limit - window.reduce((a, b) => a + b, 0);
        if (remaining <= 0)
            return new Date(start).toISOString();
        const eta = start + Math.ceil((remaining / pace) * dayMs);
        if (eta < end)
            return new Date(eta).toISOString();
        window[window.length - 1] += pace * ((end - start) / dayMs);
        window.shift();
        window.push(0);
        start = end;
        end += dayMs;
    }
    return null;
}
export function progress(limits, used, days, now) {
    return fields.flatMap((key) => {
        const limit = limits[key];
        if (!limit)
            return [];
        const value = used[key], percent = Math.floor((100 * value) / limit);
        const stage = value >= limit ? 100 : percent >= 80 ? 80 : percent >= 50 ? 50 : 0;
        return [
            {
                key,
                limit,
                value,
                percent,
                stage,
                etaUtc: stage === 100
                    ? null
                    : forecast(limit, days.map((d) => key.endsWith("Tokens") ? d.total : d.requests), now, key.startsWith("week")),
            },
        ];
    });
}
