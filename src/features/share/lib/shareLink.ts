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
  return value === "space" || value === "board";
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
