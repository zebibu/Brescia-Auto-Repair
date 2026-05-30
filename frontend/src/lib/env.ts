const appMode = process.env.EXPO_PUBLIC_APP_MODE ?? "demo";

export const env = {
  appMode,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
  stripePublishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
};

export const isDemoMode =
  appMode !== "live" || !env.supabaseUrl || !env.supabaseAnonKey;
