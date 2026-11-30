import type {
  CreateShareLinkInput,
  ShareLink,
  ShareRole,
} from "../../lib/types";

export interface ShareStorage {
  create: (input: CreateShareLinkInput) => Promise<ShareLink>;
  get: (token: string) => Promise<ShareLink | undefined>;
  listBySpace: (spaceId: string) => Promise<ShareLink[]>;
  revoke: (token: string) => Promise<void>;
  updateRole: (token: string, role: ShareRole) => Promise<void>;
}
