export type ServiceCategory = 'SPRAY_PAINTING' | 'BODY_WORKS' | 'MECHANICAL' | 'DIAGNOSTICS' | 'DETAILING';
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  SPRAY_PAINTING: 'Spray Painting',
  BODY_WORKS: 'Body Works',
  MECHANICAL: 'Mechanical Repairs',
  DIAGNOSTICS: 'Computer Diagnostics',
  DETAILING: 'Car Detailing',
};
export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Pending', CONFIRMED: 'Confirmed', IN_PROGRESS: 'In progress', COMPLETED: 'Completed', CANCELLED: 'Cancelled',
};

export interface Service {
  id: string; name: string; slug: string; description: string; category: ServiceCategory;
  imageUrl: string | null; startingPrice: number | null; features: string[]; benefits: string[];
  isActive: boolean; sortOrder: number;
}
export interface GalleryItem {
  id: string; title: string; description: string | null; category: ServiceCategory; imageUrl: string; isStockImage: boolean;
}
export interface Appointment {
  id: string; customerName: string; phone: string; email: string | null; vehicleMake: string; vehicleModel: string;
  registrationNumber: string | null; serviceId: string | null; serviceName: string; preferredDate: string;
  preferredTime: string; description: string; notes: string | null; status: AppointmentStatus; createdAt: string;
}
export interface Enquiry {
  id: string; name: string; email: string; phone: string | null; subject: string; message: string; isRead: boolean; createdAt: string;
}
export interface BusinessSettings {
  businessName: string; tagline: string; description: string; phone: string; email: string; whatsapp: string;
  location: string; mapEmbedUrl: string | null; openingHours: Record<string, string>; socialLinks: Record<string, string>;
  aiEnabled: boolean; aiWelcomeMessage: string;
}
export interface AiSettings {
  aiEnabled: boolean; aiWelcomeMessage: string; aiBusinessInfo: string;
  status: { openaiConfigured: boolean; model: string; mode: 'disabled' | 'openai' | 'fallback' };
}
export interface Paginated<T> { items: T[]; total: number; page: number; pageSize: number; totalPages: number }
export interface DashboardData {
  stats: { totalAppointments: number; pending: number; confirmed: number; inProgress: number; completed: number; totalEnquiries: number; unreadEnquiries: number; activeServices: number };
  recentAppointments: Appointment[];
  recentEnquiries: Enquiry[];
}
export interface ChatTurn { role: 'user' | 'assistant'; content: string }
export interface ChatAction { label: string; to: string }
export interface ChatResponse { reply: string; actions: ChatAction[]; mode: 'ai' | 'fallback' }
