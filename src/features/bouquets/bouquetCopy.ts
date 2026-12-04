// UI copy for bouquets, shared by the list rows and the detail screen.
import { activeDelivery, bouquetStatus, deliveryTime, type BouquetStatus } from "@/domain/bouquets";
import { daysBetween, toLocalDate } from "@/domain/dates";
import type { Bouquet } from "@/domain/types";
import { formatDaysAhead, formatMonthDayTime } from "@/ui/format";

/** "Scheduled, in 19 days", "Draft", "Sent". */
export const statusLabel = (bouquet: Bouquet, now: Date): string => {
  const status: BouquetStatus = bouquetStatus(bouquet, now);
  const delivery = activeDelivery(bouquet);
  const at = delivery ? deliveryTime(delivery) : null;

  if (status === "scheduled" && at) {
    return `Scheduled, ${formatDaysAhead(daysBetween(toLocalDate(now), toLocalDate(at)))}`;
  }

  return { draft: "Draft", scheduled: "Scheduled", sent: "Sent" }[status];
};

/** "To Maya, Dec 2 at 8:00 am" or "No one picked yet" (a draft). */
export const createdSubtitle = (bouquet: Bouquet): string => {
  const delivery = activeDelivery(bouquet);
  const at = delivery ? deliveryTime(delivery) : null;

  if (!delivery) {
    return "No one picked yet";
  }

  const to = `To ${delivery.recipientLabel ?? "someone"}`;

  return at ? `${to}, ${formatMonthDayTime(at)}` : to;
};

/** "Arrived Dec 3": a gift to yourself, in Received. */
export const giftToSelfSubtitle = (bouquet: Bouquet): string => {
  const delivery = activeDelivery(bouquet);
  const at = delivery ? deliveryTime(delivery) : null;

  return at ? `Arrived ${at.toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "Arrived";
};

/** "From Leo, Nov 12". */
export const receivedSubtitle = (bouquet: Bouquet): string => {
  const delivery = bouquet.deliveries[0];
  const at = delivery ? deliveryTime(delivery) : null;
  const from = `From ${delivery?.senderName ?? "a friend"}`;

  return at ? `${from}, ${at.toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : from;
};
