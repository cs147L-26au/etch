import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

// Expo puts EXPO_PUBLIC_ variables into the bundle at build time. Both values
// are safe in an app: row-level security limits each user to their own rows.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Why the app cannot reach Supabase, or null when it can. The root layout shows
 * this on a setup screen instead of crashing (a throw here repeats on every reload).
 */
export const supabaseConfigError: string | null =
  url && publishableKey
    ? null
    : "Supabase is not set up. Copy .env.example to .env, fill in the Supabase values, then restart Expo with --clear.";

// With no .env the client gets a placeholder address. Nothing calls it, because
// the root layout stops at the setup screen.
export const supabase = createClient(url ?? "https://not-configured.invalid", publishableKey ?? "missing", {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// React Native has no browser tab events, so the app tells Supabase when to
// refresh the session: only while the app is in the foreground.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});

/** The signed-in user's ID. Throws when nobody is signed in. */
export const requireUserId = async (): Promise<string> => {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  const userId = data.session?.user.id;

  if (!userId) {
    throw new Error("You are signed out. Sign in again.");
  }

  return userId;
};
