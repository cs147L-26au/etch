// Times for "Send later" and "Reschedule": quick picks and the chip label.
import { formatTime } from "@/ui/format";

const at = (day: Date, hour: number, minute = 0) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute, 0, 0);
const addDays = (day: Date, days: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + days);
const addMonths = (day: Date, months: number) => new Date(day.getFullYear(), day.getMonth() + months, day.getDate());

/** The quick picks above the wheel. */
export const quickPicks = (now: Date): { label: string; date: Date }[] => [
  { label: "Tomorrow, 9 am", date: at(addDays(now, 1), 9) },
  { label: "Next week", date: at(addDays(now, 7), 9) },
  { label: "In 6 months", date: at(addMonths(now, 6), 9) },
];

/** Where the wheel starts: tomorrow at 9:00 am. */
export const defaultScheduleTime = (now: Date): Date => at(addDays(now, 1), 9);

/** Rounds up to the next 5 minutes, the wheel's step. */
export const roundToStep = (date: Date): Date => {
  const step = 5 * 60 * 1000;

  return new Date(Math.ceil(date.getTime() / step) * step);
};

/** "Today at 6:00 pm", "Tomorrow at 9:00 am", "Mon, Dec 7 at 9:00 am", "Dec 7, 2027 at 9:00 am". */
export const scheduleLabel = (date: Date, now: Date): string => {
  const time = formatTime(date.toISOString());
  const today = at(now, 0);
  const days = Math.round((at(date, 0).getTime() - today.getTime()) / 86_400_000);

  if (days === 0) {
    return `Today at ${time}`;
  }

  if (days === 1) {
    return `Tomorrow at ${time}`;
  }

  const sameYear = date.getFullYear() === now.getFullYear();
  const day = date.toLocaleDateString("en-US", sameYear
    ? { weekday: "short", month: "short", day: "numeric" }
    : { month: "short", day: "numeric", year: "numeric" });

  return `${day} at ${time}`;
};
