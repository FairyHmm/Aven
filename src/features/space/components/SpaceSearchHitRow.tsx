import { Badge, Group, Text, UnstyledButton } from "@mantine/core";
import { FileText } from "lucide-react";

import type { SpaceSearchHit, TextHighlight } from "../lib/spaceSearch";

import classes from "./spaceSearch.module.css";

function HighlightedText({ highlight }: { highlight: TextHighlight }) {
  const { text, matchStart, matchLength } = highlight;
  if (matchLength <= 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, matchStart)}
      <mark className={classes.mark}>
        {text.slice(matchStart, matchStart + matchLength)}
      </mark>
      {text.slice(matchStart + matchLength)}
    </>
  );
}

interface SpaceSearchHitRowProps {
  hit: SpaceSearchHit;
  active: boolean;
  onHover: () => void;
  onSelect: () => void;
}

export function SpaceSearchHitRow({
  hit,
  active,
  onHover,
  onSelect,
}: SpaceSearchHitRowProps) {
  const rowClass = active ? `${classes.hit} ${classes.hitActive}` : classes.hit;

  return (
    <UnstyledButton
      className={rowClass}
      onMouseEnter={onHover}
      onClick={onSelect}
    >
      <Group justify="space-between" gap="xs" wrap="nowrap">
        <Group gap={6} wrap="nowrap" style={{ minWidth: 0 }}>
          <FileText size={14} style={{ flexShrink: 0 }} />
          <Text size="sm" fw={600} truncate>
            <HighlightedText highlight={hit.titleHighlight} />
          </Text>
        </Group>
        <Group gap={4} wrap="nowrap" style={{ flexShrink: 0 }}>
          <Badge size="xs" variant="light">
            {hit.boardName}
          </Badge>
          <Badge size="xs" variant="outline" color="gray">
            {hit.columnName}
          </Badge>
          {hit.card.archivedAt !== undefined && (
            <Badge size="xs" variant="light" color="yellow">
              Archived
            </Badge>
          )}
        </Group>
      </Group>

      {hit.snippetHighlight !== null && (
        <Text size="xs" c="dimmed" lineClamp={2} mt={4}>
          <HighlightedText highlight={hit.snippetHighlight} />
        </Text>
      )}
    </UnstyledButton>
  );
}
