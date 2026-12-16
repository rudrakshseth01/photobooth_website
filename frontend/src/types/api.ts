export interface SiteConfig {
  brand_name: string;
  brand_tagline: string;
  contact_email: string;
  contact_phone: string;
  business_location: string;
  timezone: string;
}

export interface HardwareImage {
  id: string;
  image_url: string;
  alt_text: string;
  is_primary: boolean;
  display_order: number;
}

export interface HardwareConfiguration {
  name: string;
  summary: string;
}

export interface HardwareProduct {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  specifications: Record<string, string>;
  configurations: HardwareConfiguration[];
  accessories: string[];
  camera_options: string[];
  printer_options: string[];
  display_options: string[];
  software_compatibility: string | null;
  warranty_info: string | null;
  customization_info: string | null;
  is_published: boolean;
  display_order: number;
  images: HardwareImage[];
  created_at: string;
  updated_at: string;
}

export interface HardwareEnquiryPayload {
  full_name: string;
  email: string;
  phone: string;
  product_id?: string | null;
  product_name: string;
  quantity: number;
  delivery_city: string;
  delivery_state: string;
  business_name?: string;
  preferred_configuration?: string;
  camera_requirements?: string;
  printer_requirements?: string;
  display_requirements?: string;
  customization_notes?: string;
  purchase_timeline?: string;
  additional_notes?: string;
  source_page?: string;
  website?: string;
}

export interface EventEnquiryPayload {
  full_name: string;
  email: string;
  phone: string;
  event_type: string;
  event_date: string;
  city: string;
  venue: string;
  guest_count: number;
  event_time?: string;
  duration_hours?: number;
  booth_preference?: string;
  print_requirements?: string;
  digital_sharing?: string;
  additional_notes?: string;
  source_page?: string;
  website?: string;
}

export interface EnquirySubmissionReceipt {
  id: string;
  reference_number: string;
  category: "hardware" | "event";
  status: string;
  submitted_at: string;
  message: string;
}

export interface PublicAvailabilityDay {
  date: string;
  status: "available" | "unavailable";
}

export interface PublicAvailabilityMonth {
  year: number;
  month: number;
  timezone: string;
  days: PublicAvailabilityDay[];
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  last_login_at: string | null;
}

export interface DashboardStats {
  total_enquiries: number;
  new_enquiries: number;
  pending_follow_ups: number;
  hardware_leads: number;
  event_enquiries: number;
  confirmed_bookings: number;
  upcoming_events: number;
  flagged_event_enquiries: number;
}

export interface EnquiryNote {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export interface EnquiryActivity {
  id: string;
  actor_name: string;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface EnquirySummary {
  id: string;
  reference_number: string;
  category: "hardware" | "event";
  full_name: string;
  email: string;
  phone: string;
  status: string;
  follow_up_date: string | null;
  availability_flagged: boolean;
  created_at: string;
  updated_at: string;
  hardware_detail: {
    product_id: string | null;
    product_name_snapshot: string;
    quantity: number;
    delivery_city: string;
    delivery_state: string;
    business_name: string | null;
    preferred_configuration: string | null;
    camera_requirements: string | null;
    printer_requirements: string | null;
    display_requirements: string | null;
    customization_notes: string | null;
    purchase_timeline: string | null;
    additional_notes: string | null;
  } | null;
  event_detail: {
    event_type: string;
    event_date: string;
    city: string;
    venue: string;
    guest_count: number;
    event_time: string | null;
    duration_hours: number | null;
    booth_preference: string | null;
    print_requirements: string | null;
    digital_sharing: string | null;
    additional_notes: string | null;
  } | null;
}

export interface EnquiryDetail extends EnquirySummary {
  source_page: string | null;
  notes: EnquiryNote[];
  activity_logs: EnquiryActivity[];
}

export interface PaginatedEnquiries {
  items: EnquirySummary[];
  meta: {
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  };
}

export interface EventDateBlock {
  id: string;
  start_date: string;
  end_date: string;
  block_type: string;
  internal_reason: string;
  created_at: string;
}

export interface EventDateHold {
  id: string;
  enquiry_id: string | null;
  event_date: string;
  status: string;
  expires_at: string;
  internal_notes: string | null;
  created_at: string;
}

export interface EventBooking {
  id: string;
  enquiry_id: string | null;
  hold_id: string | null;
  event_date: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  event_type: string;
  city: string;
  venue: string;
  advance_verified: boolean;
  written_confirmation_issued: boolean;
  status: string;
  internal_notes: string | null;
  confirmed_at: string;
}

export interface AdminCalendar {
  year: number;
  month: number;
  blocks: EventDateBlock[];
  holds: EventDateHold[];
  bookings: EventBooking[];
}
