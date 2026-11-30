import { describe, expect, it } from "vitest";

import {
  buildShareUrl,
  canShareRoleComment,
  canShareRoleEdit,
  createShareToken,
  getShareLinkStatus,
  isShareLinkValid,
} from "./shareLink";

describe("shareLink helpers", () => {
  it("generates URL-safe tokens of requested length", () => {
    const token = createShareToken(24);
    expect(token).toHaveLength(24);
    expect(/^[A-Za-z0-9_-]+$/.test(token)).toBe(true);
  });

  it("evaluates valid, expired and revoked link states", () => {
    const now = 10_000;
    expect(isShareLinkValid({ revoked: false, expiresAt: null }, now)).toBe(
      true,
    );
    expect(isShareLinkValid({ revoked: false, expiresAt: 15_000 }, now)).toBe(
      true,
    );
    expect(getShareLinkStatus({ revoked: false, expiresAt: 10_000 }, now)).toBe(
      "expired",
    );
    expect(getShareLinkStatus({ revoked: true, expiresAt: null }, now)).toBe(
      "revoked",
    );
  });

  it("maps share roles to comment and edit capabilities", () => {
    expect(canShareRoleComment("view")).toBe(false);
    expect(canShareRoleComment("comment")).toBe(true);
    expect(canShareRoleComment("edit")).toBe(true);

    expect(canShareRoleEdit("view")).toBe(false);
    expect(canShareRoleEdit("comment")).toBe(false);
    expect(canShareRoleEdit("edit")).toBe(true);
  });

  it("builds clean guest share URLs", () => {
    expect(buildShareUrl("abc123", "https://aven.app/")).toBe(
      "https://aven.app/g/abc123",
    );
  });
});
