import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AboutPage } from "@/pages/AboutPage";
import { ContactPage } from "@/pages/ContactPage";
import { EventsAvailabilityPage } from "@/pages/EventsAvailabilityPage";
import { EventsPage } from "@/pages/EventsPage";
import { HardwareDetailPage } from "@/pages/HardwareDetailPage";
import { HardwarePage } from "@/pages/HardwarePage";
import { HomePage } from "@/pages/HomePage";
import { PrivacyPolicyPage } from "@/pages/PrivacyPolicyPage";
import { SoftwareApplyPage } from "@/pages/SoftwareApplyPage";
import { SoftwarePage } from "@/pages/SoftwarePage";
import { TermsPage } from "@/pages/TermsPage";
import { AdminCalendarPage } from "@/pages/admin/AdminCalendarPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminEnquiriesPage } from "@/pages/admin/AdminEnquiriesPage";
import { AdminLoginPage } from "@/pages/admin/AdminLoginPage";
import { AdminProductsPage } from "@/pages/admin/AdminProductsPage";
import { AdminSettingsPage } from "@/pages/admin/AdminSettingsPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/hardware" element={<HardwarePage />} />
          <Route path="/hardware/:slug" element={<HardwareDetailPage />} />
          <Route path="/software" element={<SoftwarePage />} />
          <Route path="/software/apply" element={<SoftwareApplyPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/availability" element={<EventsAvailabilityPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-and-conditions" element={<TermsPage />} />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
          <Route
            path="/admin/enquiries/hardware"
            element={<AdminEnquiriesPage category="hardware" />}
          />
          <Route
            path="/admin/enquiries/events"
            element={<AdminEnquiriesPage category="event" />}
          />
          <Route
            path="/admin/events-calendar"
            element={<AdminCalendarPage title="Events Calendar" />}
          />
          <Route
            path="/admin/availability"
            element={<AdminCalendarPage title="Availability Management" />}
          />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
export default App;
