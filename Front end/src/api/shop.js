import { request } from './client.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const getImageUrl = (imageUrl) => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http')) return imageUrl;
  const base = API_BASE.replace(/\/api\/?$/, '');
  return `${base}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
};

export const shopApi = {
  getProducts: () => request('/products'),

  getCart: () => request('/cart'),

  addToCart: (productId, quantity = 1) =>
    request('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    }),

  updateCartItem: (itemId, quantity) =>
    request(`/cart/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    }),

  removeFromCart: (itemId) =>
    request(`/cart/${itemId}`, {
      method: 'DELETE',
    }),

  checkout: (cardNumber, address) =>
    request('/cart/checkout', {
      method: 'POST',
      body: JSON.stringify({ cardNumber, address }),
    }),
};
