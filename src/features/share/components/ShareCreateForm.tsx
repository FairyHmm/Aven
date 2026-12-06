import {
  Button,
  Checkbox,
  Group,
  ScrollArea,
  Select,
  Stack,
  Switch,
} from "@mantine/core";
import { Link2 } from "lucide-react";
import { type FormEvent, useState } from "react";

import type { Board } from "../../space/lib/types";
import { isShareRole } from "../lib/shareLink";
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
    boardIds: string[];
    role: ShareRole;
    expiresAt: number | null;
  }) => Promise<void>;
}

export function ShareCreateForm({
  boards,
  creating,
  onCreate,
}: ShareCreateFormProps) {
  // "All boards" follows the space (boards added later come with it). Turning
  // it off lists the boards to pick from, every one ticked to begin with.
  const [all, setAll] = useState(true);
  const [chosen, setChosen] = useState<string[]>(() =>
    boards.map(item => item.id),
  );
  const [role, setRole] = useState<ShareRole>("view");
  const [expiry, setExpiry] = useState("never");

  const incomplete = !all && chosen.length === 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (incomplete) return;
    void onCreate({
      scope: all ? "space" : "boards",
      boardIds: all ? [] : chosen,
      role,
      expiresAt: computeExpiresAt(expiry),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="xs">
        <Switch
          size="xs"
          label="All boards"
          checked={all}
          onChange={event => {
            setAll(event.currentTarget.checked);
          }}
        />
        {!all && (
          <ScrollArea.Autosize mah={116} type="auto" offsetScrollbars>
            <Checkbox.Group value={chosen} onChange={setChosen}>
              <Stack gap={4} pl={2}>
                {boards.map(board => (
                  <Checkbox
                    key={board.id}
                    size="xs"
                    value={board.id}
                    label={board.name}
                  />
                ))}
              </Stack>
            </Checkbox.Group>
          </ScrollArea.Autosize>
        )}

        <Group grow align="flex-end">
          <Select
            size="xs"
            label="Access"
            allowDeselect={false}
            data={[
              { value: "view", label: "Can view" },
              { value: "comment", label: "Can comment" },
              { value: "edit", label: "Can edit" },
            ]}
            value={role}
            onChange={value => {
              if (isShareRole(value)) setRole(value);
            }}
          />

          <Select
            size="xs"
            label="Expires"
            allowDeselect={false}
            data={[
              { value: "never", label: "Never" },
              { value: "24h", label: "In 24 hours" },
              { value: "7d", label: "In 7 days" },
              { value: "30d", label: "In 30 days" },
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
            disabled={incomplete}
            leftSection={<Link2 size={14} />}
          >
            Create link
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
