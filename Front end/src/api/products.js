import { request } from './client.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
export const getImageUrl = (imageUrl) => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http')) return imageUrl;
  const base = API_BASE.replace(/\/api\/?$/, '');
  return `${base}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
};

export const productsApi = {
  list: () => request('/admin/products'),

  create: (data) =>
    request('/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        name: data.name,
        calories: data.calories ?? 0,
        protein: data.protein ?? 0,
        fat: data.fat ?? 0,
        carbs: data.carbs ?? 0,
        price: data.price ?? 0,
        imageUrl: data.imageUrl || undefined,
      }),
    }),

  update: (id, data) =>
    request(`/admin/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: data.name,
        calories: data.calories,
        protein: data.protein,
        fat: data.fat,
        carbs: data.carbs,
        price: data.price,
        imageUrl: data.imageUrl,
      }),
    }),

  uploadImage: async (id, file) => {
    const formData = new FormData();
    formData.append('image', file);
    const url = `${API_BASE}/admin/products/${id}/image`;
    const token = localStorage.getItem('token');
    const res = await fetch(url, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Ошибка загрузки');
    return data;
  },

  delete: (id) =>
    request(`/admin/products/${id}`, {
      method: 'DELETE',
    }),
};
