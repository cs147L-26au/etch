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

const pad2 = (value: number) => String(value).padStart(2, "0");

/** Time left on a lock: "2d 14h 05m", "14h 05m", "5m 09s". Zero or less: "0s". */
export const formatCountdown = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${pad2(minutes)}m`;
  }

  if (hours > 0) {
    return `${hours}h ${pad2(minutes)}m`;
  }

  return minutes > 0 ? `${minutes}m ${pad2(seconds)}s` : `${seconds}s`;
};

/** The same, for screen readers: "2 days, 14 hours, 5 minutes". */
export const formatCountdownSpoken = (ms: number): string => {
  const totalMinutes = Math.max(0, Math.ceil(ms / 60_000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  const unit = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
  const parts = [
    days > 0 ? unit(days, "day") : null,
    hours > 0 ? unit(hours, "hour") : null,
    minutes > 0 || (days === 0 && hours === 0) ? unit(minutes, "minute") : null,
  ];

  return parts.filter(Boolean).join(", ");
};

/** "Sunday at 9:00 am" */
export const formatPresentTime = (date: Date): string =>
  `${date.toLocaleDateString("en-US", { weekday: "long" })} at ${formatTime(date.toISOString())}`;

/** "Nov 29" */
export const formatMonthDay = (localDate: LocalDate): string =>
  fromLocalDate(localDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** "Sunday" */
export const formatWeekday = (localDate: LocalDate): string =>
  fromLocalDate(localDate).toLocaleDateString("en-US", { weekday: "long" });

/** "Dec 2 at 8:00 am" */
export const formatMonthDayTime = (date: Date): string =>
  `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${formatTime(date.toISOString())}`;

/** "Wed, Dec 2 at 8:00 am" */
export const formatDayDateTime = (date: Date): string =>
  `${formatShortDate(date)} at ${formatTime(date.toISOString())}`;
