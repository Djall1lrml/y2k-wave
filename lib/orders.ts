export const ORDER_STATUSES = [
  "pending", "confirmed", "shipped", "delivered", "cancelled", "returned",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const DELIVERY_STATUSES = [
  "preparing", "ready", "dispatched", "in_transit", "delivered", "failed", "returned",
] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export const DELIVERY_LABELS: Record<DeliveryStatus, string> = {
  preparing: "Preparing",
  ready: "Ready for dispatch",
  dispatched: "Dispatched",
  in_transit: "In transit",
  delivered: "Delivered",
  failed: "Delivery failed",
  returned: "Returned",
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isDeliveryStatus(value: string): value is DeliveryStatus {
  return (DELIVERY_STATUSES as readonly string[]).includes(value);
}
