import { byOrder } from "../../../shared/lib/order";
import { STORAGE_MODE } from "../../../shared/lib/storageMode";
import type { Board, Space } from "../../space/lib/types";
import {
  readAllSpaces,
  readSpaceBoards,
} from "../../space/stores/storage/localSeed";
import { toBoard, toSpace } from "../../space/stores/storage/parse";
import { getOrCreateLocalGuestUid } from "../stores/guestAccessStore";
import { linkReachesBoard } from "./shareLink";
import type { ShareLink } from "./types";

export interface GuestLoadedData {
  space: Space;
  boards: Board[];
  guestUid: string;
}

function loadLocalGuestData(link: ShareLink): GuestLoadedData {
  const space = (readAllSpaces() ?? []).find(item => item.id === link.spaceId);
  if (space === undefined) {
    throw new Error("The space for this link no longer exists.");
  }
  const allBoards = readSpaceBoards(link.spaceId);
  const boards = allBoards.filter(item => linkReachesBoard(link, item.id));
  return {
    space,
    boards,
    guestUid: getOrCreateLocalGuestUid(),
  };
}

async function loadFirebaseGuestData(
  link: ShareLink,
): Promise<GuestLoadedData> {
  const [{ auth, firestore: db }, authSdk, fs] = await Promise.all([
    import("../../../shared/lib/firebase/app"),
    import("firebase/auth"),
    import("firebase/firestore"),
  ]);

  let uid = auth.currentUser?.uid;
  if (uid === undefined) {
    const cred = await authSdk.signInAnonymously(auth);
    uid = cred.user.uid;
  }

  await fs.setDoc(fs.doc(db, "spaces", link.spaceId, "guestSessions", uid), {
    token: link.token,
    createdAt: Date.now(),
  });

  const spaceSnap = await fs.getDoc(fs.doc(db, "spaces", link.spaceId));
  if (!spaceSnap.exists()) {
    throw new Error("The space for this link no longer exists.");
  }
  const space = toSpace(spaceSnap.id, spaceSnap.data());

  if (link.scope === "boards") {
    // A guest may read the boards the link names, one by one, but not list
    // the space's boards.
    const snaps = await Promise.all(
      link.boardIds.map(id =>
        fs.getDoc(fs.doc(db, "spaces", link.spaceId, "boards", id)),
      ),
    );
    const boards = snaps
      .filter(snap => snap.exists())
      .map(snap => toBoard(link.spaceId, snap.id, snap.data()))
      .sort(byOrder);
    return { space, boards, guestUid: uid };
  }

  const boardsSnap = await fs.getDocs(
    fs.collection(db, "spaces", link.spaceId, "boards"),
  );
  const boards = boardsSnap.docs
    .map(item => toBoard(link.spaceId, item.id, item.data()))
    .sort(byOrder);
  return { space, boards, guestUid: uid };
}

export async function loadGuestData(link: ShareLink): Promise<GuestLoadedData> {
  if (STORAGE_MODE === "firebase") {
    return loadFirebaseGuestData(link);
  }
  return Promise.resolve(loadLocalGuestData(link));
}
