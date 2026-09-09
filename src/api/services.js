import api, { isApiConfigured, toMediaHtml, toMediaUrl } from './client';
import { artworks as catalogueArtworks, products as catalogueProducts } from '../lib/data';
import { blogPosts as journalPosts } from '../lib/blog-data';

const TOKEN_KEY = 'gallery-noir:token';

const formatPrice = (value) => {
  if (value === null || value === undefined || value === '') return 'Price on request';
  if (typeof value === 'string' && /^R\s?/.test(value)) {
    return value.replace(/^R\s?/, 'R ');
  }

  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat('en-ZA', {
        style: 'currency',
        currency: 'ZAR',
        minimumFractionDigits: 2,
      }).format(amount)
    : String(value);
};

const normalizeArtwork = (artwork, index = 0) => {
  const status = artwork.status || (artwork.is_available === false ? 'sold' : 'available');
  const image = toMediaUrl(
    artwork.image || artwork.image_url || '/media/artworks/portraits/fragmented-gaze.webp',
  );
  const slug = artwork.slug || String(artwork.id ?? `artwork-${index + 1}`);

  return {
    ...artwork,
    id: artwork.id ?? slug,
    slug,
    image,
    image_url: image,
    category: artwork.category || 'painting',
    medium: artwork.medium || artwork.category || 'Original artwork',
    status,
    is_available: status === 'available',
    price: formatPrice(artwork.price),
    year: artwork.year || new Date().getFullYear().toString(),
  };
};

const normalizeProduct = (product, index = 0) => {
  const image = toMediaUrl(
    product.image || product.image_url || '/media/merch/products/portrait-tee-colour-range.webp',
  );
  const slug = product.slug || String(product.id ?? `product-${index + 1}`);
  const type = product.type || product.category || 'Studio edition';

  return {
    ...product,
    id: product.id ?? slug,
    slug,
    image,
    image_url: image,
    type,
    category: type,
    price: formatPrice(product.price),
    colors: Array.isArray(product.colors) ? product.colors : [],
    sizes: Array.isArray(product.sizes) ? product.sizes : [],
    stock: product.stock ?? 1,
  };
};

const normalizeBlogPost = (post, index = 0) => {
  const slug = post.slug || String(post.id ?? `journal-${index + 1}`);
  const readTimeMinutes = Number(post.read_time_minutes);

  return {
    ...post,
    id: post.id ?? slug,
    slug,
    image: toMediaUrl(
      post.image || post.image_url || '/media/artworks/portraits/fragmented-gaze.webp',
    ),
    image_url: toMediaUrl(post.image_url || post.image || ''),
    date: post.date || post.published_at || post.created_at || new Date().toISOString(),
    readTime: post.readTime
      || `${Number.isFinite(readTimeMinutes) && readTimeMinutes > 0 ? readTimeMinutes : 3} min read`,
    category: post.category || 'Studio update',
    excerpt: post.excerpt || '',
    content: toMediaHtml(post.content || ''),
  };
};

const localArtworks = catalogueArtworks.map(normalizeArtwork);
const localProducts = catalogueProducts.map(normalizeProduct);
const localBlogPosts = journalPosts.map(normalizeBlogPost);

const withCatalogueFallback = async (request, fallback, normalize) => {
  if (!isApiConfigured) return fallback;

  try {
    const response = await request();
    const payload = Array.isArray(response.data) ? response.data : response.data?.items;
    if (!Array.isArray(payload) || payload.length === 0) return fallback;
    return payload.map(normalize);
  } catch {
    return fallback;
  }
};

export const registerUser = async (email, password, fullName, phone) => {
  const response = await api.post('/auth/register', {
    email,
    password,
    full_name: fullName,
    phone,
  });
  if (response.data.token) sessionStorage.setItem(TOKEN_KEY, response.data.token);
  return response.data.user || response.data;
};

export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.token) sessionStorage.setItem(TOKEN_KEY, response.data.token);
  return response.data.user || response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data.user || response.data;
};

