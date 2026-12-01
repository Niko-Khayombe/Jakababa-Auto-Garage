import type {
  AiSettings, Appointment, AppointmentStatus, BusinessSettings, ChatResponse, ChatTurn, DashboardData, Enquiry,
  GalleryItem, Paginated, Service, ServiceCategory,
} from '../types';

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:4000';
const TOKEN_KEY = 'jakababa_admin_token';

// sessionStorage: cleared when the tab closes, and not shared across tabs. Trade-off documented in README.
export const tokenStore = {
  get: () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t: string) => { try { sessionStorage.setItem(TOKEN_KEY, t); } catch { /* storage unavailable */ } },
  clear: () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ } },
};

export class ApiError extends Error {
  constructor(public status: number, message: string, public details: string[] = []) { super(message); }
}

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => { onUnauthorized = fn; };

async function request<T>(method: string, path: string, body?: unknown, auth = false): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }
  let data: any = null;
  try { data = await res.json(); } catch { /* empty or non-JSON body */ }
  if (!res.ok) {
    if (res.status === 401 && auth) onUnauthorized?.();
    const msg = data?.message;
    const details = Array.isArray(msg) ? msg : [];
    const text = res.status === 429
      ? 'Too many requests. Please wait a minute and try again.'
      : Array.isArray(msg) ? msg[0] : msg || `Request failed (${res.status})`;
    throw new ApiError(res.status, text, details);
  }
  return data as T;
}

const qs = (params: Record<string, string | number | boolean | undefined>) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== '') p.set(k, String(v)); });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  // auth
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: { id: string; name: string; email: string; role: string } }>('POST', '/auth/login', { email, password }),
  me: () => request<{ id: string; name: string; email: string; role: string }>('GET', '/auth/me', undefined, true),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('POST', '/auth/change-password', { currentPassword, newPassword }, true),
  requestPasswordOtp: (email: string) =>
    request<{ message: string }>('POST', '/auth/request-password-otp', { email }),
  resetPassword: (email: string, otp: string, newPassword: string) =>
    request<{ message: string }>('POST', '/auth/reset-password', { email, otp, newPassword }),


  // public
  services: (category?: ServiceCategory) => request<Service[]>('GET', `/services${qs({ category })}`),
  gallery: (category?: ServiceCategory) => request<GalleryItem[]>('GET', `/gallery${qs({ category })}`),
  settings: () => request<BusinessSettings>('GET', '/settings'),
  createAppointment: (body: Record<string, unknown>) => request<{ id: string; status: string; message: string }>('POST', '/appointments', body),
  createEnquiry: (body: Record<string, unknown>) => request<{ id: string; message: string }>('POST', '/enquiries', body),
  chatConfig: () => request<{ enabled: boolean; welcomeMessage: string }>('GET', '/chat/config'),
  chat: (messages: ChatTurn[]) => request<ChatResponse>('POST', '/chat/message', { messages }),

  // admin
  dashboard: () => request<DashboardData>('GET', '/admin/dashboard', undefined, true),
  appointments: (q: Record<string, string | number | undefined>) => request<Paginated<Appointment>>('GET', `/admin/appointments${qs(q)}`, undefined, true),
  setAppointmentStatus: (id: string, status: AppointmentStatus) => request<Appointment>('PATCH', `/admin/appointments/${id}/status`, { status }, true),
  deleteAppointment: (id: string) => request<{ deleted: boolean }>('DELETE', `/admin/appointments/${id}`, undefined, true),
  enquiries: (q: Record<string, string | number | boolean | undefined>) => request<Paginated<Enquiry>>('GET', `/admin/enquiries${qs(q)}`, undefined, true),
  markEnquiryRead: (id: string) => request<Enquiry>('PATCH', `/admin/enquiries/${id}/read`, undefined, true),
  deleteEnquiry: (id: string) => request<{ deleted: boolean }>('DELETE', `/admin/enquiries/${id}`, undefined, true),
  adminServices: () => request<Service[]>('GET', '/admin/services', undefined, true),
  createService: (b: Record<string, unknown>) => request<Service>('POST', '/admin/services', b, true),
  updateService: (id: string, b: Record<string, unknown>) => request<Service>('PATCH', `/admin/services/${id}`, b, true),
  deleteService: (id: string) => request<{ deleted: boolean }>('DELETE', `/admin/services/${id}`, undefined, true),
  createGallery: (b: Record<string, unknown>) => request<GalleryItem>('POST', '/admin/gallery', b, true),
  updateGallery: (id: string, b: Record<string, unknown>) => request<GalleryItem>('PATCH', `/admin/gallery/${id}`, b, true),
  deleteGallery: (id: string) => request<{ deleted: boolean }>('DELETE', `/admin/gallery/${id}`, undefined, true),
  updateSettings: (b: Record<string, unknown>) => request<BusinessSettings>('PATCH', '/admin/settings', b, true),
  aiSettings: () => request<AiSettings>('GET', '/admin/ai-settings', undefined, true),
  updateAiSettings: (b: Record<string, unknown>) => request<AiSettings>('PATCH', '/admin/ai-settings', b, true),
};
