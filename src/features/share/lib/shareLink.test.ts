import { describe, expect, it } from "vitest";

import {
  buildShareUrl,
  canShareRoleComment,
  canShareRoleEdit,
  createShareToken,
  getShareLinkStatus,
  isShareLinkValid,
  linkReachesBoard,
  readShareScope,
} from "./shareLink";
import type { ShareLink } from "./types";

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

  it("reads the scope of stored links, including the old one-board kind", () => {
    expect(readShareScope({ scope: "space" })).toEqual({
      scope: "space",
      boardIds: [],
    });
    expect(
      readShareScope({ scope: "boards", boardIds: ["a", 3, "b"] }),
    ).toEqual({ scope: "boards", boardIds: ["a", "b"] });
    expect(readShareScope({ scope: "board", boardId: "a" })).toEqual({
      scope: "boards",
      boardIds: ["a"],
    });
    expect(readShareScope({ scope: "board" })).toBeUndefined();
    expect(readShareScope({ scope: "boards" })).toBeUndefined();
    expect(readShareScope({})).toBeUndefined();
  });

  it("says which boards a link reaches", () => {
    expect(linkReachesBoard({ scope: "space", boardIds: [] }, "x")).toBe(true);
    const some: Pick<ShareLink, "scope" | "boardIds"> = {
      scope: "boards",
      boardIds: ["a", "b"],
    };
    expect(linkReachesBoard(some, "b")).toBe(true);
    expect(linkReachesBoard(some, "c")).toBe(false);
  });
});
