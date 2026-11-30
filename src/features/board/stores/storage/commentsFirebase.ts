import type { DocumentData } from "firebase/firestore";

import {
  type CardComment,
  type NewCommentInput,
  normalizeCommentBody,
  sortComments,
} from "../../lib/comments";
import type { BoardRef } from "../../lib/types";

async function firestore() {
  const [{ firestore: db }, fs] = await Promise.all([
    import("../../../../shared/lib/firebase/app"),
    import("firebase/firestore"),
  ]);
  const col = (ref: BoardRef, cardId: string) =>
    fs.collection(
      db,
      "spaces",
      ref.spaceId,
      "boards",
      ref.boardId,
      "cards",
      cardId,
      "comments",
    );
  return { fs, col };
}

function toComment(
  id: string,
  cardId: string,
  data: DocumentData,
): CardComment {
  return {
    id,
    cardId,
    authorId: typeof data.authorId === "string" ? data.authorId : "",
    authorName: typeof data.authorName === "string" ? data.authorName : "Guest",
    body: typeof data.body === "string" ? data.body : "",
    createdAt: typeof data.createdAt === "number" ? data.createdAt : 0,
  };
}

export const firebaseCommentStorage = {
  subscribe: (
    ref: BoardRef,
    cardId: string,
    onData: (comments: CardComment[]) => void,
    onError: (error: Error) => void,
  ): (() => void) => {
    let active = true;
    let stop: (() => void) | undefined;

    void firestore()
      .then(({ fs, col }) => {
        if (!active) return;
        const q = fs.query(col(ref, cardId), fs.orderBy("createdAt", "asc"));
        stop = fs.onSnapshot(
          q,
          snap => {
            const list = snap.docs.map(item =>
              toComment(item.id, cardId, item.data()),
            );
            onData(sortComments(list));
          },
          onError,
        );
      })
      .catch((error: unknown) => {
        if (active) {
          onError(error instanceof Error ? error : new Error(String(error)));
        }
      });

    return () => {
      active = false;
      stop?.();
    };
  },

  add: async (ref: BoardRef, input: NewCommentInput): Promise<CardComment> => {
    const { fs, col } = await firestore();
    const id = crypto.randomUUID();
    const cleanName = input.authorName.trim();
    const comment: CardComment = {
      id,
      cardId: input.cardId,
      authorId: input.authorId,
      authorName: cleanName === "" ? "Guest" : cleanName,
      body: normalizeCommentBody(input.body),
      createdAt: Date.now(),
    };
    await fs.setDoc(fs.doc(col(ref, input.cardId), id), comment);
    return comment;
  },

  remove: async (
    ref: BoardRef,
    cardId: string,
    commentId: string,
  ): Promise<void> => {
    const { fs, col } = await firestore();
    await fs.deleteDoc(fs.doc(col(ref, cardId), commentId));
  },
};
