export interface CardComment {
  id: string;
  cardId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: number;
}

export interface NewCommentInput {
  cardId: string;
  authorId: string;
  authorName: string;
  body: string;
}

export function normalizeCommentBody(raw: string): string {
  return raw.trim();
}

export function sortComments(comments: readonly CardComment[]): CardComment[] {
  return [...comments].sort(
    (a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id),
  );
}

export function isCommentAuthor(
  comment: Pick<CardComment, "authorId">,
  uid: string | undefined,
): boolean {
  return uid !== undefined && uid !== "" && comment.authorId === uid;
}
