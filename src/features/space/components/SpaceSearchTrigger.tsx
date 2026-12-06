import { Button, Kbd } from "@mantine/core";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import type { Board, Space } from "../lib/types";
import { SpaceSearchModal } from "./SpaceSearchModal";

export function SpaceSearchTrigger({
  space,
  boards,
  guestToken,
}: {
  space: Space;
  boards: readonly Board[];
  guestToken?: string | undefined;
}) {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpened(prev => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <>
      <Button
        variant="default"
        size="xs"
        justify="space-between"
        leftSection={<Search size={14} />}
        rightSection={<Kbd size="xs">Ctrl K</Kbd>}
        onClick={() => {
          setOpened(true);
        }}
      >
        Search
      </Button>
      <SpaceSearchModal
        space={space}
        boards={boards}
        guestToken={guestToken}
        opened={opened}
        onClose={() => {
          setOpened(false);
        }}
      />
    </>
  );
}
