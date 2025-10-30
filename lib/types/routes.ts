export const professionalPaths = [
  "/dashboard",
  "/programs",
  "/cpd-catalog",
  "/my-activities",
  "/create-activity",
];

export const providerPaths = [
  "/provider/dashboard",
  "/provider/create-activity",
  "/provider/activity-catalog",
];

export const sharedPaths = [
  "/pricing",
  "/subscription",
  "/subscription/success",
  "/subscription/cancel",
  "/settings",
];

export const protectedPaths = [...providerPaths, ...professionalPaths, ...sharedPaths];

export const publicRoutes = [
  "/",
  "/about",
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/activation",
  "/auth/microsoft",
  "/auth/google",
];
