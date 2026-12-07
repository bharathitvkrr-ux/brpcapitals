const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function formatRupees(amount: number): string {
  return `₹${rupeeFormatter.format(amount)}`;
}
