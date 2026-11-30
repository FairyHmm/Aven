import { describe, expect, it } from "vitest";

import type { Card } from "../../board/lib/types";
import {
  type SpaceCardEntry,
  searchSpaceCards,
  stripMarkdown,
} from "./spaceSearch";

function makeCard(overrides: Partial<Card>): Card {
  return {
    id: "c1",
    columnId: "col1",
    title: "Untitled",
    props: {},
    body: "",
    order: "a0",
    createdAt: 1000,
    updatedAt: 1000,
    ...overrides,
  };
}

function makeEntry(
  card: Card,
  boardId = "b1",
  boardName = "Tổng quan",
): SpaceCardEntry {
  return {
    boardId,
    boardName,
    columnId: card.columnId,
    columnName: "Todo",
    card,
  };
}

describe("stripMarkdown", () => {
  it("removes common markdown syntax while preserving readable text", () => {
    const raw = "## Kế hoạch\nXem **tài liệu** tại [[Spec Aven]] và `code`";
    expect(stripMarkdown(raw)).toBe(
      "Kế hoạch Xem tài liệu tại Spec Aven và code",
    );
  });
});

describe("searchSpaceCards", () => {
  const entries: SpaceCardEntry[] = [
    makeEntry(
      makeCard({
        id: "c-body",
        title: "Ghi chú họp tuần",
        body: "Thảo luận về kiến trúc tìm kiếm toàn văn trong Space.",
        updatedAt: 2000,
      }),
      "b1",
      "Sprint 1",
    ),
    makeEntry(
      makeCard({
        id: "c-title",
        title: "Tìm kiếm toàn văn",
        body: "Chi tiết triển khai client-side filter.",
        updatedAt: 1500,
      }),
      "b2",
      "Backlog",
    ),
    makeEntry(
      makeCard({
        id: "c-archived",
        title: "Tìm kiếm bản nháp cũ",
        body: "Đã lưu trữ",
        archivedAt: 3000,
      }),
      "b2",
      "Backlog",
    ),
  ];

  it("returns empty array when query is blank", () => {
    expect(searchSpaceCards(entries, "   ")).toEqual([]);
  });

  it("ranks title matches higher than body-only matches", () => {
    const results = searchSpaceCards(entries, "tìm kiếm");
    expect(results.map(item => item.card.id)).toEqual(["c-title", "c-body"]);
    expect(results[1]?.snippetHighlight?.text).toContain("tìm kiếm");
  });

  it("supports accent-insensitive Vietnamese search", () => {
    const results = searchSpaceCards(entries, "kien truc tim kiem");
    expect(results).toHaveLength(1);
    expect(results[0]?.card.id).toBe("c-body");
    expect(results[0]?.snippetHighlight).not.toBeNull();
  });

  it("excludes archived cards unless includeArchived is true", () => {
    const withoutArchived = searchSpaceCards(entries, "nháp cũ");
    expect(withoutArchived).toEqual([]);

    const withArchived = searchSpaceCards(entries, "nháp cũ", {
      includeArchived: true,
    });
    expect(withArchived.map(item => item.card.id)).toEqual(["c-archived"]);
  });
});
