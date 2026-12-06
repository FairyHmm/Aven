import { Box, Drawer, Group } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { Outlet, useLocation } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";

import { CrossFade } from "../../board/components/CrossFade";
import { NARROW, useBoardsDrawer } from "../stores/boardsDrawerStore";

// The frame of a space: the boards plus the board surface. Beside each other
// on a wide screen; on a narrow one the boards open as a drawer from the
// header, so the board gets the whole width. A member's space and a shared
// link's space both sit in it, so they look and move the same; routes hand it
// the sidebar and the outlet.
export function SpaceShell({
  title,
  sidebar,
}: {
  title: string;
  sidebar: ReactNode;
}) {
  const narrow = useMediaQuery(NARROW, false, {
    getInitialValueInEffect: false,
  });
  const opened = useBoardsDrawer(state => state.opened);
  const setOpened = useBoardsDrawer(state => state.setOpened);
  const pathname = useLocation({ select: location => location.pathname });

  // Choosing a board (or leaving the space) puts the drawer away.
  useEffect(() => {
    setOpened(false);
  }, [pathname, setOpened]);

  const surface = (
    <Box style={{ flex: 1, minWidth: 0 }}>
      <CrossFade>
        <Outlet />
      </CrossFade>
    </Box>
  );

  if (narrow) {
    return (
      <>
        <Drawer
          opened={opened}
          onClose={() => {
            setOpened(false);
          }}
          title={title}
          size="min(320px, 85vw)"
        >
          {sidebar}
        </Drawer>
        {surface}
      </>
    );
  }

  return (
    <Group align="flex-start" gap="lg" wrap="nowrap">
      {sidebar}
      {surface}
    </Group>
  );
}
