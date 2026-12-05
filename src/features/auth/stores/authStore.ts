import { create } from "zustand";

import {
  BUILD_STORAGE_MODE,
  STORAGE_MODE,
} from "../../../shared/lib/storageMode";
import { rememberTrialWelcome } from "../../../shared/lib/trialSession";
import { describeAuthError } from "../lib/authErrors";
import {
  emailSignIn,
  emailSignUp,
  firebaseSignOut,
  googleSignIn,
} from "../lib/firebaseAuth";
import {
  GUEST_USER,
  localSignIn,
  localSignInGuest,
  localSignOut,
  localSignUp,
} from "../lib/localAuth";
import type { AuthStatus, AuthUser } from "../lib/types";

type AuthState = {
  status: AuthStatus;
  user: AuthUser | null;
  error: string | undefined;
  busy: boolean;
  // Set when an account was just created (or a trial started), so the app can
  // give it the guide space once; cleared by whoever acts on it.
  welcomeUid: string | null;
  clearError: () => void;
  clearWelcome: () => void;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (
    displayName: string,
    email: string,
    password: string,
  ) => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  signInGuest: () => void;
  signOut: () => Promise<void>;
};

const isLocal = STORAGE_MODE === "local";

export const useAuthStore = create<AuthState>()(set => {
  const run = async (
    task: () => Promise<{ user: AuthUser; isNew: boolean }>,
  ): Promise<boolean> => {
    set({ busy: true, error: undefined });
    try {
      const { user, isNew } = await task();
      set({
        user,
        status: "authenticated",
        busy: false,
        welcomeUid: isNew ? user.uid : null,
      });
      return true;
    } catch (error: unknown) {
      set({ error: describeAuthError(error), busy: false });
      return false;
    }
  };

  return {
    status: "loading",
    user: null,
    error: undefined,
    busy: false,
    welcomeUid: null,
    clearError: () => {
      set({ error: undefined });
    },
    clearWelcome: () => {
      set({ welcomeUid: null });
    },
    signInWithEmail: (email, password) =>
      run(async () => ({
        user: await (isLocal
          ? localSignIn(email, password)
          : emailSignIn(email, password)),
        isNew: false,
      })),
    signUpWithEmail: (displayName, email, password) =>
      run(async () => ({
        user: await (isLocal
          ? localSignUp(displayName, email, password)
          : emailSignUp(displayName, email, password)),
        isNew: true,
      })),
    signInWithGoogle: () => run(() => googleSignIn()),
    signInGuest: () => {
      localSignInGuest();
      if (!isLocal) {
        // A Firebase build: the trial runs on the browser's own storage, so
        // the page reloads into that mode (see storageMode.ts).
        rememberTrialWelcome();
        window.location.reload();
        return;
      }
      set({
        user: GUEST_USER,
        status: "authenticated",
        error: undefined,
        welcomeUid: GUEST_USER.uid,
      });
    },
    signOut: async () => {
      if (isLocal) {
        localSignOut();
        set({ status: "unauthenticated", user: null, error: undefined });
        if (BUILD_STORAGE_MODE === "firebase") {
          // Leaving the trial of a Firebase build: back onto Firebase.
          window.location.reload();
        }
        return;
      }
      set({ busy: true, error: undefined });
      try {
        await firebaseSignOut();
        set({ status: "unauthenticated", user: null, busy: false });
      } catch (error: unknown) {
        set({ error: describeAuthError(error), busy: false });
      }
    },
  };
});
