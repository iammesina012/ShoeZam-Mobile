// Route params can be a single value or a list. Returns the first value.
export function firstParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}
