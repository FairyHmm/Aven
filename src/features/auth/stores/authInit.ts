import {
  BUILD_STORAGE_MODE,
  STORAGE_MODE,
} from "../../../shared/lib/storageMode";
import { takeTrialWelcome } from "../../../shared/lib/trialSession";
import { describeAuthError } from "../lib/authErrors";
import { subscribeAuth } from "../lib/firebaseAuth";
import { SESSION_KEY, readLocalSession } from "../lib/localAuth";
import type { AuthUser } from "../lib/types";
import { useAuthStore } from "./authStore";

const isLocal = STORAGE_MODE === "local";

let readyPromise: Promise<AuthUser | null> | undefined;

export function initAuth(): Promise<AuthUser | null> {
  if (readyPromise !== undefined) {
    return readyPromise;
  }
  if (isLocal) {
    const apply = (user: AuthUser | null) => {
      useAuthStore.setState({
        status: user === null ? "unauthenticated" : "authenticated",
        user,
      });
    };
    const user = readLocalSession();
    apply(user);
    if (user !== null && takeTrialWelcome()) {
      useAuthStore.setState({ welcomeUid: user.uid });
    }
    // Like Firebase, a sign-in or sign-out in another tab is picked up here.
    window.addEventListener("storage", event => {
      if (event.key === SESSION_KEY || event.key === null) {
        const next = readLocalSession();
        apply(next);
        if (next === null && BUILD_STORAGE_MODE === "firebase") {
          // The trial ended in another tab: back onto Firebase.
          window.location.reload();
        }
      }
    });
    readyPromise = Promise.resolve(user);
    return readyPromise;
  }
  readyPromise = new Promise<AuthUser | null>(resolve => {
    let settled = false;
    void subscribeAuth(user => {
      useAuthStore.setState({
        status: user === null ? "unauthenticated" : "authenticated",
        user,
      });
      if (!settled) {
        settled = true;
        resolve(user);
      }
    }).catch((error: unknown) => {
      useAuthStore.setState({
        status: "unauthenticated",
        user: null,
        error: describeAuthError(error),
      });
      if (!settled) {
        settled = true;
        resolve(null);
      }
    });
  });
  return readyPromise;
}
