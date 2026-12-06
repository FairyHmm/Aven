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
  { value: "view", label: "Can view" },
  { value: "comment", label: "Can comment" },
  { value: "edit", label: "Can edit" },
];

interface ShareLinkRowProps {
  link: ShareLink;
  // Names of the boards the link reaches (empty for a whole-space link).
  boardNames: string[];
  // The link reaches every board the space has now (or any it gets later).
  coversAll: boolean;
  onChangeRole: (token: string, role: ShareRole) => void;
  onRevoke: (token: string) => void;
}

export function ShareLinkRow({
  link,
  boardNames,
  coversAll,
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

  const scopeLabel = coversAll
    ? "All boards"
    : boardNames.length === 1
      ? `Board: ${boardNames[0] ?? "Unknown"}`
      : `${link.boardIds.length} boards`;

  const expiryText =
    link.expiresAt === null
      ? "Never expires"
      : `Expires ${new Date(link.expiresAt).toLocaleDateString("en-GB")}`;

  return (
    <Paper withBorder p="xs" radius="sm" opacity={active ? 1 : 0.6}>
      <Group justify="space-between" gap="xs" wrap="nowrap">
        <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
          <Group gap={6}>
            <Badge
              size="xs"
              variant="light"
              title={boardNames.length > 1 ? boardNames.join(", ") : undefined}
            >
              {scopeLabel}
            </Badge>
            {status === "revoked" && (
              <Badge size="xs" color="red" variant="light">
                Revoked
              </Badge>
            )}
            {status === "expired" && (
              <Badge size="xs" color="orange" variant="light">
                Expired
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
          <Tooltip label={copied ? "Copied" : "Copy link"}>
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
            <Tooltip label="Revoke link">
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
