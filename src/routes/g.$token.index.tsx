import { Text } from "@mantine/core";
import {
  createFileRoute,
  useNavigate,
  useParams,
} from "@tanstack/react-router";
import { useEffect } from "react";

import { useGuestAccessStore } from "../features/share/stores/guestAccessStore";

// A share link opens on the first board it reaches.
function GuestIndex() {
  const { token } = useParams({ from: "/g/$token/" });
  const first = useGuestAccessStore(state => state.boards[0]);
  const navigate = useNavigate();

  useEffect(() => {
    if (first !== undefined) {
      void navigate({
        to: "/g/$token/$boardId",
        params: { token, boardId: first.id },
        replace: true,
      });
    }
  }, [first, token, navigate]);

  if (first !== undefined) {
    return <Text c="dimmed">Loading…</Text>;
  }
  return (
    <Text c="dimmed" ta="center" py="xl">
      There are no boards in what was shared.
    </Text>
  );
}

export const Route = createFileRoute("/g/$token/")({
  component: GuestIndex,
});
