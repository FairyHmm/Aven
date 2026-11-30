export type ShareRole = "view" | "comment" | "edit";
export type ShareScope = "space" | "board";

export interface ShareLink {
  token: string;
  spaceId: string;
  scope: ShareScope;
  boardId: string | null;
  role: ShareRole;
  createdBy: string;
  createdAt: number;
  expiresAt: number | null;
  revoked: boolean;
}

export interface CreateShareLinkInput {
  spaceId: string;
  scope: ShareScope;
  boardId: string | null;
  role: ShareRole;
  createdBy: string;
  expiresAt: number | null;
}

export type ShareLinkStatus = "valid" | "revoked" | "expired";
