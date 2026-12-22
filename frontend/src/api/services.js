import api, { isApiConfigured, session, toMediaHtml, toMediaUrl } from './client';
import { artworks as catalogueArtworks, products as catalogueProducts } from '../data/catalogue';
import { journalPosts } from '../data/journal';
import { site } from '../config/site';
import { formatPrice, parseAmount } from '../lib/format';

const FALLBACK_ARTWORK_IMAGE = '/media/artworks/portraits/fragmented-gaze.webp';
const FALLBACK_PRODUCT_IMAGE = '/media/merch/products/portrait-tee-colour-range.webp';

/* ---------------------------------------------------------------- Normalizers */

const slugFor = (item, index, prefix) => item.slug || String(item.id ?? `${prefix}-${index + 1}`);

const normalizeArtwork = (artwork, index = 0) => {
  const status = artwork.status || (artwork.is_available === false ? 'sold' : 'available');
  const slug = slugFor(artwork, index, 'artwork');
  return {
    ...artwork,
    id: artwork.id ?? slug,
    slug,
    image: toMediaUrl(artwork.image || artwork.image_url || FALLBACK_ARTWORK_IMAGE),
    category: artwork.category || 'painting',
    medium: artwork.medium || 'Original artwork',
    dimensions: artwork.dimensions || 'Dimensions on request',
    status,
    is_available: status === 'available',
    // Numeric price for the cart; null when the work is by private inquiry only.
    amount: status === 'available' ? parseAmount(artwork.price) : null,
    price: status === 'sold' && artwork.price === null ? 'Private collection' : formatPrice(artwork.price),
    year: artwork.year ? String(artwork.year) : '',
    description: artwork.description || '',
  };
};

const normalizeProduct = (product, index = 0) => {
  const slug = slugFor(product, index, 'product');
  const type = product.type || product.category || 'Studio edition';
  return {
    ...product,
    id: product.id ?? slug,
    slug,
    image: toMediaUrl(product.image || product.image_url || FALLBACK_PRODUCT_IMAGE),
    type,
    category: type,
    amount: parseAmount(product.price),
    price: formatPrice(product.price),
    description: product.description || '',
    colors: Array.isArray(product.colors) ? product.colors : [],
    sizes: Array.isArray(product.sizes) ? product.sizes : [],
    stock: product.stock ?? 1,
  };
};

const normalizeJournalPost = (post, index = 0) => {
  const slug = slugFor(post, index, 'journal');
  const minutes = Number(post.read_time_minutes);
  return {
    ...post,
    id: post.id ?? slug,
    slug,
    image: toMediaUrl(post.image || post.image_url || FALLBACK_ARTWORK_IMAGE),
    date: post.date || post.published_at || post.created_at || new Date().toISOString(),
    readTime: post.readTime || `${Number.isFinite(minutes) && minutes > 0 ? minutes : 3} min read`,
    category: post.category || 'Studio update',
    excerpt: post.excerpt || '',
    content: toMediaHtml(post.content || ''),
  };
};

const byNewest = (a, b) => new Date(b.date) - new Date(a.date);

const localArtworks = catalogueArtworks.map(normalizeArtwork);

/** The bundled catalogue, normalized, for instant first paint before the API answers. */
export const getLocalArtworks = () => localArtworks;
const localProducts = catalogueProducts.map(normalizeProduct);
const localJournal = journalPosts.map(normalizeJournalPost).sort(byNewest);

/* ------------------------------------------------------------------ Catalogue */

// The database is the source of truth, so an answer from the API is final: something the studio
// deleted or hid must not reappear. The bundled content keeps public pages complete while the API
// is down or still waking up (a free server can take a minute), which is why the wait is short.
const PATIENCE = { timeout: 6000 };

const listWithFallback = async (path, fallback, normalize) => {
  if (!isApiConfigured) return fallback;
  try {
    const { data } = await api.get(path, PATIENCE);
    return Array.isArray(data) ? data.map(normalize) : fallback;
  } catch {
    return fallback;
  }
};

const findLocal = (items, id) =>
  items.find((item) => String(item.id) === String(id) || item.slug === id) || null;

