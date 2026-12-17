export const padIndex = (value) => String(value).padStart(2, '0');

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });

export const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

export const pluralize = (count, singular, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
