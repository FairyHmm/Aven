import { STORAGE_MODE } from "../../../../shared/lib/storageMode";
import type { CardComment, NewCommentInput } from "../../lib/comments";
import type { BoardRef } from "../../lib/types";
import { firebaseCommentStorage } from "./commentsFirebase";
import { localCommentStorage } from "./commentsLocal";

export interface CommentStorage {
  subscribe: (
    ref: BoardRef,
    cardId: string,
    onData: (comments: CardComment[]) => void,
    onError: (error: Error) => void,
  ) => () => void;
  add: (ref: BoardRef, input: NewCommentInput) => Promise<CardComment>;
  remove: (ref: BoardRef, cardId: string, commentId: string) => Promise<void>;
}

export const commentStorage: CommentStorage =
  STORAGE_MODE === "firebase" ? firebaseCommentStorage : localCommentStorage;
