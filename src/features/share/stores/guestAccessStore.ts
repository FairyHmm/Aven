import { create } from "zustand";

import type { ShareLink } from "../lib/types";

const GUEST_NAME_KEY = "aven:guest-name";

function loadGuestName(): string {
  try {
    return localStorage.getItem(GUEST_NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

interface GuestAccessState {
  link: ShareLink | undefined;
  guestName: string;
  setLink: (link: ShareLink | undefined) => void;
  setGuestName: (name: string) => void;
  clear: () => void;
}

export const useGuestAccessStore = create<GuestAccessState>()(set => ({
  link: undefined,
  guestName: loadGuestName(),
  setLink: link => {
    set({ link });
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
    set({ link: undefined });
  },
}));
