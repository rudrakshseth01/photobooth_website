const DEFAULT_SAAS_APP_URL = "https://framethefitapp.vercel.app";
const saasAppUrl = (import.meta.env.VITE_SAAS_APP_URL?.trim() || DEFAULT_SAAS_APP_URL).replace(/\/+$/, "");

export const appConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || "",
  brandName: import.meta.env.VITE_BRAND_NAME?.trim() || "Frame The Fit",
  siteUrl: (import.meta.env.VITE_SITE_URL?.trim() || "https://framethefit.vercel.app").replace(/\/+$/, ""),
  saas: {
    brandName: "Frame The Fit Software",
    appUrl: saasAppUrl,
    featuresUrl: `${saasAppUrl}/features`,
    pricingUrl: `${saasAppUrl}/pricing`,
    signupUrl: import.meta.env.VITE_SAAS_SIGNUP_URL?.trim() || `${saasAppUrl}/signup`,
    loginUrl: import.meta.env.VITE_SAAS_LOGIN_URL?.trim() || `${saasAppUrl}/login`,
    demoUrl: import.meta.env.VITE_SAAS_DEMO_URL?.trim() || `${saasAppUrl}/contact?category=demo`,
    privacyUrl: `${saasAppUrl}/privacy`,
    termsUrl: `${saasAppUrl}/terms`,
  },
} as const;
