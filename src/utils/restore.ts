import { isPaymentProvider } from "@/data/paymentProviders";
import type {
  BagItem,
  Order,
  OrderItem,
  OrderStatus,
  SavedPaymentMethod,
  ShippingAddress,
} from "@/types";

// These functions check data read from device storage. Anything with the
// wrong shape is dropped, so old or damaged data can't crash the app.

const ORDER_STATUSES: readonly OrderStatus[] = [
  "placed",
  "processing",
  "shipping",
  "delivered",
  "cancelled",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function restoreList<T>(
  storedValue: unknown,
  isValidItem: (item: unknown) => item is T,
): T[] {
  return Array.isArray(storedValue) ? storedValue.filter(isValidItem) : [];
}

function isBagItem(item: unknown): item is BagItem {
  return (
    isRecord(item) &&
    isString(item.productId) &&
    isString(item.color) &&
    isString(item.size) &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

export function restoreBagItems(storedValue: unknown): BagItem[] {
  return restoreList(storedValue, isBagItem);
}

export function restoreWishlistIds(storedValue: unknown): string[] {
  return restoreList(storedValue, isString);
}

function isShippingAddress(item: unknown): item is ShippingAddress {
  return (
    isRecord(item) &&
    isString(item.id) &&
    isString(item.fullName) &&
    isString(item.phoneNumber) &&
    isString(item.addressLine1) &&
    isString(item.addressLine2) &&
    isString(item.city) &&
    isString(item.province) &&
    isString(item.barangay) &&
    isString(item.postalCode)
  );
}

export function restoreAddressData(storedValue: unknown): {
  addresses: ShippingAddress[];
  selectedAddressId: string | null;
} {
  if (!isRecord(storedValue)) {
    return { addresses: [], selectedAddressId: null };
  }

  const addresses = restoreList(storedValue.addresses, isShippingAddress);
  const selectedAddressId = isString(storedValue.selectedAddressId)
    ? storedValue.selectedAddressId
    : null;

  return { addresses, selectedAddressId };
}

function isOrderItem(item: unknown): item is OrderItem {
  return (
    isRecord(item) &&
    isString(item.productId) &&
    isString(item.productName) &&
    typeof item.image === "number" &&
    isString(item.color) &&
    isString(item.size) &&
    typeof item.quantity === "number" &&
    typeof item.unitPrice === "number"
  );
}

function isOrder(item: unknown): item is Order {
  return (
    isRecord(item) &&
    isString(item.id) &&
    isString(item.date) &&
    ORDER_STATUSES.includes(item.status as OrderStatus) &&
    isString(item.paymentMethod) &&
    typeof item.total === "number" &&
    Array.isArray(item.items) &&
    item.items.every(isOrderItem)
  );
}

export function restoreOrders(storedValue: unknown): Order[] {
  return restoreList(storedValue, isOrder);
}

function isSavedPaymentMethod(item: unknown): item is SavedPaymentMethod {
  return (
    isRecord(item) &&
    isString(item.id) &&
    isPaymentProvider(item.provider) &&
    (item.category === "ewallet" || item.category === "card") &&
    isString(item.accountName) &&
    isString(item.maskedIdentifier)
  );
}

export function restoreSavedPaymentMethods(
  storedValue: unknown,
): SavedPaymentMethod[] {
  return restoreList(storedValue, isSavedPaymentMethod);
}
