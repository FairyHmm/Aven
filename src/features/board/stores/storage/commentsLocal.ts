import {
  type CardComment,
  type NewCommentInput,
  normalizeCommentBody,
  sortComments,
} from "../../lib/comments";
import type { BoardRef } from "../../lib/types";

const isUnknownArray = (value: unknown): value is readonly unknown[] =>
  Array.isArray(value);

const storageKey = (ref: BoardRef, cardId: string) =>
  `aven:comments:${ref.spaceId}:${ref.boardId}:${cardId}`;

const eventName = (key: string) => `aven:comments-changed:${key}`;

function readComments(key: string): CardComment[] {
  const raw = localStorage.getItem(key);
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isUnknownArray(parsed)) return [];
    const out: CardComment[] = [];
    for (const item of parsed) {
      if (typeof item !== "object" || item === null) continue;
      const rec = Object.fromEntries(Object.entries(item));
      if (typeof rec.id !== "string" || typeof rec.body !== "string") continue;
      out.push({
        id: rec.id,
        cardId: typeof rec.cardId === "string" ? rec.cardId : "",
        authorId: typeof rec.authorId === "string" ? rec.authorId : "",
        authorName:
          typeof rec.authorName === "string" ? rec.authorName : "Guest",
        body: rec.body,
        createdAt: typeof rec.createdAt === "number" ? rec.createdAt : 0,
      });
    }
    return sortComments(out);
  } catch {
    return [];
  }
}

function writeComments(key: string, list: readonly CardComment[]): void {
  localStorage.setItem(key, JSON.stringify(list));
  window.dispatchEvent(new Event(eventName(key)));
}

export const localCommentStorage = {
  subscribe: (
    ref: BoardRef,
    cardId: string,
    onData: (comments: CardComment[]) => void,
  ): (() => void) => {
    const key = storageKey(ref, cardId);
    const ev = eventName(key);
    onData(readComments(key));

    const onLocal = () => {
      onData(readComments(key));
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) onData(readComments(key));
    };

    window.addEventListener(ev, onLocal);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(ev, onLocal);
      window.removeEventListener("storage", onStorage);
    };
  },

  add: (ref: BoardRef, input: NewCommentInput): Promise<CardComment> => {
    const key = storageKey(ref, input.cardId);
    const cleanName = input.authorName.trim();
    const comment: CardComment = {
      id: crypto.randomUUID(),
      cardId: input.cardId,
      authorId: input.authorId,
      authorName: cleanName === "" ? "Guest" : cleanName,
      body: normalizeCommentBody(input.body),
      createdAt: Date.now(),
    };
    writeComments(key, [...readComments(key), comment]);
    return Promise.resolve(comment);
  },

  remove: (ref: BoardRef, cardId: string, commentId: string): Promise<void> => {
    const key = storageKey(ref, cardId);
    writeComments(
      key,
      readComments(key).filter(item => item.id !== commentId),
    );
    return Promise.resolve();
  },
};
