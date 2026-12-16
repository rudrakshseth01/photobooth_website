import { apiRequest } from "@/services/apiClient";
import type {
  EnquirySubmissionReceipt,
  EventEnquiryPayload,
  HardwareEnquiryPayload,
  HardwareProduct,
  PublicAvailabilityMonth,
  SiteConfig,
} from "@/types/api";

export const publicApi = {
  getSiteConfig: () => apiRequest<SiteConfig>("/public/site-config"),

  listHardwareProducts: () =>
    apiRequest<HardwareProduct[]>("/public/hardware/products"),

  getHardwareProduct: (slug: string) =>
    apiRequest<HardwareProduct>(`/public/hardware/products/${encodeURIComponent(slug)}`),

  submitHardwareEnquiry: (payload: HardwareEnquiryPayload) =>
    apiRequest<EnquirySubmissionReceipt>("/public/enquiries/hardware", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  submitEventEnquiry: (payload: EventEnquiryPayload) =>
    apiRequest<EnquirySubmissionReceipt>("/public/enquiries/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getEventAvailability: (year: number, month: number) =>
    apiRequest<PublicAvailabilityMonth>(
      `/public/events/availability?year=${year}&month=${month}`
    ),
};
