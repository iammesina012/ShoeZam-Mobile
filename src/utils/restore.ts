// This function checks data read from device storage. Anything with the
// wrong shape is dropped, so old or damaged data can't crash the app.

function isString(value: unknown): value is string {
  return typeof value === "string";
}

export function restoreSelectedAddressId(storedValue: unknown): string | null {
  return isString(storedValue) ? storedValue : null;
}
