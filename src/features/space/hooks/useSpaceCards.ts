import { useCallback, useEffect, useState } from "react";

import { boardStorage } from "../../board/stores/storage";
import type { SpaceCardEntry } from "../lib/spaceSearch";
import type { Board } from "../lib/types";

interface UseSpaceCardsState {
  entries: SpaceCardEntry[];
  loading: boolean;
  error: string | null;
}

export function useSpaceCards(
  spaceId: string,
  boards: readonly Board[],
  enabled: boolean,
) {
  const [state, setState] = useState<UseSpaceCardsState>({
    entries: [],
    loading: false,
    error: null,
  });
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => {
    setTick(value => value + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    setState(prev => ({ ...prev, loading: true, error: null }));

    void Promise.all(
      boards.map(async board => {
        const data = await boardStorage.load({
          spaceId,
          boardId: board.id,
        });
        if (data === undefined) return [];

        const columnNames = new Map(
          data.columns.map(col => [col.id, col.name] as const),
        );

        return data.cards.map(
          (card): SpaceCardEntry => ({
            boardId: board.id,
            boardName: board.name,
            columnId: card.columnId,
            columnName: columnNames.get(card.columnId) ?? "Untitled",
            card,
          }),
        );
      }),
    )
      .then(groups => {
        if (cancelled) return;
        setState({
          entries: groups.flat(),
          loading: false,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({
          entries: [],
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách thẻ trong space.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [spaceId, boards, enabled, tick]);

  return { ...state, reload };
}
