import { useEffect, useState } from "react";

import type { Board, Space } from "../../space/lib/types";
import { loadGuestData } from "../lib/guestLoader";
import { getShareLinkStatus } from "../lib/shareLink";
import type { ShareLink } from "../lib/types";
import { useGuestAccessStore } from "../stores/guestAccessStore";
import { shareStorage } from "../stores/storage";

export type GuestLinkViewState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "revoked" }
  | { status: "expired" }
  | { status: "error"; message: string }
  | { status: "ready"; link: ShareLink; space: Space; boards: Board[] };

export function useGuestLink(token: string): GuestLinkViewState {
  const [state, setState] = useState<GuestLinkViewState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });

    void (async () => {
      try {
        const link = await shareStorage.get(token);
        if (cancelled) return;
        if (link === undefined) {
          setState({ status: "not-found" });
          return;
        }
        const linkStatus = getShareLinkStatus(link);
        if (linkStatus === "revoked") {
          setState({ status: "revoked" });
          return;
        }
        if (linkStatus === "expired") {
          setState({ status: "expired" });
          return;
        }
        const loaded = await loadGuestData(link);
        if (cancelled) return;
        useGuestAccessStore
          .getState()
          .setAccess(link, loaded.space, loaded.guestUid, loaded.boards);
        setState({
          status: "ready",
          link,
          space: loaded.space,
          boards: loaded.boards,
        });
      } catch (err: unknown) {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            err instanceof Error
              ? err.message
              : "Couldn’t open the share link.",
        });
      }
    })();

    return () => {
      cancelled = true;
      useGuestAccessStore.getState().clear();
    };
  }, [token]);

  return state;
}
