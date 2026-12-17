import { expect, test, type Page } from "@playwright/test";

const MOCK_PRODUCT = {
  id: "00000000-0000-0000-0000-000000000001",
  name: "FTF Signature Oval Booth",
  slug: "ftf-signature-oval-booth",
  tagline: "Sculpted gold-bezel vertical touchscreen photo booth.",
  description: "Flagship commercial photo booth enclosure built for events across India.",
  specifications: { display: "21.5-inch Portrait Touch", power: "230V AC / 50Hz" },
  configurations: [
    { name: "Standard", summary: "Touchscreen + Camera Bay + DNP Printer Shelf" },
  ],
  accessories: ["Custom Backdrop Frame"],
  camera_options: ["DSLR / Mirrorless via webcam-bridge"],
  printer_options: ["DNP / Citizen via host OS print dialog"],
  display_options: ["21.5-inch Portrait Touch"],
  software_compatibility: "Compatible with Frame The Fit Software",
  warranty_info: "Details provided with formal quote.",
  customization_info: "Custom vinyl wrap available.",
  is_published: true,
  display_order: 1,
  images: [],
  created_at: "2026-12-16T00:00:00Z",
  updated_at: "2026-12-16T00:00:00Z",
};

async function mockParentApi(page: Page) {
  await page.route("**/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const method = route.request().method();

    if (path.endsWith("/public/hardware/products") && method === "GET") {
      return route.fulfill({ json: [MOCK_PRODUCT] });
    }
    if (path.endsWith(`/public/hardware/products/${MOCK_PRODUCT.slug}`) && method === "GET") {
      return route.fulfill({ json: MOCK_PRODUCT });
    }
    if (path.endsWith("/public/events/availability") && method === "GET") {
      const today = new Date();
      const d1 = new Date(today.getFullYear(), today.getMonth(), 20).toISOString().slice(0, 10);
      const d2 = new Date(today.getFullYear(), today.getMonth(), 21).toISOString().slice(0, 10);
      return route.fulfill({
        json: {
          timezone: "Asia/Kolkata",
          days: [
            { date: d1, status: "available" },
            { date: d2, status: "unavailable" },
          ],
        },
      });
    }
    if (path.endsWith("/public/enquiries/hardware") && method === "POST") {
      return route.fulfill({
        status: 201,
        json: {
          id: "11111111-1111-1111-1111-111111111111",
          reference_number: "HW-E2E-001",
          category: "hardware",
          status: "New",
          submitted_at: new Date().toISOString(),
          message: "Hardware quote enquiry received.",
        },
      });
    }
    if (path.endsWith("/public/enquiries/events") && method === "POST") {
      return route.fulfill({
        status: 201,
        json: {
          id: "22222222-2222-2222-2222-222222222222",
          reference_number: "EV-E2E-001",
          category: "event",
          status: "New",
          submitted_at: new Date().toISOString(),
          message: "Event enquiry received.",
          availability_flagged: false,
        },
      });
    }
    if (path.endsWith("/admin/auth/me")) {
      return route.fulfill({ status: 401, json: { detail: "Not authenticated" } });
    }

    return route.fulfill({ status: 404, json: { detail: `Unmocked route: ${method} ${path}` } });
  });
}

test.describe("Frame The Fit Parent Website E2E", () => {
  test.beforeEach(async ({ page }) => {
    page.on("pageerror", (err) => {
      throw new Error(`Uncaught pageerror on ${page.url()}: ${err.message}`);
    });
    await mockParentApi(page);
  });

  test("homepage loads and has zero horizontal overflow on desktop and mobile", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Create Experiences Worth Remembering/i })).toBeVisible();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(desktopOverflow).toBe(false);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow).toBe(false);

    const menuToggle = page.getByRole("button", { name: /Open navigation menu/i });
    await expect(menuToggle).toBeVisible();
    await menuToggle.click();
    await expect(page.getByRole("link", { name: "Hardware", exact: true }).last()).toBeVisible();
  });

  test("hardware catalogue, product detail, and mocked quote enquiry submission", async ({ page }) => {
    await page.goto("/hardware");
    await expect(page.getByText("FTF Signature Oval Booth").first()).toBeVisible();

    await page.goto(`/hardware/${MOCK_PRODUCT.slug}`);
    await expect(
      page.getByRole("heading", { name: "FTF Signature Oval Booth", exact: true }),
    ).toBeVisible();

    await page.getByLabel(/Full Name/i).fill("Aarav Mehta");
    await page.getByLabel(/Email Address/i).fill("aarav@example.com");
    await page.getByLabel(/Phone \/ WhatsApp/i).fill("+91 9876543210");
    await page.getByLabel(/Delivery City/i).fill("Mumbai");
    await page.getByLabel(/State/i).fill("Maharashtra");
    await page.getByRole("button", { name: /Request a Hardware Quote/i }).click();

    await expect(page.getByText("HW-E2E-001")).toBeVisible();
  });

  test("software division and apply pages link to external SaaS domain", async ({ page }) => {
    await page.goto("/software");
    const saasLink = page.locator('a[href*="framethefitapp.vercel.app"]').first();
    await expect(saasLink).toBeVisible();

    await page.goto("/software/apply");
    await expect(page.locator('a[href*="framethefitapp.vercel.app"]').first()).toBeVisible();
  });

  test("events availability calendar and mocked event enquiry submission", async ({ page }) => {
    await page.goto("/events/availability");
    await expect(page.getByText(/Asia\/Kolkata/i).first()).toBeVisible();

    await page.getByLabel(/Full Name/i).fill("Priya Sharma");
    await page.getByLabel(/Email Address/i).fill("priya@example.com");
    await page.getByLabel(/Phone \/ WhatsApp/i).fill("+91 9876543211");
    await page.getByLabel(/Event Type/i).selectOption("Wedding");
    await page.getByLabel(/Event Date/i).fill("2027-02-14");
    await page.getByLabel(/City/i).fill("Mumbai");
    await page.getByLabel(/Venue/i).fill("Taj Lands End");
    await page.getByRole("button", { name: /Check Availability & Enquire/i }).click();

    await expect(page.getByText("EV-E2E-001")).toBeVisible();
  });

  test("contact cross-navigation, legal pages, and admin auth redirect work", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByText(/Frame The Fit Software/i).first()).toBeVisible();
    await expect(page.locator('a[href*="framethefitapp.vercel.app"]').first()).toBeVisible();

    await page.goto("/privacy-policy");
    await expect(page.getByRole("heading", { name: /Privacy Policy/i })).toBeVisible();

    // Footer link navigation should reset scroll position to top of destination page
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.locator("footer").getByRole("link", { name: "Terms & Conditions" }).click();
    await page.waitForURL("**/terms-and-conditions");
    await expect(page.getByRole("heading", { name: /Terms/i })).toBeVisible();
    const scrollYAfterFooterNav = await page.evaluate(() => window.scrollY);
    expect(scrollYAfterFooterNav).toBe(0);

    await page.goto("/admin/dashboard");
    await page.waitForURL("**/admin/login");
    await expect(page.getByRole("heading", { name: /Admin/i })).toBeVisible();
  });
});
