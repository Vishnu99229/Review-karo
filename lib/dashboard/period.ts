export type Period = "week" | "month" | "all";

export const PERIOD_LABELS: Record<Period, string> = {
  week: "This week",
  month: "This month",
  all: "All time",
};

export function parsePeriod(value: string | undefined): Period {
  if (value === "week" || value === "month" || value === "all") return value;
  return "month";
}

export function getPeriodStart(period: Period): string | null {
  if (period === "all") return null;
  const days = period === "week" ? 7 : 30;
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

export type PrevRange = { start: string; end: string };

export function getPrevRange(period: Period): PrevRange | null {
  if (period === "all") return null;
  const days = period === "week" ? 7 : 30;
  const end = new Date(Date.now() - days * 86_400_000);
  const start = new Date(end.getTime() - days * 86_400_000);
  return { start: start.toISOString(), end: end.toISOString() };
}

// Returns the ISO date string (YYYY-MM-DD) of the Monday containing a given date.
export function getMondayKey(date: Date): string {
  const day = date.getDay(); // 0 = Sun
  const offset = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setDate(date.getDate() + offset);
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().slice(0, 10);
}
