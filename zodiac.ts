/**
 * Conventional (tropical) sun-sign dates, as printed in most horoscopes.
 * The real boundaries move by about a day from year to year; greeting cards use the fixed table.
 */
export const signs = [
  "capricorn", "aquarius", "pisces", "aries", "taurus", "gemini",
  "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius",
] as const;
export type Sign = (typeof signs)[number];
export type Element = "fire" | "earth" | "air" | "water";

/** First day of each sign, as [month, day]. Ordered through the calendar year. */
const starts: [Sign, number, number][] = [
  ["aquarius", 1, 20], ["pisces", 2, 19], ["aries", 3, 21], ["taurus", 4, 20],
  ["gemini", 5, 21], ["cancer", 6, 21], ["leo", 7, 23], ["virgo", 8, 23],
  ["libra", 9, 23], ["scorpio", 10, 23], ["sagittarius", 11, 22], ["capricorn", 12, 22],
];

export function zodiacSign(month: number, day: number): Sign {
  let sign: Sign = "capricorn";
  for (const [s, m, d] of starts) if (month > m || (month === m && day >= d)) sign = s;
  return sign;
}

export const glyphs: Record<Sign, string> = {
  aries: "\u2648", taurus: "\u2649", gemini: "\u264A", cancer: "\u264B",
  leo: "\u264C", virgo: "\u264D", libra: "\u264E", scorpio: "\u264F",
  sagittarius: "\u2650", capricorn: "\u2651", aquarius: "\u2652", pisces: "\u2653",
};

export const elements: Record<Sign, Element> = {
  aries: "fire", leo: "fire", sagittarius: "fire",
  taurus: "earth", virgo: "earth", capricorn: "earth",
  gemini: "air", libra: "air", aquarius: "air",
  cancer: "water", scorpio: "water", pisces: "water",
};

/** Parses "YYYY-MM-DD" from a date input. Returns null for anything that is not a real date. */
export function parseBirthDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  // Noon UTC keeps the same calendar day in every time zone from UTC-11 to UTC+11.
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return { year, month, day, date };
}
