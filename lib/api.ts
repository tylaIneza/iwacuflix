import axios from 'axios';
import { getToken, removeToken } from './auth';

// Empty = same origin. Works for both local dev (Next.js API routes on :3000)
// and VPS (nginx on same domain). No separate backend process needed.
const BASE = process.env.NEXT_PUBLIC_API_URL ?? '';

export const api = axios.create({ baseURL: BASE });

// Auto-attach token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401: clear stale token and send back to admin login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      const isAdminRoute = window.location.pathname.startsWith('/admin') &&
                           window.location.pathname !== '/admin';
      if (isAdminRoute) {
        removeToken();
        window.location.href = '/admin';
      }
    }
    return Promise.reject(err);
  }
);

// ── Public ──────────────────────────────────────────────────
export const fetchContent = (params?: Record<string, string>) =>
  api.get('/api/content', { params }).then((r) => r.data);

export const fetchContentById = (id: string) =>
  api.get(`/api/content/${id}`).then((r) => r.data);

export const recordView = (id: string) =>
  api.post(`/api/content/${id}/view`).catch(() => {});

export const recordVisit = (path: string) =>
  api.post('/api/visit', { path }).catch(() => {});

// ── Auth ─────────────────────────────────────────────────────
export const login = (email: string, password: string) =>
  api.post('/api/auth/login', { email, password }).then((r) => r.data);

export const verifyToken = (token: string) =>
  api.get('/api/auth/verify', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.data);

// ── Admin ─────────────────────────────────────────────────────
export const adminFetchStats = () =>
  api.get('/api/admin/stats').then((r) => r.data);

export const adminFetchContent = (params?: Record<string, string>) =>
  api.get('/api/admin/content', { params }).then((r) => r.data);

export const adminCreateContent = (data: object) =>
  api.post('/api/admin/content', data).then((r) => r.data);

export const adminUpdateContent = (id: string, data: object) =>
  api.put(`/api/admin/content/${id}`, data).then((r) => r.data);

export const adminTogglePublish = (id: string) =>
  api.put(`/api/admin/content/${id}/publish`).then((r) => r.data);

export const adminDeleteContent = (id: string) =>
  api.delete(`/api/admin/content/${id}`).then((r) => r.data);

export const adminUploadThumbnail = (file: File) => {
  const form = new FormData();
  form.append('thumbnail', file);
  return api.post('/api/admin/upload', form).then((r) => r.data);
};

// ── User management ──────────────────────────────────────────
export const adminFetchUsers = () =>
  api.get('/api/admin/users').then((r) => r.data);

export const adminCreateUser = (email: string, password: string) =>
  api.post('/api/admin/users', { email, password }).then((r) => r.data);

export const adminChangePassword = (id: number, password: string) =>
  api.patch(`/api/admin/users/${id}`, { password }).then((r) => r.data);

export const adminDeleteUser = (id: number) =>
  api.delete(`/api/admin/users/${id}`).then((r) => r.data);

// ── Categories ────────────────────────────────────────────
export const adminFetchCategories = () =>
  api.get('/api/admin/categories').then((r) => r.data);

export const adminCreateCategory = (name: string) =>
  api.post('/api/admin/categories', { name }).then((r) => r.data);

export const adminDeleteCategory = (id: number) =>
  api.delete(`/api/admin/categories/${id}`).then((r) => r.data);

// ── Admin Analytics ───────────────────────────────────────
export const adminFetchAnalytics = (params?: Record<string, string>) =>
  api.get('/api/admin/analytics', { params }).then((r) => r.data);

export const adminFetchVideoAnalytics = (id: string | number) =>
  api.get(`/api/admin/analytics/video/${id}`).then((r) => r.data);

export const adminFetchUserAnalytics = (id: string | number) =>
  api.get(`/api/admin/analytics/user/${id}`).then((r) => r.data);

export const adminExportAnalytics = (params?: Record<string, string>) => {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  window.open(`/api/admin/analytics/export${qs}`, '_blank');
};

// ── Contact ────────────────────────────────────────────────
export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  category: 'general' | 'copyright' | 'business';
  website?: string; // honeypot — must stay empty
}

export const submitContact = (data: ContactPayload) =>
  api.post('/api/contact', data).then((r) => r.data);

// ── Admin: Messages ──────────────────────────────────────────
export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  category: 'general' | 'copyright' | 'business';
  status: 'unread' | 'read';
  createdAt: string;
  updatedAt: string;
}

export const adminFetchMessages = (params?: Record<string, string>) =>
  api.get('/api/admin/messages', { params }).then((r) => r.data);

export const adminFetchMessageById = (id: string) =>
  api.get(`/api/admin/messages/${id}`).then((r) => r.data);

export const adminSetMessageStatus = (id: string, status: 'read' | 'unread') =>
  api.put(`/api/admin/messages/${id}/status`, { status }).then((r) => r.data);

export const adminDeleteMessage = (id: string) =>
  api.delete(`/api/admin/messages/${id}`).then((r) => r.data);

// ── Admin: editable homepage text ────────────────────────────
export interface SiteSettings {
  heroHeadline: string;
  heroIntro: string;
  africanMode: 'auto' | 'categories' | 'hidden';
  africanCategories: string[];
}
export interface SiteSettingsResponse {
  settings: SiteSettings;
  defaults: SiteSettings;
  limits: { heroHeadline: number; heroIntro: number; africanCategories: number };
}

export const adminFetchSettings = (): Promise<SiteSettingsResponse> =>
  api.get('/api/admin/settings').then((r) => r.data);

export const adminUpdateSettings = (data: SiteSettings): Promise<{ settings: SiteSettings }> =>
  api.put('/api/admin/settings', data).then((r) => r.data);

// ── Admin: Agasobanuye / Original (bulk) ─────────────────────
export type ContentVersion = 'agasobanuye' | 'original' | null;
export const adminSetVersion = (ids: string[], version: ContentVersion, translator?: string): Promise<{ updated: number }> =>
  api.put('/api/admin/content/version', { ids, version, translator }).then((r) => r.data);

// ── Admin: Classics (archive.org, public domain) ─────────────
export interface ClassicHit { identifier: string; title: string; year: number | null; downloads: number; thumb: string; added: boolean }
export interface ClassicDetails {
  identifier: string; title: string; year: number | null; description: string; licenseurl: string | null; publicDomain: boolean;
  runtime: string | null; thumbnail: string; thumbnailIsSmall: boolean; page: string;
  video: { url: string; format: string; sizeMB: number | null; width: number | null; height: number | null } | null;
}
export const adminClassicsSearch = (q: string, page: number, sort: 'popular' | 'oldest' | 'newest'):
  Promise<{ total: number; page: number; pageSize: number; items: ClassicHit[] }> =>
  api.get('/api/admin/classics/search', { params: { q, page, sort } }).then((r) => r.data);
export const adminClassicDetails = (id: string): Promise<ClassicDetails> =>
  api.get('/api/admin/classics/item', { params: { id } }).then((r) => r.data);
export const adminClassicImport = (identifier: string, category: string) =>
  api.post('/api/admin/classics/import', { identifier, category }).then((r) => r.data);