export const acceptSession = (data) => {
  if (data.token) sessionStorage.setItem(TOKEN_KEY, data.token);
  return data.user;
};
export const verifyCode = async (challenge_id, code, new_password) => {
  const { data } = await api.post('/auth/verify', { challenge_id, code, new_password });
  return acceptSession(data);
};
export const forgotPassword = async (email) => (await api.post('/auth/forgot-password', { email })).data;
export const changeEmail = async (email, current_password) => (await api.post('/auth/change-email', { email, current_password })).data;
export const updateProfile = async (fields) => (await api.patch('/auth/me', fields)).data;
export const changePassword = async (current_password, new_password) => acceptSession((await api.post('/auth/change-password', { current_password, new_password })).data);
export const logoutUser = async () => {
  try { await api.post('/auth/logout'); } catch (error) { if (error.response?.status !== 401) throw error; }
  sessionStorage.removeItem(TOKEN_KEY);
};

export const getArtworks = () =>
  withCatalogueFallback(() => api.get('/artworks'), localArtworks, normalizeArtwork);

export const getArtworkById = async (id) => {
  if (!isApiConfigured) {
    return localArtworks.find((artwork) => String(artwork.id) === String(id) || artwork.slug === id) || null;
  }

  try {
    const response = await api.get(`/artworks/${id}`);
    return normalizeArtwork(response.data);
  } catch {
    return localArtworks.find((artwork) => String(artwork.id) === String(id) || artwork.slug === id) || null;
  }
};

export const getFeaturedArtworks = async (limit = 4) => {
  const artworks = await withCatalogueFallback(
    () => api.get(`/artworks/featured?limit=${limit}`),
    localArtworks,
    normalizeArtwork,
  );
  return artworks.slice(0, limit);
};

export const getProducts = async (category) => {
  const products = await withCatalogueFallback(
    () => api.get(category ? `/products?category=${encodeURIComponent(category)}` : '/products'),
    localProducts,
    normalizeProduct,
  );
  return category ? products.filter((product) => product.category === category) : products;
};

export const getProductById = async (id) => {
  if (!isApiConfigured) {
    return localProducts.find((product) => String(product.id) === String(id) || product.slug === id) || null;
  }

  try {
    const response = await api.get(`/products/${id}`);
    return normalizeProduct(response.data);
  } catch {
    return localProducts.find((product) => String(product.id) === String(id) || product.slug === id) || null;
  }
};

export const getBlogPosts = () =>
  withCatalogueFallback(() => api.get('/blog'), localBlogPosts, normalizeBlogPost);

export const getBlogPostById = async (id) => {
  const localPost = localBlogPosts.find(
    (post) => String(post.id) === String(id) || post.slug === id,
  ) || null;

  if (!isApiConfigured) return localPost;

  try {
    const response = await api.get(`/blog/${id}`);
    return normalizeBlogPost(response.data);
  } catch {
    return localPost;
  }
};

export const submitInquiry = async ({ name, email, subject, message }) => {
  if (!isApiConfigured) {
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:studio@gallerynoir.art?subject=${encodeURIComponent(subject)}&body=${body}`;
    return { delivery: 'email-client' };
  }

  const response = await api.post('/inquiries', { name, email, subject, message });
  return response.data;
};

export const submitContact = async ({ name, email, topic, message }) => {
  if (!isApiConfigured) {
    const subject = topic ? `Gallery Noir: ${topic}` : 'Gallery Noir studio inquiry';
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:studio@gallerynoir.art?subject=${encodeURIComponent(subject)}&body=${body}`;
    return { delivery: 'email-client' };
  }

  const response = await api.post('/contacts', { name, email, topic, message });
  return response.data;
};

export const createOrder = async (items, shippingAddress) => {
  const response = await api.post('/orders', { items, shipping_address: shippingAddress });
  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get('/orders/me');
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const deleteArtwork = async (id) => {
  const response = await api.delete(`/artworks/${id}`);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.patch(`/orders/${id}/status`, { status });
  return response.data;
};
