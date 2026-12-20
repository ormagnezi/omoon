import { NextMoonQuarter, SearchMoonQuarter } from "astronomy-engine";
import { getMoon, type MoonState } from "./moon";

export interface CalendarDay {
  /** "YYYY-MM-DD" in the visitor's time zone. */
  key: string;
  day: number;
  /** Phase at local noon, used for the picture. */
  moon: MoonState;
  /** Set when an exact new, quarter or full moon falls on this local day. */
  event?: { quarter: 0 | 1 | 2 | 3; at: Date };
}

const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthKey = (year: number, month: number) => year * 12 + month;

/** Exact new, first quarter, full and last quarter moments in a local month. */
export function monthQuarters(year: number, month: number) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 1);
  const found: { quarter: 0 | 1 | 2 | 3; at: Date }[] = [];
  let q = SearchMoonQuarter(new Date(start.getTime() - 86_400_000 * 8));
  while (q.time.date < end) {
    if (q.time.date >= start) found.push({ quarter: q.quarter as 0 | 1 | 2 | 3, at: q.time.date });
    q = NextMoonQuarter(q);
  }
  return found;
}

/** Every day of a month, with the weekday the month starts on (0 is Sunday). */
export function buildMonth(year: number, month: number) {
  const events = new Map(monthQuarters(year, month).map((e) => [dayKey(e.at), e]));
  const count = new Date(year, month + 1, 0).getDate();
  const days: CalendarDay[] = [];
  for (let day = 1; day <= count; day++) {
    const noon = new Date(year, month, day, 12);
    const key = dayKey(noon);
    days.push({ key, day, moon: getMoon(noon), event: events.get(key) });
  }
  return { firstWeekday: new Date(year, month, 1).getDay(), days };
}
