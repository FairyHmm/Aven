import { Group, Stack, Text } from "@mantine/core";
import { Eye, MessageSquare, Pencil } from "lucide-react";

import { BoardLink } from "../../space/components/BoardLink";
import { SpaceSearchTrigger } from "../../space/components/SpaceSearchTrigger";
import type { Board, Space } from "../../space/lib/types";
import type { ShareLink, ShareRole } from "../lib/types";

const ROLE: Record<ShareRole, { label: string; icon: typeof Eye }> = {
  view: { label: "Can view", icon: Eye },
  comment: { label: "Can comment", icon: MessageSquare },
  edit: { label: "Can edit", icon: Pencil },
};

const nothing = () => undefined;

// The sidebar of a shared space: the same search and board list a member
// sees, without what only members do (adding, renaming, members, sharing).
export function GuestSidebar({
  token,
  space,
  boards,
  link,
}: {
  token: string;
  space: Space;
  boards: Board[];
  link: ShareLink;
}) {
  const role = ROLE[link.role];
  const Icon = role.icon;
  return (
    <Stack w={{ base: "100%", sm: 200 }} gap="xs">
      <SpaceSearchTrigger space={space} boards={boards} guestToken={token} />

      <Group px="xs" mih={26}>
        <Text size="xs" fw={700} tt="uppercase" c="dimmed">
          Boards
        </Text>
      </Group>

      <Stack gap={4}>
        {boards.map(board => (
          <BoardLink
            key={board.id}
            spaceId={space.id}
            guestToken={token}
            board={board}
            canEdit={false}
            onRename={nothing}
            onDelete={nothing}
          />
        ))}
      </Stack>

      <Group
        gap={8}
        px="xs"
        pt="xs"
        wrap="nowrap"
        align="flex-start"
        c="dimmed"
      >
        <Icon size={14} style={{ marginTop: 2, flex: "none" }} />
        <Stack gap={0}>
          <Text size="xs" fw={600}>
            Shared with you
          </Text>
          <Text size="xs">{role.label}</Text>
        </Stack>
      </Group>
    </Stack>
  );
}
