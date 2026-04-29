export type IsoDate = string; // "YYYY-MM-DD"

function toUtcMs(d: IsoDate): number {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, day);
}

function fromUtcMs(ms: number): IsoDate {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function enumerateDays(start: IsoDate, end: IsoDate): IsoDate[] {
  const startMs = toUtcMs(start);
  const endMs = toUtcMs(end);
  if (endMs < startMs) return [];
  const out: IsoDate[] = [];
  for (let ms = startMs; ms <= endMs; ms += DAY_MS) out.push(fromUtcMs(ms));
  return out;
}

export function isWithinRange(date: IsoDate, start: IsoDate, end: IsoDate): boolean {
  const ms = toUtcMs(date);
  return ms >= toUtcMs(start) && ms <= toUtcMs(end);
}

export function daysBetween(start: IsoDate, end: IsoDate): number {
  const startMs = toUtcMs(start);
  const endMs = toUtcMs(end);
  if (endMs < startMs) return 0;
  return Math.round((endMs - startMs) / DAY_MS) + 1;
}
