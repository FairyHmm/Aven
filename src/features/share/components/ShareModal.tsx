import { Divider, Loader, Modal, ScrollArea, Stack, Text } from "@mantine/core";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "../../auth/hooks/useAuth";
import type { Board, Space } from "../../space/lib/types";
import { buildShareUrl } from "../lib/shareLink";
import type { ShareLink, ShareRole, ShareScope } from "../lib/types";
import { shareStorage } from "../stores/storage";
import { ShareCreateForm } from "./ShareCreateForm";
import { ShareLinkRow } from "./ShareLinkRow";

interface ShareModalProps {
  space: Space;
  boards: readonly Board[];
  opened: boolean;
  onClose: () => void;
}

export function ShareModal({
  space,
  boards,
  opened,
  onClose,
}: ShareModalProps) {
  const { user } = useAuth();
  const [links, setLinks] = useState<ShareLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const boardNames = useMemo(
    () => new Map(boards.map(item => [item.id, item.name] as const)),
    [boards],
  );

  useEffect(() => {
    if (!opened) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);

    void shareStorage
      .listBySpace(space.id)
      .then(list => {
        if (!cancelled) setLinks(list);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Couldn’t load the links.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [space.id, opened]);

  const handleCreate = async (input: {
    scope: ShareScope;
    boardIds: string[];
    role: ShareRole;
    expiresAt: number | null;
  }) => {
    setCreating(true);
    setError(null);
    try {
      const created = await shareStorage.create({
        spaceId: space.id,
        scope: input.scope,
        boardIds: input.boardIds,
        role: input.role,
        expiresAt: input.expiresAt,
        createdBy: user?.uid ?? "",
      });
      setLinks(prev => [created, ...prev]);
      const url = buildShareUrl(created.token, window.location.origin);
      void navigator.clipboard.writeText(url).catch(() => undefined);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Couldn’t create the link.",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleChangeRole = (token: string, role: ShareRole) => {
    setLinks(prev =>
      prev.map(item => (item.token === token ? { ...item, role } : item)),
    );
    void shareStorage.updateRole(token, role).catch((err: unknown) => {
      setError(
        err instanceof Error ? err.message : "Couldn’t change the access.",
      );
    });
  };

  const handleRevoke = (token: string) => {
    setLinks(prev =>
      prev.map(item =>
        item.token === token ? { ...item, revoked: true } : item,
      ),
    );
    void shareStorage.revoke(token).catch((err: unknown) => {
      setError(
        err instanceof Error ? err.message : "Couldn’t revoke the link.",
      );
    });
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="lg"
      title={`Share “${space.name}”`}
    >
      <Stack gap="md">
        <ShareCreateForm
          boards={boards}
          creating={creating}
          onCreate={handleCreate}
        />

        {error !== null && (
          <Text size="xs" c="red">
            {error}
          </Text>
        )}

        <Divider label={`Links (${links.length})`} />

        {loading ? (
          <Loader size="sm" mx="auto" />
        ) : links.length === 0 ? (
          <Text size="xs" c="dimmed" ta="center" py="sm">
            No share links for this space yet.
          </Text>
        ) : (
          <ScrollArea.Autosize mah={280}>
            <Stack gap="xs">
              {links.map(link => (
                <ShareLinkRow
                  key={link.token}
                  link={link}
                  boardNames={link.boardIds.map(
                    id => boardNames.get(id) ?? "Deleted board",
                  )}
                  coversAll={
                    link.scope === "space" ||
                    boards.every(board => link.boardIds.includes(board.id))
                  }
                  onChangeRole={handleChangeRole}
                  onRevoke={handleRevoke}
                />
              ))}
            </Stack>
          </ScrollArea.Autosize>
        )}
      </Stack>
    </Modal>
  );
}
