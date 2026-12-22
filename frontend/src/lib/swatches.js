/** Best-effort swatch colour for a merch colour name; unknown names fall back to a neutral tone. */
const SWATCHES = {
  sky: '#9cc3e4', 'sky blue': '#8fbde3', ochre: '#c9922e', bone: '#e7dfcc', olive: '#6f7442',
  white: '#f4f2ec', black: '#1c1c1c', charcoal: '#3a3a3a', ivory: '#f2ecd9', natural: '#e5dac2',
  'natural canvas': '#e2d6bb', sage: '#9aa98a', 'white and black': 'linear-gradient(135deg, #f4f2ec 50%, #1c1c1c 50%)', red: '#b3362f', navy: '#26324f', grey: '#8d8d8d', gray: '#8d8d8d',
};

export const swatchColour = (name) => SWATCHES[String(name).toLowerCase()] || 'var(--surface)';
