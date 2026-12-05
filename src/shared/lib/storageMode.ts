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

// File attachments need somewhere to put the files: the browser in local
// mode, a Firebase Storage bucket otherwise (set VITE_FIREBASE_STORAGE_BUCKET;
// the emulators bring their own). Without one the Attach button is left out
// instead of failing on the first upload.
export const ATTACHMENTS_ENABLED: boolean =
  STORAGE_MODE === "local" ||
  import.meta.env.VITE_USE_EMULATORS === "true" ||
  (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "") !== "";
