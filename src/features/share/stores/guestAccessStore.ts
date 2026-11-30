import { create } from "zustand";

import type { Space } from "../../space/lib/types";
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
  guestUid: string;
  guestName: string;
  setAccess: (
    link: ShareLink | undefined,
    space: Space | undefined,
    guestUid: string,
  ) => void;
  setGuestName: (name: string) => void;
  clear: () => void;
}

export const useGuestAccessStore = create<GuestAccessState>()(set => ({
  link: undefined,
  space: undefined,
  guestUid: "",
  guestName: readStorage(GUEST_NAME_KEY),
  setAccess: (link, space, guestUid) => {
    set({ link, space, guestUid });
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
    set({ link: undefined, space: undefined, guestUid: "" });
  },
}));
