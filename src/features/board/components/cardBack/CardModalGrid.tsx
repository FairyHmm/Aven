import type { ReactNode } from "react";

import { CardCommentsPanel } from "./CardCommentsPanel";

import classes from "./cardComments.module.css";

export function CardModalGrid({
  cardId,
  children,
}: {
  cardId: string;
  children: ReactNode;
}) {
  return (
    <div className={classes.layout}>
      <div className={classes.main}>{children}</div>
      <CardCommentsPanel cardId={cardId} />
    </div>
  );
}
