// Formats a number as Philippine pesos, for example "₱1,234.50".
export function formatCurrency(amount: number) {
  return amount.toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });
}