const getOneWithFallback = async (path, fallbackItems, id, normalize) => {
  const local = findLocal(fallbackItems, id);
  if (!isApiConfigured) return local;
  try {
    // Without a bundled copy to show, wait for the server however long it takes.
    const { data } = await api.get(`${path}/${encodeURIComponent(id)}`, local ? PATIENCE : undefined);
    return normalize(data);
  } catch (error) {
    return error.response?.status === 404 ? null : local;
  }
};

export const getArtworks = () => listWithFallback('/artworks', localArtworks, normalizeArtwork);

export const getFeaturedArtworks = async (limit = 8) =>
  (await listWithFallback(`/artworks/featured?limit=${limit}`, localArtworks, normalizeArtwork)).slice(0, limit);

export const getProducts = () => listWithFallback('/products', localProducts, normalizeProduct);

export const getProductById = (id) => getOneWithFallback('/products', localProducts, id, normalizeProduct);

export const getJournalPosts = async () =>
  (await listWithFallback('/blog', localJournal, normalizeJournalPost)).sort(byNewest);

export const getJournalPost = (id) => getOneWithFallback('/blog', localJournal, id, normalizeJournalPost);

/* ---------------------------------------------------------------- Messages */

// Without an API, messages open a pre-filled draft in the visitor's email app instead.
const openEmailDraft = ({ name, email, subject, message }) => {
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${body}`;
  return { delivery: 'email-client' };
};

export const submitInquiry = async ({ name, email, subject, message }, botCheck) => {
  if (!isApiConfigured) return openEmailDraft({ name, email, subject, message });
  return (await api.post('/inquiries', { name, email, subject, message, ...botCheck })).data;
};

export const submitContact = async ({ name, email, topic, message }, botCheck) => {
  if (!isApiConfigured) {
    const subject = topic ? `Gallery Noir: ${topic}` : 'Gallery Noir studio inquiry';
    return openEmailDraft({ name, email, subject, message });
  }
  return (await api.post('/contacts', { name, email, topic, message, ...botCheck })).data;
};

/* --------------------------------------------------------------------- Auth */

const acceptSession = (data) => {
  session.set(data.token);
  return data.user || data;
};

export const registerUser = async (email, password, fullName, phone) =>
  acceptSession((await api.post('/auth/register', { email, password, full_name: fullName, phone })).data);

export const loginUser = async (email, password) =>
  acceptSession((await api.post('/auth/login', { email, password })).data);

export const getCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data.user || data;
};

export const verifyCode = async (challengeId, code, newPassword) =>
  acceptSession((await api.post('/auth/verify', { challenge_id: challengeId, code, new_password: newPassword })).data);

export const forgotPassword = async (email) => (await api.post('/auth/forgot-password', { email })).data;

export const changeEmail = async (email, currentPassword) =>
  (await api.post('/auth/change-email', { email, current_password: currentPassword })).data;

export const updateProfile = async (fields) => (await api.patch('/auth/me', fields)).data;

export const changePassword = async (currentPassword, newPassword) =>
  acceptSession((await api.post('/auth/change-password', { current_password: currentPassword, new_password: newPassword })).data);

export const logoutUser = async () => {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    if (error.response?.status !== 401) throw error;
  }
  session.clear();
};

/* ------------------------------------------------------------------- Orders */

/** True when a cart line points at a record the studio server can order (a numeric database id). */
export const isOrderable = (line) => isApiConfigured && /^\d+$/.test(String(line.id));

/** Places a pending order request; the studio confirms it and sends payment details. */
export const createOrder = async ({ lines, shippingAddress, notes }) =>
  (await api.post('/orders', {
    items: lines.map((line) => (line.kind === 'artwork'
      ? { artwork_id: Number(line.id), quantity: 1 }
      : { product_id: Number(line.id), quantity: line.quantity, size: line.size || undefined, color: line.color || undefined })),
    shipping_address: shippingAddress,
    notes: notes || undefined,
  })).data;

export const getMyOrders = async () => (isApiConfigured ? (await api.get('/orders/me')).data : []);

export const getOrder = async (id) => (await api.get(`/orders/${id}`)).data;
