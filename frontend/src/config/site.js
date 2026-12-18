// Single source of truth for studio details used across pages, SEO and fallbacks.
export const site = {
  name: 'Gallery Noir',
  artist: 'Mncedisi Simelane',
  // Set VITE_SITE_URL when the site moves to its own domain; see docs/domain.md.
  url: (import.meta.env.VITE_SITE_URL || 'https://gallery-noir.onrender.com').replace(/\/+$/, ''),
  shareImage: '/og-image.jpg',
  email: 'sihletabede@gmail.com',
  instagram: {
    handle: '@mncaerh_simelane',
    url: 'https://instagram.com/mncaerh_simelane',
  },
  location: 'Pongola, KwaZulu-Natal',
  locationShort: 'Pongola · ZA',
  responseTime: 'Within 2–3 business days',
  description:
    'Original paintings, drawings and studio editions by South African artist Mncedisi Simelane.',
};

export const primaryNav = [
  { to: '/gallery', label: 'Gallery' },
  { to: '/marketplace', label: 'Available works' },
  { to: '/shop', label: 'Editions' },
  { to: '/about', label: 'Artist' },
  { to: '/blog', label: 'Journal' },
  { to: '/contact', label: 'Contact' },
];

export const STATUS_LABELS = {
  available: 'Available',
  sold: 'Collected',
};
