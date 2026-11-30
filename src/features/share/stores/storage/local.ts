import {
  createShareToken,
  isShareRole,
  isShareScope,
} from "../../lib/shareLink";
import type { ShareLink } from "../../lib/types";
import type { ShareStorage } from "./types";

const STORAGE_KEY = "aven:share-links";

const isUnknownArray = (value: unknown): value is readonly unknown[] =>
  Array.isArray(value);

function readAll(): ShareLink[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isUnknownArray(parsed)) return [];
    const out: ShareLink[] = [];
    for (const item of parsed) {
      if (typeof item !== "object" || item === null) continue;
      const rec = Object.fromEntries(Object.entries(item));
      if (
        typeof rec.token !== "string" ||
        typeof rec.spaceId !== "string" ||
        !isShareScope(rec.scope) ||
        !isShareRole(rec.role)
      ) {
        continue;
      }
      out.push({
        token: rec.token,
        spaceId: rec.spaceId,
        scope: rec.scope,
        boardId: typeof rec.boardId === "string" ? rec.boardId : null,
        role: rec.role,
        createdBy: typeof rec.createdBy === "string" ? rec.createdBy : "",
        createdAt: typeof rec.createdAt === "number" ? rec.createdAt : 0,
        expiresAt: typeof rec.expiresAt === "number" ? rec.expiresAt : null,
        revoked: rec.revoked === true,
      });
    }
    return out;
  } catch {
    return [];
  }
}

function writeAll(links: readonly ShareLink[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

export const localShareStorage: ShareStorage = {
  create: input => {
    const link: ShareLink = {
      token: createShareToken(),
      spaceId: input.spaceId,
      scope: input.scope,
      boardId: input.scope === "board" ? input.boardId : null,
      role: input.role,
      createdBy: input.createdBy,
      createdAt: Date.now(),
      expiresAt: input.expiresAt,
      revoked: false,
    };
    writeAll([link, ...readAll()]);
    return Promise.resolve(link);
  },

  get: token => Promise.resolve(readAll().find(item => item.token === token)),

  listBySpace: spaceId =>
    Promise.resolve(
      readAll()
        .filter(item => item.spaceId === spaceId)
        .sort((a, b) => b.createdAt - a.createdAt),
    ),

  revoke: token => {
    writeAll(
      readAll().map(item =>
        item.token === token ? { ...item, revoked: true } : item,
      ),
    );
    return Promise.resolve();
  },

  updateRole: (token, role) => {
    writeAll(
      readAll().map(item => (item.token === token ? { ...item, role } : item)),
    );
    return Promise.resolve();
  },
};
