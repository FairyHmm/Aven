import { createFileRoute } from "@tanstack/react-router";

import { GuestBoardPage } from "../features/share/components/GuestBoardPage";

export const Route = createFileRoute("/g/$token/$boardId")({
  component: GuestBoardPage,
});
