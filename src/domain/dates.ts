import type { IsoDateTime, LocalDate } from "./types";

const pad = (value: number) => String(value).padStart(2, "0");

/** The local calendar date of `date`, as "YYYY-MM-DD". */
export const toLocalDate = (date: Date): LocalDate =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Midnight (local time) of a "YYYY-MM-DD" date. */
export const fromLocalDate = (localDate: LocalDate): Date => {
  const [year, month, day] = localDate.split("-").map(Number);

  return new Date(year, month - 1, day);
};

export const localDateOf = (timestamp: IsoDateTime): LocalDate =>
  toLocalDate(new Date(timestamp));

/** Whole calendar days from `from` to `to` (both local dates). */
export const daysBetween = (from: LocalDate, to: LocalDate): number => {
  const msPerDay = 24 * 60 * 60 * 1000;

  return Math.round(
    (fromLocalDate(to).getTime() - fromLocalDate(from).getTime()) / msPerDay,
  );
};

export const addDays = (localDate: LocalDate, days: number): LocalDate => {
  const date = fromLocalDate(localDate);

  date.setDate(date.getDate() + days);

  return toLocalDate(date);
};
