import type { DocumentData } from "firebase/firestore";

import {
  createShareToken,
  isShareRole,
  readShareScope,
} from "../../lib/shareLink";
import type { ShareLink } from "../../lib/types";
import type { ShareStorage } from "./types";

async function firestore() {
  const [{ firestore: db }, fs] = await Promise.all([
    import("../../../../shared/lib/firebase/app"),
    import("firebase/firestore"),
  ]);
  return { db, fs };
}

function toShareLink(token: string, data: DocumentData): ShareLink | undefined {
  const reach = readShareScope(data);
  if (
    typeof data.spaceId !== "string" ||
    reach === undefined ||
    !isShareRole(data.role)
  ) {
    return undefined;
  }
  return {
    token,
    spaceId: data.spaceId,
    ...reach,
    role: data.role,
    createdBy: typeof data.createdBy === "string" ? data.createdBy : "",
    createdAt: typeof data.createdAt === "number" ? data.createdAt : 0,
    expiresAt: typeof data.expiresAt === "number" ? data.expiresAt : null,
    revoked: data.revoked === true,
  };
}

export const firebaseShareStorage: ShareStorage = {
  create: async input => {
    const { db, fs } = await firestore();
    const token = createShareToken();
    const link: ShareLink = {
      token,
      spaceId: input.spaceId,
      scope: input.scope,
      boardIds: input.scope === "boards" ? input.boardIds : [],
      role: input.role,
      createdBy: input.createdBy,
      createdAt: Date.now(),
      expiresAt: input.expiresAt,
      revoked: false,
    };
    await fs.setDoc(fs.doc(db, "shareLinks", token), link);
    return link;
  },

  get: async token => {
    const { db, fs } = await firestore();
    const snap = await fs.getDoc(fs.doc(db, "shareLinks", token));
    if (!snap.exists()) return undefined;
    return toShareLink(snap.id, snap.data());
  },

  listBySpace: async spaceId => {
    const { db, fs } = await firestore();
    const q = fs.query(
      fs.collection(db, "shareLinks"),
      fs.where("spaceId", "==", spaceId),
    );
    const snap = await fs.getDocs(q);
    const out: ShareLink[] = [];
    for (const item of snap.docs) {
      const parsed = toShareLink(item.id, item.data());
      if (parsed !== undefined) out.push(parsed);
    }
    out.sort((a, b) => b.createdAt - a.createdAt);
    return out;
  },

  revoke: async token => {
    const { db, fs } = await firestore();
    await fs.updateDoc(fs.doc(db, "shareLinks", token), { revoked: true });
  },

  updateRole: async (token, role) => {
    const { db, fs } = await firestore();
    await fs.updateDoc(fs.doc(db, "shareLinks", token), { role });
  },
};
