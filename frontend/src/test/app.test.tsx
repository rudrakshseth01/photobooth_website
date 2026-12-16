import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventEnquiryForm } from "@/components/forms/EventEnquiryForm";
import { HardwareEnquiryForm } from "@/components/forms/HardwareEnquiryForm";
import { AdminGuard } from "@/features/admin/components/AdminGuard";
import { adminApi } from "@/services/adminApi";
import { publicApi } from "@/services/publicApi";

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("Enquiry Forms and Admin Route Protection", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("validates required fields and submits hardware enquiry with receipt", async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(publicApi, "submitHardwareEnquiry").mockResolvedValue({
      id: "11111111-1111-1111-1111-111111111111",
      reference_number: "HW-20261214-AB12",
      category: "hardware",
      status: "New",
      submitted_at: new Date().toISOString(),
      message: "Hardware quote enquiry received.",
    });

    renderWithQuery(<HardwareEnquiryForm products={[]} />);

    // Submit empty form -> validation errors
    await user.click(screen.getByRole("button", { name: /Request a Hardware Quote/i }));
    expect(await screen.findByText(/Full name must be at least 2 characters/i)).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    // Fill valid fields
    await user.type(screen.getByLabelText(/Full Name/i), "Aarav Mehta");
    await user.type(screen.getByLabelText(/Email Address/i), "aarav@studio.in");
    await user.type(screen.getByLabelText(/Phone \/ WhatsApp/i), "+91 98200 12345");
    await user.type(screen.getByLabelText(/Interested Booth Model/i), "FTF Noir Pro Tower");
    await user.type(screen.getByLabelText(/Delivery City/i), "Mumbai");
    await user.type(screen.getByLabelText(/State/i), "Maharashtra");

    await user.click(screen.getByRole("button", { name: /Request a Hardware Quote/i }));

    expect(await screen.findByText("HW-20261214-AB12")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("displays API error state when event enquiry fails", async () => {
    const user = userEvent.setup();
    // Rejects invalid phone & past event date before calling API
    const evSpy = vi.spyOn(publicApi, "submitEventEnquiry");
    renderWithQuery(<EventEnquiryForm selectedDate="2027-02-14" />);

    await user.type(screen.getByLabelText(/Full Name/i), "Diya Nair");
    await user.type(screen.getByLabelText(/Phone \/ WhatsApp/i), "abc123");
    await user.type(screen.getByLabelText(/Email Address/i), "diya@example.in");
    await user.type(screen.getByLabelText(/City/i), "Bengaluru");
    await user.type(screen.getByLabelText(/Venue \/ Location/i), "The Leela Palace");
    await user.click(screen.getByRole("button", { name: /Check Availability & Enquire/i }));
    expect(
      await screen.findByText(/Enter a valid 10–15 digit phone or WhatsApp number/i)
    ).toBeInTheDocument();
    expect(evSpy).not.toHaveBeenCalled();

    // Fix phone -> API error is rendered cleanly
    evSpy.mockRejectedValue(new Error("Rate limit exceeded"));
    const phoneInput = screen.getByLabelText(/Phone \/ WhatsApp/i);
    await user.clear(phoneInput);
    await user.type(phoneInput, "+91 98111 22334");

    await user.click(screen.getByRole("button", { name: /Check Availability & Enquire/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Rate limit exceeded");
  });

  it("redirects unauthenticated users away from protected admin routes", async () => {
    vi.spyOn(adminApi, "me").mockRejectedValue(new Error("Unauthorized"));

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={["/admin/dashboard"]}>
          <Routes>
            <Route
              path="/admin/dashboard"
              element={
                <AdminGuard title="Dashboard">
                  {() => <div>Secret Dashboard</div>}
                </AdminGuard>
              }
            />
            <Route path="/admin/login" element={<div>Admin Login Screen</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Admin Login Screen")).toBeInTheDocument();
    });
    expect(screen.queryByText("Secret Dashboard")).not.toBeInTheDocument();
  });
});
