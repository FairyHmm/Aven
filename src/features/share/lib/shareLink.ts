import type {
  ShareLink,
  ShareLinkStatus,
  ShareRole,
  ShareScope,
} from "./types";

const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";

export function createShareToken(length = 24): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) {
    out += ALPHABET[byte % ALPHABET.length] ?? "a";
  }
  return out;
}

export function isShareRole(value: unknown): value is ShareRole {
  return value === "view" || value === "comment" || value === "edit";
}

export function isShareScope(value: unknown): value is ShareScope {
  return value === "space" || value === "boards";
}

// The scope of a stored link. Links made when a link could reach only the
// whole space or one board (scope "board" and a boardId) still open.
export function readShareScope(raw: {
  scope?: unknown;
  boardIds?: unknown;
  boardId?: unknown;
}): Pick<ShareLink, "scope" | "boardIds"> | undefined {
  if (raw.scope === "space") {
    return { scope: "space", boardIds: [] };
  }
  if (raw.scope === "boards" && Array.isArray(raw.boardIds)) {
    const boardIds: string[] = [];
    for (const id of raw.boardIds) {
      if (typeof id === "string") boardIds.push(id);
    }
    return { scope: "boards", boardIds };
  }
  if (raw.scope === "board" && typeof raw.boardId === "string") {
    return { scope: "boards", boardIds: [raw.boardId] };
  }
  return undefined;
}

export function linkReachesBoard(
  link: Pick<ShareLink, "scope" | "boardIds">,
  boardId: string,
): boolean {
  return link.scope === "space" || link.boardIds.includes(boardId);
}

export function getShareLinkStatus(
  link: Pick<ShareLink, "revoked" | "expiresAt">,
  now = Date.now(),
): ShareLinkStatus {
  if (link.revoked) return "revoked";
  if (link.expiresAt !== null && link.expiresAt <= now) return "expired";
  return "valid";
}

export function isShareLinkValid(
  link: Pick<ShareLink, "revoked" | "expiresAt">,
  now = Date.now(),
): boolean {
  return getShareLinkStatus(link, now) === "valid";
}

export function canShareRoleComment(role: ShareRole): boolean {
  return role === "comment" || role === "edit";
}

export function canShareRoleEdit(role: ShareRole): boolean {
  return role === "edit";
}

export function buildShareUrl(token: string, origin: string): string {
  const base = origin.endsWith("/") ? origin.slice(0, -1) : origin;
  return `${base}/g/${token}`;
}
