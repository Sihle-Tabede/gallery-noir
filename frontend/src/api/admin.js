import api, { toMediaUrl } from './client';

/* Raw records for the studio admin: unlike services.js, nothing is formatted or replaced
   by the bundled catalogue, so what the studio edits is exactly what is stored. */

const withImage = (item) => ({ ...item, image: toMediaUrl(item.image_url) });

const catalogue = (path, listParams) => ({
  list: async () => (await api.get(path, { params: listParams })).data.map(withImage),
  create: async (fields) => (await api.post(path, fields)).data,
  update: async (id, fields) => (await api.patch(`${path}/${id}`, fields)).data,
  remove: (id) => api.delete(`${path}/${id}`),
});

export const adminArtworks = catalogue('/artworks', { include: 'private' });
export const adminProducts = catalogue('/products');
export const adminJournal = catalogue('/blog', { include: 'drafts' });

export const uploadImage = async (blob) =>
  (await api.post('/media', blob, { headers: { 'Content-Type': blob.type } })).data.image_url;

/* Contact messages and collector inquiries are shown as one inbox. */

const INBOX = { contact: '/contacts', inquiry: '/inquiries' };

export const getInbox = async () => {
  const lists = await Promise.all(
    Object.entries(INBOX).map(async ([kind, path]) =>
      (await api.get(path)).data.map((message) => ({ ...message, kind, key: `${kind}-${message.id}` }))),
  );
  return lists.flat().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

export const setMessageStatus = ({ kind, id }, status) => api.patch(`${INBOX[kind]}/${id}/status`, { status });

export const deleteMessage = ({ kind, id }) => api.delete(`${INBOX[kind]}/${id}`);

/* Order requests placed through the shop. */

export const getOrders = async () => (await api.get('/orders/all')).data;

export const getOrderDetail = async (id) => (await api.get(`/orders/${id}`)).data;

export const setOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });
