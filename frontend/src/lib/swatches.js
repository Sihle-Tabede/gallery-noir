/** Best-effort swatch colours for merch colour names; unknown names fall back to a neutral tone. */
const SWATCHES = {
  sky: '#9cc3e4', 'sky blue': '#8fbde3', ochre: '#c9922e', bone: '#e7dfcc', olive: '#6f7442',
  white: '#f4f2ec', black: '#1c1c1c', charcoal: '#3a3a3a', ivory: '#f2ecd9', natural: '#e5dac2',
  'natural canvas': '#e2d6bb', sage: '#9aa98a', red: '#b3362f', navy: '#26324f', grey: '#8d8d8d', gray: '#8d8d8d',
};

// Two-colour garments are drawn as two solid halves (no gradients).
const TWO_TONE = { 'white and black': ['#f4f2ec', '#1c1c1c'] };

/** CSS custom properties for a swatch: --swatch (left half) and --swatch-2 (right half). */
export const swatchStyle = (name) => {
  const key = String(name).toLowerCase();
  const [first, second] = TWO_TONE[key] || [SWATCHES[key] || 'var(--surface)'];
  return { '--swatch': first, '--swatch-2': second || first };
};
