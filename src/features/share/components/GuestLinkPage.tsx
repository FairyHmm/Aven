import { Alert, Center, Loader } from "@mantine/core";
import { useParams } from "@tanstack/react-router";
import { Lock, TriangleAlert } from "lucide-react";

import { SpaceShell } from "../../space/components/SpaceShell";
import { useGuestLink } from "../hooks/useGuestLink";
import { GuestSidebar } from "./GuestSidebar";

const CLOSED = {
  "not-found": "This share link doesn’t exist, or it was deleted.",
  revoked: "The owner has revoked this share link.",
  expired: "This share link has expired.",
} as const;

// What opens when someone follows a share link: the same space frame a member
// gets (boards beside the board, the same header and motion), limited to what
// the link allows. Boards are routes below it, as they are for a member.
export function GuestLinkPage() {
  const { token } = useParams({ from: "/g/$token" });
  const state = useGuestLink(token);

  if (state.status === "loading") {
    return (
      <Center h={260}>
        <Loader size="sm" />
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
          title="Couldn’t open the link"
          icon={<TriangleAlert size={18} />}
        >
          {state.message}
        </Alert>
      </Center>
    );
  }

  if (state.status !== "ready") {
    return (
      <Center p="xl">
        <Alert
          maw={460}
          color="orange"
          variant="light"
          title="This link doesn’t work"
          icon={<Lock size={18} />}
        >
          {CLOSED[state.status]}
        </Alert>
      </Center>
    );
  }

  return (
    <SpaceShell
      title={state.space.name}
      sidebar={
        <GuestSidebar
          token={token}
          space={state.space}
          boards={state.boards}
          link={state.link}
        />
      }
    />
  );
}
