export const appConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || "",
  brandName: import.meta.env.VITE_BRAND_NAME?.trim() || "Frame The Fit",
  siteUrl: import.meta.env.VITE_SITE_URL?.trim() || "",
  saas: {
    appUrl: import.meta.env.VITE_SAAS_APP_URL?.trim() || "",
    signupUrl: import.meta.env.VITE_SAAS_SIGNUP_URL?.trim() || "",
    loginUrl: import.meta.env.VITE_SAAS_LOGIN_URL?.trim() || "",
    demoUrl: import.meta.env.VITE_SAAS_DEMO_URL?.trim() || "",
  },
} as const;
