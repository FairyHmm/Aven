import {
  Alert,
  Badge,
  Button,
  Center,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { useParams } from "@tanstack/react-router";
import { Lock, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { BoardView } from "../../board/components/BoardView";
import { useGuestLink } from "../hooks/useGuestLink";
import type { ShareRole } from "../lib/types";

const ROLE_LABELS: Record<ShareRole, { label: string; color: string }> = {
  view: { label: "Chỉ xem", color: "gray" },
  comment: { label: "Bình luận", color: "blue" },
  edit: { label: "Chỉnh sửa", color: "teal" },
};

export function GuestLinkPage() {
  const { token } = useParams({ from: "/g/$token" });
  const state = useGuestLink(token);
  const [selectedBoardId, setSelectedBoardId] = useState<string | undefined>();

  useEffect(() => {
    if (state.status === "ready") {
      setSelectedBoardId(state.boards[0]?.id);
    }
  }, [state]);

  if (state.status === "loading") {
    return (
      <Center h={260}>
        <Loader size="sm" />
      </Center>
    );
  }

  if (
    state.status === "not-found" ||
    state.status === "revoked" ||
    state.status === "expired"
  ) {
    const messages = {
      "not-found": "Liên kết chia sẻ không tồn tại hoặc đã bị xóa.",
      revoked: "Liên kết chia sẻ này đã bị chủ sở hữu thu hồi.",
      expired: "Liên kết chia sẻ này đã hết thời hạn truy cập.",
    };
    return (
      <Center p="xl">
        <Alert
          maw={460}
          color="orange"
          variant="light"
          title="Không thể truy cập"
          icon={<Lock size={18} />}
        >
          {messages[state.status]}
        </Alert>
      </Center>
    );
  }

  if (state.status === "error") {
    return (
      <Center p="xl">
        <Alert
          maw={460}
          color="red"
          variant="light"
          title="Lỗi tải dữ liệu"
          icon={<TriangleAlert size={18} />}
        >
          {state.message}
        </Alert>
      </Center>
    );
  }

  const { link, space, boards } = state;
  const activeBoard =
    boards.find(item => item.id === selectedBoardId) ?? boards[0];
  const roleBadge = ROLE_LABELS[link.role];

  return (
    <Stack gap="md" p="md">
      <Paper withBorder px="md" py="xs" radius="md">
        <Group justify="space-between" gap="sm" wrap="wrap">
          <Group gap="xs">
            <Text fw={600} size="sm">
              {space.name}
            </Text>
            <Badge size="xs" variant="light" color="indigo">
              {link.scope === "space"
                ? "Space được chia sẻ"
                : "Board được chia sẻ"}
            </Badge>
            <Badge size="xs" variant="light" color={roleBadge.color}>
              Quyền: {roleBadge.label}
            </Badge>
          </Group>

          {link.scope === "space" && boards.length > 1 && (
            <Group gap={6} wrap="wrap">
              {boards.map(board => (
                <Button
                  key={board.id}
                  size="compact-xs"
                  variant={board.id === activeBoard?.id ? "filled" : "subtle"}
                  onClick={() => {
                    setSelectedBoardId(board.id);
                  }}
                >
                  {board.name}
                </Button>
              ))}
            </Group>
          )}
        </Group>
      </Paper>

      {activeBoard === undefined ? (
        <Text c="dimmed" ta="center" py="xl">
          Không có board nào trong phạm vi chia sẻ.
        </Text>
      ) : (
        <BoardView
          spaceId={link.spaceId}
          boardId={activeBoard.id}
          name={activeBoard.name}
        />
      )}
    </Stack>
  );
}
