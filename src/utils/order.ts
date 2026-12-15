// "Dec. 13, 2026" style date used on the order card and the order details screen.
export function formatOrderDate(date: string) {
  return new Date(date)
    .toLocaleDateString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    .replace(" ", ". ");
}
