import { clsx } from 'clsx';

export function cn(...inputs) {
  return clsx(inputs);
}

export const artworks = [
  {
    slug: 'ash-and-embers',
    title: 'Ash and Embers',
    medium: 'Oil on linen',
    category: 'painting',
    year: '2026',
    dimensions: '48 x 60 in',
    price: '$4,800',
    status: 'available',
    image: '/art/Main_Art1.jpeg',
    description:
      'A layered field of burnt orange, smoke gray and scraped-back charcoal marks built from a long series of revisions.',
  },
  {
    slug: 'night-still-life',
    title: 'Night Still Life',
    medium: 'Oil and pastel on panel',
    category: 'painting',
    year: '2025',
    dimensions: '30 x 40 in',
    price: '$3,200',
    status: 'sold',
    image: '/art/Art_4.jpeg',
    description:
      'A compact still life that pushes bright pigment against a dense, velvety ground.',
  },
  {
    slug: 'blue-interval',
    title: 'Blue Interval',
    medium: 'Ink and gouache on paper',
    category: 'drawing',
    year: '2025',
    dimensions: '18 x 24 in',
    price: '$1,400',
    status: 'available',
    image: '/art/drawing-1.png',
    description:
      'A spare drawing with thin repeated gestures and a cool wash of indigo across the center.',
  },
  {
    slug: 'afterimage',
    title: 'Afterimage',
    medium: 'Acrylic on canvas',
    category: 'painting',
    year: '2024',
    dimensions: '36 x 48 in',
    price: '$3,900',
    status: 'available',
    image: '/art/Art_8.jpeg',
    description:
      'Interlocking planes of muted color that leave a bright residual trace after the eye moves away.',
  },
  {
    slug: 'small-breath',
    title: 'Small Breath',
    medium: 'Charcoal on paper',
    category: 'drawing',
    year: '2024',
    dimensions: '12 x 16 in',
    price: '$950',
    status: 'sold',
    image: '/art/drawing-2.png',
    description:
      'A restrained drawing that balances pressure, friction and open space.',
  },
];

export const products = [
  {
    slug: 'studio-tee',
    name: 'Studio Tee',
    type: 'Apparel',
    price: '$48',
    image: '/merch/tshirt.png',
    description:
      'Heavyweight cotton tee with a print pulled from an original studio painting.',
    colors: ['Bone', 'Ink'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    slug: 'canvas-tote',
    name: 'Canvas Tote',
    type: 'Accessories',
    price: '$32',
    image: '/merch/Merch_1.jpeg',
    description:
      'Oversized tote with a soft hand and a durable print built for daily use.',
    colors: ['Natural', 'Charcoal'],
    sizes: ['One size'],
  },
  {
    slug: 'print-cap',
    name: 'Print Cap',
    type: 'Accessories',
    price: '$36',
    image: '/merch/hat.png',
    description:
      'Low-profile cap with a tonal embroidered mark from the studio archive.',
    colors: ['Washed black', 'Sand'],
    sizes: ['One size'],
  },
];