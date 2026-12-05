import { trialSessionOn } from "./trialSession";

export type StorageMode = "local" | "firebase";

// What the build is set up for. Set VITE_STORAGE_BACKEND=firebase in .env to
// use Firebase; anything else (or unset) means browser localStorage.
export const BUILD_STORAGE_MODE: StorageMode =
  import.meta.env.VITE_STORAGE_BACKEND === "firebase" ? "firebase" : "local";

// What this page load really uses. The no-account trial never touches
// Firebase, even in a Firebase build: its data stays in this browser. Starting
// and leaving the trial reload the page, so this is settled once per load. A
// share link (/g/...) is always read from Firebase.
export const STORAGE_MODE: StorageMode =
  BUILD_STORAGE_MODE === "firebase" &&
  (!trialSessionOn() || location.pathname.startsWith("/g/"))
    ? "firebase"
    : "local";
