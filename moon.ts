/**
 * Lunar calculations, based on astronomy-engine (VSOP87 / NOVAS derived models,
 * documented at https://github.com/cosinekitty/astronomy).
 *
 * These are computed predictions for the Moon as seen from the centre of the Earth,
 * not observations. They ignore local horizon, weather and observer position.
 */
import { Body, Illumination, MoonPhase, SearchMoonPhase } from "astronomy-engine";

export const SYNODIC_MONTH = 29.530588; // mean length in days
const DAY = 86_400_000;

export const phaseKeys = [
  "new",
  "waxingCrescent",
  "firstQuarter",
  "waxingGibbous",
  "full",
  "waningGibbous",
  "lastQuarter",
  "waningCrescent",
] as const;
export type PhaseKey = (typeof phaseKeys)[number];

/**
 * New, quarter and full are instants. We use their names for roughly half a day
 * either side (the Moon moves about 12.2 degrees a day relative to the Sun).
 */
const PRINCIPAL_WINDOW = 6.1;

export function phaseFromAngle(angle: number): PhaseKey {
  const a = ((angle % 360) + 360) % 360;
  const quarter = Math.round(a / 90);
  if (Math.abs(a - quarter * 90) <= PRINCIPAL_WINDOW) return phaseKeys[(quarter % 4) * 2];
  return phaseKeys[Math.floor(a / 90) * 2 + 1];
}

export interface MoonState {
  /** Ecliptic longitude of the Moon relative to the Sun: 0 new, 90 first quarter, 180 full. */
  angle: number;
  /** Illuminated fraction of the visible disc, 0 to 1. */
  illumination: number;
  phase: PhaseKey;
}

export function getMoon(date: Date): MoonState {
  const angle = MoonPhase(date);
  return {
    angle,
    illumination: Illumination(Body.Moon, date).phase_fraction,
    phase: phaseFromAngle(angle),
  };
}

function search(angle: number, from: Date, limitDays: number): Date {
  const hit = SearchMoonPhase(angle, from, limitDays);
  if (!hit) throw new Error(`No lunar phase ${angle} found within ${limitDays} days`);
  return hit.date;
}

export interface LunarCycle {
  start: Date;
  full: Date;
  end: Date;
  lengthDays: number;
}

/** The lunation that contains `date`, from one new moon to the next. */
export function getCycle(date: Date): LunarCycle {
  const start = search(0, date, -40);
  const end = search(0, date, 40);
  return {
    start,
    full: search(180, start, 20),
    end,
    lengthDays: (end.getTime() - start.getTime()) / DAY,
  };
}

export const getNextFullMoon = (date: Date) => search(180, date, 40);
export const daysBetween = (a: Date, b: Date) => (b.getTime() - a.getTime()) / DAY;
export const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY);

/** The hero has one concept render for every 22.5 degrees of phase. */
export const HERO_FRAMES = 16;
export const heroFrame = (angle: number) => Math.round(angle / (360 / HERO_FRAMES)) % HERO_FRAMES;

/** Principal phases in astronomy-engine's quarter order: 0 new, 1 first quarter, 2 full, 3 last quarter. */
export const quarterPhase = ["new", "firstQuarter", "full", "lastQuarter"] as const satisfies readonly PhaseKey[];

/** When the Moon next reaches `angle` (0 new, 180 full), searching forward from `from`. */
export const findPhase = (angle: number, from: Date, limitDays = 32) => search(angle, from, limitDays);
