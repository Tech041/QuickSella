export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "card", label: "Card" },
];

export function getPaymentMethodLabel(method) {
  return PAYMENT_METHODS.find((payment) => payment.value === method)?.label ??
    "Unknown";
}
