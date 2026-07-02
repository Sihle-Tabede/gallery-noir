// src/api/services.js
import api from './client';

// ============================================
// AUTHENTICATION SERVICES
// ============================================

/**
 * Register a new user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @param {string} fullName - User's full name
 * @param {string} phone - User's phone number (optional)
 * @returns {Promise<Object>} User object
 */
export const registerUser = async (email, password, fullName, phone) => {
  const response = await api.post('/auth/register', {
    email,
    password,
    full_name: fullName,
    phone, // Optional – backend can ignore if not supported yet
  });
  // Store token in localStorage
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data.user;
};

/**
 * Login an existing user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} User object
 */
export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data.user;
};

/**
 * Get the currently logged-in user's profile
 * @returns {Promise<Object>} User object
 */
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Logout the current user (removes token from localStorage)
 */
export const logoutUser = () => {
  localStorage.removeItem('token');
};

// ============================================
// ARTWORK SERVICES
// ============================================

/**
 * Get all artworks
 * @returns {Promise<Array>} Array of artwork objects
 */
export const getArtworks = async () => {
  const response = await api.get('/artworks');
  return response.data;
};

/**
 * Get a single artwork by ID
 * @param {number|string} id - Artwork ID
 * @returns {Promise<Object>} Artwork object
 */
export const getArtworkById = async (id) => {
  const response = await api.get(`/artworks/${id}`);
  return response.data;
};

/**
 * Get featured artworks (random selection)
 * @param {number} limit - Number of artworks to return (default: 4)
 * @returns {Promise<Array>} Array of featured artwork objects
 */
export const getFeaturedArtworks = async (limit = 4) => {
  const response = await api.get(`/artworks/featured?limit=${limit}`);
  return response.data;
};

// ============================================
// PRODUCT SERVICES
// ============================================

/**
 * Get all products (optionally filtered by category)
 * @param {string} category - Product category (optional)
 * @returns {Promise<Array>} Array of product objects
 */
export const getProducts = async (category) => {
  const url = category ? `/products?category=${category}` : '/products';
  const response = await api.get(url);
  return response.data;
};

/**
 * Get a single product by ID
 * @param {number|string} id - Product ID
 * @returns {Promise<Object>} Product object
 */
export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

// ============================================
// BLOG SERVICES
// ============================================

/**
 * Get all blog posts
 * @returns {Promise<Array>} Array of blog post objects
 */
export const getBlogPosts = async () => {
  const response = await api.get('/blog');
  return response.data;
};

/**
 * Get a single blog post by ID
 * @param {number|string} id - Blog post ID
 * @returns {Promise<Object>} Blog post object
 */
export const getBlogPostById = async (id) => {
  const response = await api.get(`/blog/${id}`);
  return response.data;
};

// ============================================
// INQUIRY SERVICES
// ============================================

/**
 * Submit a new inquiry
 * @param {string} email - User's email
 * @param {string} subject - Inquiry subject
 * @param {string} message - Inquiry message
 * @returns {Promise<Object>} Response message and ID
 */
export const submitInquiry = async (email, subject, message) => {
  const response = await api.post('/inquiries', { email, subject, message });
  return response.data;
};

// ============================================
// CONTACT SERVICES
// ============================================

/**
 * Submit a contact form message
 * @param {string} name - Sender's name
 * @param {string} email - Sender's email
 * @param {string} message - Message content
 * @returns {Promise<Object>} Response message and ID
 */
export const submitContact = async (name, email, message) => {
  const response = await api.post('/contacts', { name, email, message });
  return response.data;
};

// ============================================
// ORDER SERVICES (Protected – requires auth)
// ============================================

/**
 * Create a new order
 * @param {Array} items - Array of order items [{ product_id, artwork_id, quantity }]
 * @param {string} shippingAddress - Shipping address
 * @returns {Promise<Object>} Created order object
 */
export const createOrder = async (items, shippingAddress) => {
  const response = await api.post('/orders', {
    items,
    shipping_address: shippingAddress,
  });
  return response.data;
};

/**
 * Get all orders for the current user
 * @returns {Promise<Array>} Array of order objects
 */
export const getMyOrders = async () => {
  const response = await api.get('/orders/me');
  return response.data;
};

/**
 * Get a single order by ID (user can only access their own orders)
 * @param {number|string} id - Order ID
 * @returns {Promise<Object>} Order object with items
 */
export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

// ============================================
// ADMIN SERVICES (Optional – for future use)
// ============================================

/**
 * Delete an artwork (admin only)
 * @param {number|string} id - Artwork ID
 * @returns {Promise<Object>} Deletion response
 */
export const deleteArtwork = async (id) => {
  const response = await api.delete(`/artworks/${id}`);
  return response.data;
};

/**
 * Delete a product (admin only)
 * @param {number|string} id - Product ID
 * @returns {Promise<Object>} Deletion response
 */
export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

/**
 * Update order status (admin only)
 * @param {number|string} id - Order ID
 * @param {string} status - New status (pending, paid, shipped, delivered, cancelled)
 * @returns {Promise<Object>} Updated order object
 */
export const updateOrderStatus = async (id, status) => {
  const response = await api.patch(`/orders/${id}/status`, { status });
  return response.data;
};

export default {
  // Auth
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  // Artworks
  getArtworks,
  getArtworkById,
  getFeaturedArtworks,
  // Products
  getProducts,
  getProductById,
  // Blog
  getBlogPosts,
  getBlogPostById,
  // Inquiries
  submitInquiry,
  // Contacts
  submitContact,
  // Orders
  createOrder,
  getMyOrders,
  getOrderById,
  // Admin
  deleteArtwork,
  deleteProduct,
  updateOrderStatus,
};