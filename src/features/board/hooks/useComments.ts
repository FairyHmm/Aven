import { useCallback, useEffect, useState } from "react";

import { useAuth } from "../../auth/hooks/useAuth";
import { useGuestAccessStore } from "../../share/stores/guestAccessStore";
import { type CardComment, normalizeCommentBody } from "../lib/comments";
import { useBoardStore } from "../stores/boardStore";
import { commentStorage } from "../stores/storage/comments";

export function useComments(cardId: string) {
  const ref = useBoardStore(state => state.ref);
  const { user } = useAuth();
  const guestUid = useGuestAccessStore(state => state.guestUid);
  const guestName = useGuestAccessStore(state => state.guestName);
  const setGuestName = useGuestAccessStore(state => state.setGuestName);

  const [comments, setComments] = useState<CardComment[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actorId = user !== null ? user.uid : guestUid;
  const needsGuestName = user === null;
  const resolvedAuthorName =
    user !== null
      ? (user.displayName ?? user.email ?? "Member")
      : guestName.trim() !== ""
        ? guestName.trim()
        : "Guest";

  useEffect(() => {
    if (ref === undefined) return undefined;
    setError(null);
    return commentStorage.subscribe(
      ref,
      cardId,
      list => {
        setComments(list);
      },
      err => {
        setError(err.message);
      },
    );
  }, [ref, cardId]);

  const addComment = useCallback(
    async (rawBody: string): Promise<boolean> => {
      const body = normalizeCommentBody(rawBody);
      if (ref === undefined || body === "") return false;
      setSubmitting(true);
      setError(null);
      try {
        await commentStorage.add(ref, {
          cardId,
          authorId: actorId,
          authorName: resolvedAuthorName,
          body,
        });
        return true;
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Couldn’t post the comment.",
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [ref, cardId, actorId, resolvedAuthorName],
  );

  const deleteComment = useCallback(
    async (commentId: string): Promise<void> => {
      if (ref === undefined) return;
      setError(null);
      try {
        await commentStorage.remove(ref, cardId, commentId);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Couldn’t delete the comment.",
        );
      }
    },
    [ref, cardId],
  );

  return {
    comments,
    submitting,
    error,
    actorId,
    needsGuestName,
    guestName,
    setGuestName,
    addComment,
    deleteComment,
  };
}
