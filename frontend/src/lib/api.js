import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export function withAdmin(token) {
  return { headers: { "X-Admin-Key": token } };
}

export const fastenersApi = {
  listProducts: (params = {}) => api.get(`/products`, { params }).then((r) => r.data),
  getProduct: (id) => api.get(`/products/${id}`).then((r) => r.data),
  categories: () => api.get(`/products/categories`).then((r) => r.data),
  submitQuote: (payload) => api.post(`/quotes`, payload).then((r) => r.data),

  adminLogin: (admin_key) => api.post(`/admin/login`, { admin_key }).then((r) => r.data),
  adminStats: (token) => api.get(`/admin/stats`, withAdmin(token)).then((r) => r.data),
  adminCreateProduct: (token, p) => api.post(`/admin/products`, p, withAdmin(token)).then((r) => r.data),
  adminUpdateProduct: (token, id, p) => api.put(`/admin/products/${id}`, p, withAdmin(token)).then((r) => r.data),
  adminDeleteProduct: (token, id) => api.delete(`/admin/products/${id}`, withAdmin(token)).then((r) => r.data),
  adminListQuotes: (token) => api.get(`/admin/quotes`, withAdmin(token)).then((r) => r.data),
  adminUpdateQuote: (token, id, status) => api.put(`/admin/quotes/${id}`, { status }, withAdmin(token)).then((r) => r.data),
  adminDeleteQuote: (token, id) => api.delete(`/admin/quotes/${id}`, withAdmin(token)).then((r) => r.data),
};
