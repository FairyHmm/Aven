export type ShareRole = "view" | "comment" | "edit";
// "space": every board of the space, including ones added later.
// "boards": only the boards listed in boardIds.
export type ShareScope = "space" | "boards";

export interface ShareLink {
  token: string;
  spaceId: string;
  scope: ShareScope;
  boardIds: string[];
  role: ShareRole;
  createdBy: string;
  createdAt: number;
  expiresAt: number | null;
  revoked: boolean;
}

export interface CreateShareLinkInput {
  spaceId: string;
  scope: ShareScope;
  boardIds: string[];
  role: ShareRole;
  createdBy: string;
  expiresAt: number | null;
}

export type ShareLinkStatus = "valid" | "revoked" | "expired";
