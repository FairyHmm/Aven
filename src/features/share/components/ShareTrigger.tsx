import { Button } from "@mantine/core";
import { Share2 } from "lucide-react";
import { useState } from "react";

import type { Board, Space } from "../../space/lib/types";
import { ShareModal } from "./ShareModal";

export function ShareTrigger({
  space,
  boards,
}: {
  space: Space;
  boards: readonly Board[];
}) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Button
        variant="subtle"
        color="gray"
        size="xs"
        justify="flex-start"
        leftSection={<Share2 size={14} />}
        onClick={() => {
          setOpened(true);
        }}
      >
        Share links
      </Button>
      <ShareModal
        space={space}
        boards={boards}
        opened={opened}
        onClose={() => {
          setOpened(false);
        }}
      />
    </>
  );
}
