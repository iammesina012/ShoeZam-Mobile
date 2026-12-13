import { isPaymentProvider } from "@/data/paymentProviders";
import type { BagItem, SavedPaymentMethod } from "@/types";

// These functions check data read from device storage. Anything with the
// wrong shape is dropped, so old or damaged data can't crash the app.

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

export function restoreSelectedAddressId(storedValue: unknown): string | null {
  return isString(storedValue) ? storedValue : null;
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
