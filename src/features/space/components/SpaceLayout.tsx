import { Text } from "@mantine/core";
import { useParams } from "@tanstack/react-router";

import { useSpace } from "../hooks/useSpaces";
import { SpaceShell } from "./SpaceShell";
import { SpaceSidebar } from "./SpaceSidebar";

// Space layout of a member: the shell around the space's own sidebar.
export function SpaceLayout() {
  const { spaceId } = useParams({ from: "/s/$spaceId" });
  const { space, loading } = useSpace(spaceId);

  if (space === undefined) {
    return (
      <Text c="dimmed">{loading ? "Loading space…" : "Space not found."}</Text>
    );
  }

  return (
    <SpaceShell title={space.name} sidebar={<SpaceSidebar space={space} />} />
  );
}
