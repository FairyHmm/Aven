import { create } from "zustand";

import type { Board, Space } from "../../space/lib/types";
import type { ShareLink } from "../lib/types";

const GUEST_NAME_KEY = "aven:guest-name";
const GUEST_UID_KEY = "aven:guest-uid";

function readStorage(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function getOrCreateLocalGuestUid(): string {
  const existing = readStorage(GUEST_UID_KEY);
  if (existing !== "") return existing;
  const fresh = `guest_${crypto.randomUUID()}`;
  try {
    localStorage.setItem(GUEST_UID_KEY, fresh);
  } catch {
    // Ignore private mode storage errors.
  }
  return fresh;
}

interface GuestAccessState {
  link: ShareLink | undefined;
  space: Space | undefined;
  // The boards the link reaches (one for a board link).
  boards: Board[];
  guestUid: string;
  guestName: string;
  setAccess: (
    link: ShareLink | undefined,
    space: Space | undefined,
    guestUid: string,
    boards?: Board[],
  ) => void;
  setGuestName: (name: string) => void;
  clear: () => void;
}

export const useGuestAccessStore = create<GuestAccessState>()(set => ({
  link: undefined,
  space: undefined,
  boards: [],
  guestUid: "",
  guestName: readStorage(GUEST_NAME_KEY),
  setAccess: (link, space, guestUid, boards = []) => {
    set({ link, space, guestUid, boards });
  },
  setGuestName: name => {
    try {
      localStorage.setItem(GUEST_NAME_KEY, name);
    } catch {
      // Ignore storage quota / private mode failures.
    }
    set({ guestName: name });
  },
  clear: () => {
    set({ link: undefined, space: undefined, boards: [], guestUid: "" });
  },
}));
