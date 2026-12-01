import type { User } from "@supabase/supabase-js";

import { toUserId, type Account } from "@/domain/types";

import type {
  AuthRepository,
  EmailCredentials,
  PasswordChange,
  ProfileRepository,
} from "../repositories";

import { requireUserId, supabase } from "./client";
import { removePhotos } from "./photoStorage";
import { toProfile, type FlowerRow, type ProfileRow } from "./rows";

const toAccount = (user: User): Account => ({
  userId: toUserId(user.id),
  email: user.email ?? null,
  isGuest: user.is_anonymous === true,
});

// Supabase error codes, mapped to messages a person can act on.
const friendlyAuthMessages: Record<string, string> = {
  invalid_credentials: "That email and password do not match.",
  user_already_exists: "An account with this email exists. Log in instead.",
  email_exists: "An account with this email exists. Log in instead.",
  weak_password: "Use a longer password: at least 6 characters.",
  validation_failed: "Check the email address.",
  anonymous_provider_disabled: "Guest mode is off in Supabase. Turn on Anonymous sign-ins.",
  over_request_rate_limit: "Too many tries. Wait a minute, then try again.",
  over_email_send_rate_limit: "Too many emails sent. Wait a few minutes, then try again.",
  same_password: "Choose a password you have not used before.",
};

// Supabase could not reach its email server (custom SMTP misconfigured or slow).
const emailSendFailed = /gateway time|timed out|error sending|smtp/i;

const authError = (error: { code?: string; message: string; status?: number }) => {
  if (error.status === 504 || emailSendFailed.test(error.message)) {
    return new Error("We couldn't send the email right now. Try again in a minute.");
  }

  return new Error((error.code && friendlyAuthMessages[error.code]) || error.message);
};

export const createSupabaseAuthRepository = (): AuthRepository => ({
  getAccount: async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw error;
    }

    return data.session ? toAccount(data.session.user) : null;
  },

  onAccountChange: (listener) => {
    // Supabase warns against calling Supabase inside this callback, so it only passes data on.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      listener(session ? toAccount(session.user) : null);
    });

    return () => data.subscription.unsubscribe();
  },

  createAccount: async ({ email, password }: EmailCredentials) => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });

    if (error) {
      throw authError(error);
    }

    if (!data.session) {
      // Supabase made the user but waits for an email confirmation that Etch never sends.
      throw new Error(
        "Supabase wants an email confirmation. Turn off Confirm email in the Supabase dashboard.",
      );
    }

    return toAccount(data.session.user);
  },

  logIn: async ({ email, password }: EmailCredentials) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw authError(error);
    }

    return toAccount(data.user);
  },

  changePassword: async ({ currentPassword, newPassword }: PasswordChange) => {
    const { data } = await supabase.auth.getUser();
    const email = data.user?.email;

    if (!email) {
      throw new Error("This account has no email, so it has no password to change.");
    }

    // Checking the current password is a fresh sign-in to the same account.
    const check = await supabase.auth.signInWithPassword({ email, password: currentPassword });

    if (check.error) {
      throw new Error("Your current password is not right.");
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      throw authError(error);
    }
  },

  continueAsGuest: async () => {
    const { data, error } = await supabase.auth.signInAnonymously();

    if (error) {
      throw authError(error);
    }

    if (!data.user) {
      throw new Error("Could not start a guest account. Try again.");
    }

    return toAccount(data.user);
  },

  logOut: async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  },

  deleteAccount: async () => {
    // The database cannot delete storage files, so the app removes the photos first.
    const { data, error } = await supabase
      .from("flowers")
      .select("artwork_path, inspo_path")
      .returns<Pick<FlowerRow, "artwork_path" | "inspo_path">[]>();

    if (error) {
      throw error;
    }

    await removePhotos(data.flatMap((row) => [row.artwork_path, row.inspo_path]));

    const { error: deleteError } = await supabase.rpc("delete_my_account");

    if (deleteError) {
      throw deleteError;
    }

    // The user no longer exists on the server, so only clear the session on this device.
    await supabase.auth.signOut({ scope: "local" });
  },
});

export const createSupabaseProfileRepository = (): ProfileRepository => {
  const updateOwn = async (changes: Partial<ProfileRow>) => {
    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("profiles")
      .update(changes)
      .eq("id", userId)
      .select("*")
      .single<ProfileRow>();

    if (error) {
      throw error;
    }

    return toProfile(data);
  };

  return {
    get: async () => {
      const userId = await requireUserId();
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle<ProfileRow>();

      if (error) {
        throw error;
      }

      return data ? toProfile(data) : null;
    },

    create: async (displayName: string) => {
      const userId = await requireUserId();
      const { data, error } = await supabase
        .from("profiles")
        .insert({ id: userId, display_name: displayName.trim() })
        .select("*")
        .single<ProfileRow>();

      if (error) {
        throw error;
      }

      return toProfile(data);
    },

    finishTour: () => updateOwn({ tour_finished_at: new Date().toISOString() }),

    replayTour: () => updateOwn({ tour_finished_at: null }),
  };
};
