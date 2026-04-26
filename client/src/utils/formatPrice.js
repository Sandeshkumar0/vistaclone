export function formatPrice(value) {
  const numeric = Number(value);

  if (Number.isNaN(numeric)) {
    return value ?? '\u20B90';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
}
