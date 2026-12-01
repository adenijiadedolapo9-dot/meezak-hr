export function formatCurrency(amount) {
  const preferences = JSON.parse(
    localStorage.getItem("meezak-preferences"),
  ) || { currency: "NGN" };

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: preferences.currency || "NGN",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}
