import {
  canShareRoleComment,
  linkReachesBoard,
} from "../../share/lib/shareLink";
import { useGuestAccessStore } from "../../share/stores/guestAccessStore";
import { useBoardStore } from "../stores/boardStore";

export function useCanComment(): boolean {
  const canEdit = useBoardStore(state => state.canEdit);
  const ref = useBoardStore(state => state.ref);
  const guestLink = useGuestAccessStore(state => state.link);

  if (
    guestLink !== undefined &&
    ref !== undefined &&
    guestLink.spaceId === ref.spaceId
  ) {
    if (!linkReachesBoard(guestLink, ref.boardId)) {
      return false;
    }
    return canShareRoleComment(guestLink.role);
  }

  return canEdit;
}
