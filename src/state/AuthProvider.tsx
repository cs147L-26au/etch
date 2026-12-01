import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  authRepository,
  profileRepository,
  type EmailCredentials,
  type PasswordChange,
} from "@/data";
import type { Account, Profile, UserId } from "@/domain/types";

import { errorMessage } from "./errors";

/**
 * Where the user is in the account flow. The root layout picks the screens from it.
 * - loading: the app does not know yet (the splash screen stays up).
 * - signedOut: Welcome, guest name, email.
 * - needsName: signed in, but no profile yet.
 * - touring: the onboarding tour.
 * - ready: the main app.
 * - error: the profile did not load.
 */
export type AuthStatus = "loading" | "signedOut" | "needsName" | "touring" | "ready" | "error";

type AuthContextValue = {
  status: AuthStatus;
  account: Account | null;
  profile: Profile | null;
  /** Set when status is "error". */
  error: string | null;
  retry: () => void;
  createAccount: (credentials: EmailCredentials) => Promise<void>;
  logIn: (credentials: EmailCredentials) => Promise<void>;
  /** Signed in: a new password, after checking the current one (Settings). */
  changePassword: (input: PasswordChange) => Promise<void>;
  /** Makes a guest account and its profile in one step. */
  startAsGuest: (displayName: string) => Promise<void>;
  createProfile: (displayName: string) => Promise<void>;
  finishTour: () => Promise<void>;
  replayTour: () => Promise<void>;
  logOut: () => Promise<void>;
  /** Deletes the account and all its data. */
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

const statusFor = (
  account: Account | null | undefined,
  profile: Profile | null | undefined,
  error: string | null,
): AuthStatus => {
  if (account === undefined) {
    return "loading";
  }

  if (account === null) {
    return "signedOut";
  }

  if (error) {
    return "error";
  }

  if (profile === undefined) {
    return "loading";
  }

  if (profile === null) {
    return "needsName";
  }

  return profile.tourFinishedAt === null ? "touring" : "ready";
};

const AuthProvider = ({ children }: AuthProviderProps) => {
  // undefined: not known yet. null: known to be absent.
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // While an action runs (for example guest sign-in, then profile), the status
  // stays where it was, so the screens do not jump through the steps between.
  const [frozenStatus, setFrozenStatus] = useState<AuthStatus | null>(null);
  const loadedFor = useRef<UserId | null>(null);

  useEffect(() => {
    let active = true;

    authRepository
      .getAccount()
      .then((current) => {
        if (active) {
          setAccount((known) => (known === undefined ? current : known));
        }
      })
      .catch(() => {
        if (active) {
          setAccount(null);
        }
      });

    const unsubscribe = authRepository.onAccountChange((next) => {
      setAccount((current) =>
        current && next && current.userId === next.userId && current.isGuest === next.isGuest
          ? current
          : next,
      );
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const userId = account?.userId ?? null;

  useEffect(() => {
    if (userId === null) {
      loadedFor.current = null;
      setProfile(account === undefined ? undefined : null);
      setError(null);
      return;
    }

    if (loadedFor.current === userId) {
      return;
    }

    let active = true;

    setProfile(undefined);
    setError(null);
    profileRepository
      .get()
      .then((loaded) => {
        // An action (for example startAsGuest) can set the profile first. Its result wins.
        if (active && loadedFor.current !== userId) {
          loadedFor.current = userId;
          setProfile(loaded);
        }
      })
      .catch((caught) => {
        if (active) {
          setError(errorMessage(caught, "Could not load your profile."));
        }
      });

    return () => {
      active = false;
    };
    // `attempt` lets the error screen try again.
  }, [userId, account, attempt]);

  const computedStatus = statusFor(account, profile, error);
  const status = frozenStatus ?? computedStatus;

  const run = useCallback(
    async (action: () => Promise<void>) => {
      setFrozenStatus(computedStatus);

      try {
        await action();
      } finally {
        setFrozenStatus(null);
      }
    },
    [computedStatus],
  );

  const adopt = useCallback((nextAccount: Account, nextProfile: Profile | null) => {
    loadedFor.current = nextAccount.userId;
    setAccount(nextAccount);
    setProfile(nextProfile);
    setError(null);
  }, []);

  const createAccount = useCallback(
    (credentials: EmailCredentials) =>
      run(async () => {
        adopt(await authRepository.createAccount(credentials), null);
      }),
    [run, adopt],
  );

  const logIn = useCallback(
    (credentials: EmailCredentials) =>
      run(async () => {
        const next = await authRepository.logIn(credentials);

        loadedFor.current = next.userId;
        adopt(next, await profileRepository.get());
      }),
    [run, adopt],
  );

  const changePassword = useCallback((input: PasswordChange) => authRepository.changePassword(input), []);

  const startAsGuest = useCallback(
    (displayName: string) =>
      run(async () => {
        const next = await authRepository.continueAsGuest();

        loadedFor.current = next.userId;
        adopt(next, await profileRepository.create(displayName));
      }),
    [run, adopt],
  );

  const createProfile = useCallback(
    (displayName: string) =>
      run(async () => {
        setProfile(await profileRepository.create(displayName));
      }),
    [run],
  );

  const finishTour = useCallback(async () => {
    setProfile(await profileRepository.finishTour());
  }, []);

  const replayTour = useCallback(async () => {
    setProfile(await profileRepository.replayTour());
  }, []);

  const logOut = useCallback(async () => {
    await authRepository.logOut();
    setAccount(null);
  }, []);

  const deleteAccount = useCallback(async () => {
    await authRepository.deleteAccount();
    setAccount(null);
  }, []);

  const retry = useCallback(() => {
    loadedFor.current = null;
    setAttempt((current) => current + 1);
  }, []);

  const value = useMemo(
    () => ({
      status,
      account: account ?? null,
      profile: profile ?? null,
      error,
      retry,
      createAccount,
      logIn,
      changePassword,
      startAsGuest,
      createProfile,
      finishTour,
      replayTour,
      logOut,
      deleteAccount,
    }),
    [
      status,
      account,
      profile,
      error,
      retry,
      createAccount,
      logIn,
      changePassword,
      startAsGuest,
      createProfile,
      finishTour,
      replayTour,
      logOut,
      deleteAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return value;
};

export default AuthProvider;
