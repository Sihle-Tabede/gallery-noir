export const padIndex = (value) => String(value).padStart(2, '0');

/** Rand amounts as "R 4,200.00". Text prices from the bundled catalogue are kept as they are. */
export const formatPrice = (value) => {
  if (value === null || value === undefined || value === '') return 'Price on request';
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `R ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : String(value);
};

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });

export const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

export const pluralize = (count, singular, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
