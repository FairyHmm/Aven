import { Button, Group, Select, Stack } from "@mantine/core";
import { Link2 } from "lucide-react";
import { type FormEvent, useState } from "react";

import type { Board } from "../../space/lib/types";
import { isShareRole, isShareScope } from "../lib/shareLink";
import type { ShareRole, ShareScope } from "../lib/types";

const HOUR_MS = 60 * 60 * 1000;

function computeExpiresAt(choice: string): number | null {
  if (choice === "24h") return Date.now() + 24 * HOUR_MS;
  if (choice === "7d") return Date.now() + 7 * 24 * HOUR_MS;
  if (choice === "30d") return Date.now() + 30 * 24 * HOUR_MS;
  return null;
}

interface ShareCreateFormProps {
  boards: readonly Board[];
  creating: boolean;
  onCreate: (input: {
    scope: ShareScope;
    boardId: string | null;
    role: ShareRole;
    expiresAt: number | null;
  }) => Promise<void>;
}

export function ShareCreateForm({
  boards,
  creating,
  onCreate,
}: ShareCreateFormProps) {
  const [scope, setScope] = useState<ShareScope>("space");
  const [boardId, setBoardId] = useState<string | null>(boards[0]?.id ?? null);
  const [role, setRole] = useState<ShareRole>("view");
  const [expiry, setExpiry] = useState("never");

  const boardOptions = boards.map(item => ({
    value: item.id,
    label: item.name,
  }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const targetBoard =
      scope === "board" ? (boardId ?? boards[0]?.id ?? null) : null;
    if (scope === "board" && targetBoard === null) return;
    void onCreate({
      scope,
      boardId: targetBoard,
      role,
      expiresAt: computeExpiresAt(expiry),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="xs">
        <Group grow>
          <Select
            size="xs"
            label="Phạm vi"
            allowDeselect={false}
            data={[
              { value: "space", label: "Cả Space" },
              {
                value: "board",
                label: "Một Board (Tab)",
                disabled: boards.length === 0,
              },
            ]}
            value={scope}
            onChange={value => {
              if (isShareScope(value)) setScope(value);
            }}
          />

          {scope === "board" && (
            <Select
              size="xs"
              label="Chọn Board"
              allowDeselect={false}
              data={boardOptions}
              value={boardId ?? boards[0]?.id ?? null}
              onChange={setBoardId}
            />
          )}
        </Group>

        <Group grow align="flex-end">
          <Select
            size="xs"
            label="Quyền truy cập"
            allowDeselect={false}
            data={[
              { value: "view", label: "Chỉ xem" },
              { value: "comment", label: "Bình luận" },
              { value: "edit", label: "Chỉnh sửa" },
            ]}
            value={role}
            onChange={value => {
              if (isShareRole(value)) setRole(value);
            }}
          />

          <Select
            size="xs"
            label="Thời hạn"
            allowDeselect={false}
            data={[
              { value: "never", label: "Không hết hạn" },
              { value: "24h", label: "24 giờ" },
              { value: "7d", label: "7 ngày" },
              { value: "30d", label: "30 ngày" },
            ]}
            value={expiry}
            onChange={value => {
              if (value !== null) setExpiry(value);
            }}
          />

          <Button
            type="submit"
            size="xs"
            loading={creating}
            leftSection={<Link2 size={14} />}
          >
            Tạo link
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
