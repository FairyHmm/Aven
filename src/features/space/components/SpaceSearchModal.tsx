import {
  Checkbox,
  Group,
  Kbd,
  Loader,
  Modal,
  ScrollArea,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { type KeyboardEvent, useEffect, useMemo, useState } from "react";

import { useSpaceCards } from "../hooks/useSpaceCards";
import { type SpaceSearchHit, searchSpaceCards } from "../lib/spaceSearch";
import type { Board, Space } from "../lib/types";
import { SpaceSearchHitRow } from "./SpaceSearchHitRow";

interface SpaceSearchModalProps {
  space: Space;
  boards: readonly Board[];
  // Set when the space is reached through a share link.
  guestToken?: string | undefined;
  opened: boolean;
  onClose: () => void;
}

export function SpaceSearchModal({
  space,
  boards,
  guestToken,
  opened,
  onClose,
}: SpaceSearchModalProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const { entries, loading, error } = useSpaceCards(space.id, boards, opened);
  const hits = useMemo(
    () => searchSpaceCards(entries, query, { includeArchived }),
    [entries, query, includeArchived],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, includeArchived, opened]);

  useEffect(() => {
    if (!opened) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [opened]);

  const handleSelect = (hit: SpaceSearchHit) => {
    onClose();
    if (guestToken === undefined) {
      void navigate({
        to: "/s/$spaceId/$boardId",
        params: { spaceId: space.id, boardId: hit.boardId },
      });
    } else {
      void navigate({
        to: "/g/$token/$boardId",
        params: { token: guestToken, boardId: hit.boardId },
      });
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (hits.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex(prev => (prev + 1) % hits.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(prev => (prev - 1 + hits.length) % hits.length);
    } else if (event.key === "Enter") {
      const selected = hits[activeIndex];
      if (selected !== undefined) {
        event.preventDefault();
        handleSelect(selected);
      }
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="lg"
      padding="md"
      withCloseButton={false}
      aria-label="Search in space"
    >
      <Stack gap="xs">
        <TextInput
          placeholder={`Search ${space.name}…`}
          leftSection={<Search size={16} />}
          rightSection={
            loading ? <Loader size={14} /> : <Kbd size="xs">Esc</Kbd>
          }
          value={query}
          onChange={event => {
            setQuery(event.currentTarget.value);
          }}
          onKeyDown={handleKeyDown}
          autoFocus
        />

        <Group justify="space-between" px={2}>
          <Checkbox
            size="xs"
            label="Include archived cards"
            checked={includeArchived}
            onChange={event => {
              setIncludeArchived(event.currentTarget.checked);
            }}
          />
          {query.trim() !== "" && !loading && (
            <Text size="xs" c="dimmed">
              {hits.length} {hits.length === 1 ? "result" : "results"}
            </Text>
          )}
        </Group>

        {error !== null && (
          <Text size="xs" c="red" px={4}>
            {error}
          </Text>
        )}

        {query.trim() === "" ? (
          <Text size="xs" c="dimmed" ta="center" py="md">
            Type to search the {boards.length}{" "}
            {boards.length === 1 ? "board" : "boards"} in this space.
          </Text>
        ) : hits.length === 0 && !loading ? (
          <Text size="xs" c="dimmed" ta="center" py="md">
            No cards match “{query.trim()}”.
          </Text>
        ) : (
          <ScrollArea.Autosize mah={360}>
            <Stack gap={4}>
              {hits.map((hit, idx) => (
                <SpaceSearchHitRow
                  key={`${hit.boardId}:${hit.card.id}`}
                  hit={hit}
                  active={idx === activeIndex}
                  onHover={() => {
                    setActiveIndex(idx);
                  }}
                  onSelect={() => {
                    handleSelect(hit);
                  }}
                />
              ))}
            </Stack>
          </ScrollArea.Autosize>
        )}
      </Stack>
    </Modal>
  );
}
