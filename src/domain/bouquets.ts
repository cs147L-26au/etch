// Bouquet and delivery states, derived from timestamps (docs/data-model.md).
// Pure functions: no React, no storage.
import type { Bouquet, Delivery } from "./types";

export type DeliveryStatus = "scheduled" | "sent" | "canceled";
export type BouquetStatus = "draft" | "scheduled" | "sent";

/** A bouquet holds at most this many flowers (the database checks it too). */
export const maxBouquetFlowers = 7;

/**
 * A delivery is sent once it has a send time, or once its scheduled time passes
 * (nothing sends scheduled bouquets yet, so the app treats that moment as sent).
 */
export const deliveryStatus = (delivery: Delivery, now: Date): DeliveryStatus => {
  if (delivery.canceledAt !== null) {
    return "canceled";
  }

  if (delivery.sentAt !== null) {
    return "sent";
  }

  return delivery.scheduledFor !== null && new Date(delivery.scheduledFor) > now ? "scheduled" : "sent";
};

/** The delivery that decides the bouquet's state: its newest one that is not canceled. */
export const activeDelivery = (bouquet: Bouquet): Delivery | null =>
  bouquet.deliveries.find((delivery) => delivery.canceledAt === null) ?? null;

export const bouquetStatus = (bouquet: Bouquet, now: Date): BouquetStatus => {
  const delivery = activeDelivery(bouquet);

  return delivery === null ? "draft" : (deliveryStatus(delivery, now) as BouquetStatus);
};

/**
 * A bouquet the user sent to themselves that has arrived (its time passed), opened
 * or not. The Received tab lists it as "From me".
 */
export const isArrivedGiftToSelf = (bouquet: Bouquet, now: Date): boolean => {
  const delivery = activeDelivery(bouquet);

  return delivery !== null && delivery.channel === "self" && deliveryStatus(delivery, now) === "sent";
};

/**
 * A bouquet the user sent to themselves that has arrived (its time passed) and that
 * they have not opened yet. Home shows it as "A gift to yourself".
 */
export const isWaitingGiftToSelf = (bouquet: Bouquet, now: Date): boolean => {
  const delivery = activeDelivery(bouquet);

  return (
    delivery !== null &&
    delivery.channel === "self" &&
    delivery.openedAt === null &&
    deliveryStatus(delivery, now) === "sent"
  );
};

/** When the active delivery arrives (scheduled) or arrived (sent). */
export const deliveryTime = (delivery: Delivery): Date | null => {
  const at = delivery.sentAt ?? delivery.scheduledFor;

  return at === null ? null : new Date(at);
};

/** Newest first by when they were (or will be) delivered; drafts by creation. */
export const sortBouquets = (bouquets: Bouquet[]): Bouquet[] =>
  [...bouquets].sort((a, b) => {
    const at = (bouquet: Bouquet) => {
      const delivery = activeDelivery(bouquet);
      const time = delivery ? deliveryTime(delivery) : null;

      return (time ?? new Date(bouquet.createdAt)).getTime();
    };

    return at(b) - at(a);
  });
