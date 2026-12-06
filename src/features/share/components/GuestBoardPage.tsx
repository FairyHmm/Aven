import { Text } from "@mantine/core";
import { useParams } from "@tanstack/react-router";

import { BoardView } from "../../board/components/BoardView";
import { useGuestAccessStore } from "../stores/guestAccessStore";

// Board route of a share link: the board a member would see, at the access
// the link gives.
export function GuestBoardPage() {
  const { boardId } = useParams({ from: "/g/$token/$boardId" });
  const spaceId = useGuestAccessStore(state => state.link?.spaceId);
  const board = useGuestAccessStore(state =>
    state.boards.find(item => item.id === boardId),
  );

  if (spaceId === undefined || board === undefined) {
    return <Text c="dimmed">Board not found.</Text>;
  }

  return <BoardView spaceId={spaceId} boardId={boardId} name={board.name} />;
}
