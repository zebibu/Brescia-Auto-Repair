export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatVehicleLabel(type: string, model: string, year: number) {
  return `${year} ${type} ${model}`;
}
