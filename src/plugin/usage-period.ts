export const dayMs = 86400000;
export const retentionDays = 30;
export const weekDays = 7;
export const defaultUsageDays = weekDays;
export const usagePeriods: readonly number[] = [1, weekDays, retentionDays];
export const usagePeriodLabels = usagePeriods.map(String);

export function utcDay(now = Date.now(), offset = 0) {
  return new Date(now - offset * dayMs).toISOString().slice(0, 10);
}

export function historyStart(now = Date.now()) {
  return utcDay(now, retentionDays - 1);
}
