import {
  ActionIcon,
  Badge,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { Check, Copy, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  buildShareUrl,
  getShareLinkStatus,
  isShareRole,
} from "../lib/shareLink";
import type { ShareLink, ShareRole } from "../lib/types";

const ROLE_OPTIONS: { value: ShareRole; label: string }[] = [
  { value: "view", label: "Chỉ xem" },
  { value: "comment", label: "Bình luận" },
  { value: "edit", label: "Chỉnh sửa" },
];

interface ShareLinkRowProps {
  link: ShareLink;
  boardName: string | undefined;
  onChangeRole: (token: string, role: ShareRole) => void;
  onRevoke: (token: string) => void;
}

export function ShareLinkRow({
  link,
  boardName,
  onChangeRole,
  onRevoke,
}: ShareLinkRowProps) {
  const [copied, setCopied] = useState(false);
  const status = getShareLinkStatus(link);
  const active = status === "valid";
  const url = buildShareUrl(link.token, window.location.origin);

  const handleCopy = () => {
    void navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  const scopeLabel =
    link.scope === "space"
      ? "Cả Space"
      : `Board: ${boardName ?? link.boardId ?? "Unknown"}`;

  const expiryText =
    link.expiresAt === null
      ? "Không hết hạn"
      : `Hết hạn: ${new Date(link.expiresAt).toLocaleDateString("vi-VN")}`;

  return (
    <Paper withBorder p="xs" radius="sm" opacity={active ? 1 : 0.6}>
      <Group justify="space-between" gap="xs" wrap="nowrap">
        <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
          <Group gap={6}>
            <Badge size="xs" variant="light">
              {scopeLabel}
            </Badge>
            {status === "revoked" && (
              <Badge size="xs" color="red" variant="light">
                Đã thu hồi
              </Badge>
            )}
            {status === "expired" && (
              <Badge size="xs" color="orange" variant="light">
                Hết hạn
              </Badge>
            )}
          </Group>
          <Text size="xs" c="dimmed" truncate>
            {url}
          </Text>
          <Text size="xs" c="dimmed">
            {expiryText}
          </Text>
        </Stack>

        <Group gap={6} wrap="nowrap">
          <Select
            size="xs"
            w={115}
            data={ROLE_OPTIONS}
            value={link.role}
            disabled={!active}
            allowDeselect={false}
            onChange={value => {
              if (isShareRole(value)) onChangeRole(link.token, value);
            }}
          />
          <Tooltip label={copied ? "Đã sao chép" : "Sao chép link"}>
            <ActionIcon
              size="sm"
              variant="subtle"
              disabled={!active}
              aria-label="Copy share link"
              onClick={handleCopy}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </ActionIcon>
          </Tooltip>
          {active && (
            <Tooltip label="Thu hồi link">
              <ActionIcon
                size="sm"
                variant="subtle"
                color="red"
                aria-label="Revoke share link"
                onClick={() => {
                  onRevoke(link.token);
                }}
              >
                <Trash2 size={14} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
      </Group>
    </Paper>
  );
}
