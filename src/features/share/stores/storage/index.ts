import { STORAGE_MODE } from "../../../../shared/lib/storageMode";
import { firebaseShareStorage } from "./firebase";
import { localShareStorage } from "./local";
import type { ShareStorage } from "./types";

export type { ShareStorage } from "./types";

export const shareStorage: ShareStorage =
  STORAGE_MODE === "firebase" ? firebaseShareStorage : localShareStorage;
