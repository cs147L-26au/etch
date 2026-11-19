import { daysBetween, fromLocalDate, localDateOf } from "@/domain/dates";
import type { IsoDateTime, LocalDate } from "@/domain/types";

// Display formatting (UI copy). Kept out of the domain layer on purpose.

/** "Sat, Nov 14" */
export const formatShortDate = (date: Date): string =>
  date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

/** "4:26 pm" */
export const formatTime = (timestamp: IsoDateTime): string =>
  new Date(timestamp)
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .toLowerCase();

/** "Today", "Yesterday", or "Thu, Nov 12" */
export const formatDayHeading = (localDate: LocalDate, today: LocalDate): string => {
  const daysAgo = daysBetween(localDate, today);

  if (daysAgo === 0) {
    return "Today";
  }

  if (daysAgo === 1) {
    return "Yesterday";
  }

  return formatShortDate(fromLocalDate(localDate));
};

/** "today at 4:26 pm", "yesterday at 6:48 pm", "Nov 12 at 9:10 am" */
export const formatWhen = (timestamp: IsoDateTime, today: LocalDate): string => {
  const daysAgo = daysBetween(localDateOf(timestamp), today);
  const time = formatTime(timestamp);

  if (daysAgo === 0) {
    return `today at ${time}`;
  }

  if (daysAgo === 1) {
    return `yesterday at ${time}`;
  }

  const day = new Date(timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return `${day} at ${time}`;
};

/** "in 5 days", "tomorrow", "today" */
export const formatDaysAhead = (days: number): string => {
  if (days <= 0) {
    return "today";
  }

  return days === 1 ? "tomorrow" : `in ${days} days`;
};

/** "Sunday" */
export const formatWeekday = (localDate: LocalDate): string =>
  fromLocalDate(localDate).toLocaleDateString("en-US", { weekday: "long" });
