import { appConfig } from "@/lib/config";
import { apiRequest } from "@/services/apiClient";
import type {
  AdminCalendar,
  AdminUser,
  DashboardStats,
  EnquiryDetail,
  EnquiryNote,
  EventBooking,
  EventDateBlock,
  EventDateHold,
  HardwareProduct,
  PaginatedEnquiries,
} from "@/types/api";

export interface HardwareProductInput {
  name: string;
  slug: string;
  tagline?: string | null;
  description: string;
  specifications: Record<string, string>;
  configurations: Array<{ name: string; summary: string }>;
  accessories: string[];
  camera_options: string[];
  printer_options: string[];
  display_options: string[];
  software_compatibility?: string | null;
  warranty_info?: string | null;
  customization_info?: string | null;
  is_published: boolean;
  display_order: number;
  images: Array<{
    image_url: string;
    alt_text: string;
    is_primary: boolean;
    display_order: number;
  }>;
}

export const adminApi = {
  login: (email: string, password: string) =>
    apiRequest<{ user: AdminUser; csrf_token: string }>("/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiRequest<{ message: string }>("/admin/auth/logout", {
      method: "POST",
    }),

  me: () => apiRequest<AdminUser>("/admin/auth/me"),

  getDashboard: () => apiRequest<DashboardStats>("/admin/dashboard"),

  listEnquiries: (params: {
    category?: "hardware" | "event";
    status?: string;
    search?: string;
    flagged_only?: boolean;
    page?: number;
    page_size?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set("category", params.category);
    if (params.status) qs.set("status", params.status);
    if (params.search) qs.set("search", params.search);
    if (params.flagged_only) qs.set("flagged_only", "true");
    if (params.page) qs.set("page", String(params.page));
    if (params.page_size) qs.set("page_size", String(params.page_size));
    return apiRequest<PaginatedEnquiries>(`/admin/enquiries?${qs.toString()}`);
  },

  getEnquiryExportUrl: (category?: "hardware" | "event") => {
    const qs = category ? `?category=${category}` : "";
    return `${appConfig.apiBaseUrl}/api/v1/admin/enquiries/export${qs}`;
  },

  getEnquiryDetail: (id: string) => apiRequest<EnquiryDetail>(`/admin/enquiries/${id}`),

  updateEnquiry: (
    id: string,
    payload: { status?: string; follow_up_date?: string | null }
  ) =>
    apiRequest<EnquiryDetail>(`/admin/enquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  addEnquiryNote: (id: string, content: string) =>
    apiRequest<EnquiryNote>(`/admin/enquiries/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  getCalendar: (year: number, month: number) =>
    apiRequest<AdminCalendar>(`/admin/events/calendar?year=${year}&month=${month}`),

  createBlock: (payload: {
    start_date: string;
    end_date: string;
    block_type: string;
    internal_reason: string;
  }) =>
    apiRequest<EventDateBlock>("/admin/events/blocks", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteBlock: (id: string) =>
    apiRequest<void>(`/admin/events/blocks/${id}`, { method: "DELETE" }),

  createHold: (payload: {
    event_date: string;
    enquiry_id?: string | null;
    expires_at: string;
    internal_notes?: string;
  }) =>
    apiRequest<EventDateHold>("/admin/events/holds", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  releaseHold: (id: string) =>
    apiRequest<EventDateHold>(`/admin/events/holds/${id}/release`, {
      method: "POST",
    }),

  confirmHold: (
    id: string,
    payload: {
      advance_verified: boolean;
      written_confirmation_issued: boolean;
      customer_name?: string;
      customer_email?: string;
      customer_phone?: string;
      event_type?: string;
      city?: string;
      venue?: string;
      internal_notes?: string;
    }
  ) =>
    apiRequest<EventBooking>(`/admin/events/holds/${id}/confirm`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  cancelBooking: (id: string) =>
    apiRequest<EventBooking>(`/admin/events/bookings/${id}/cancel`, {
      method: "POST",
    }),

  listHardwareProducts: () =>
    apiRequest<HardwareProduct[]>("/admin/hardware/products"),

  createHardwareProduct: (payload: HardwareProductInput) =>
    apiRequest<HardwareProduct>("/admin/hardware/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateHardwareProduct: (id: string, payload: Partial<HardwareProductInput>) =>
    apiRequest<HardwareProduct>(`/admin/hardware/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteHardwareProduct: (id: string) =>
    apiRequest<void>(`/admin/hardware/products/${id}`, { method: "DELETE" }),

  getSettings: () => apiRequest<Record<string, Record<string, unknown>>>("/admin/settings"),

  updateSetting: (key: string, value: Record<string, unknown>) =>
    apiRequest<{ key: string; value: Record<string, unknown> }>(`/admin/settings/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    }),
};
