import { htmlToText, textToHtml } from '../../lib/journalText';

// One description per editable record: it drives the form and what is saved.
const splitList = (value) => value.split(',').map((entry) => entry.trim()).filter(Boolean);
const joinList = (value) => value.join(', ');
const optionalAmount = (value) => (value === '' ? null : Number(value));
const same = (values) => values.map((value) => ({ value, label: value }));

const description = { name: 'description', label: 'Description', type: 'textarea', maxLength: 5000, wide: true };
const position = {
  name: 'display_order', label: 'Position', type: 'number', min: 0, max: 100000, required: true,
  initial: 0, toApi: Number, hint: 'Lower numbers are shown first.',
};
const featured = { name: 'featured', label: 'Feature this first on the site', type: 'checkbox', initial: false };

export const artworkFields = [
  { name: 'title', label: 'Title', required: true, maxLength: 180, wide: true },
  {
    name: 'status', label: 'Status', type: 'select', initial: 'available',
    options: [
      { value: 'available', label: 'Available' },
      { value: 'sold', label: 'Sold' },
      { value: 'private', label: 'Hidden from the site' },
    ],
  },
  { name: 'price', label: 'Price in rand', type: 'number', min: 0, step: '0.01', toApi: optionalAmount, hint: 'Leave empty for “Price on request”.' },
  {
    name: 'category', label: 'Category', type: 'select', initial: 'painting',
    options: [
      { value: 'painting', label: 'Painting' },
      { value: 'drawing', label: 'Drawing' },
      { value: 'mixed-media', label: 'Mixed media' },
      { value: 'photography', label: 'Photography' },
      { value: 'sculpture', label: 'Sculpture' },
      { value: 'other', label: 'Other' },
    ],
  },
  { name: 'year', label: 'Year', type: 'number', min: 1900, max: new Date().getFullYear() + 1, required: true, initial: new Date().getFullYear(), toApi: Number },
  { name: 'medium', label: 'Medium', maxLength: 180, placeholder: 'Ink and charcoal on paper' },
  { name: 'dimensions', label: 'Dimensions', maxLength: 180, placeholder: '60 × 80 cm' },
  description,
  position,
  featured,
];

export const productFields = [
  { name: 'name', label: 'Name', required: true, maxLength: 180, wide: true },
  { name: 'category', label: 'Category', type: 'select', initial: 'Apparel', options: same(['Apparel', 'Accessories', 'Prints', 'Homeware', 'Studio edition', 'Other']) },
  { name: 'price', label: 'Price in rand', type: 'number', min: 0, step: '0.01', required: true, toApi: Number },
  { name: 'stock', label: 'Stock', type: 'number', min: 0, max: 100000, required: true, initial: 1, toApi: Number, hint: '0 shows “Currently unavailable”.' },
  position,
  { name: 'colors', label: 'Colours', toForm: joinList, toApi: splitList, hint: 'Separate with commas.' },
  { name: 'sizes', label: 'Sizes', toForm: joinList, toApi: splitList, hint: 'Separate with commas.' },
  description,
  featured,
];

export const journalFields = [
  { name: 'title', label: 'Title', required: true, maxLength: 220, wide: true },
  {
    name: 'status', label: 'Status', type: 'select', initial: 'draft',
    options: [
      { value: 'draft', label: 'Draft (only you can see it)' },
      { value: 'published', label: 'Published' },
    ],
  },
  { name: 'category', label: 'Category', maxLength: 100, initial: 'Studio update', placeholder: 'Studio update' },
  { name: 'excerpt', label: 'Introduction', type: 'textarea', rows: 3, maxLength: 600, wide: true, hint: 'One or two sentences, shown in the list and above the entry.' },
  { name: 'content', label: 'Text', type: 'journal', required: true, maxLength: 40000, wide: true, toForm: htmlToText, toApi: textToHtml },
];

export const toForm = (fields, record) => Object.fromEntries(fields.map((field) => {
  if (!record) return [field.name, field.initial ?? ''];
  const value = record[field.name] ?? '';
  return [field.name, field.toForm && value ? field.toForm(value) : value];
}));

export const toApi = (fields, form) =>
  Object.fromEntries(fields.map((field) => [field.name, field.toApi ? field.toApi(form[field.name]) : form[field.name]]));
