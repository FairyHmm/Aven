import { describe, expect, it } from "vitest";

import {
  type CardComment,
  isCommentAuthor,
  normalizeCommentBody,
  sortComments,
} from "./comments";

describe("card comments helpers", () => {
  it("trims whitespace around comment bodies", () => {
    expect(normalizeCommentBody("  Góp ý phần API \n")).toBe("Góp ý phần API");
  });

  it("sorts comments chronologically without mutating input", () => {
    const list: CardComment[] = [
      {
        id: "b",
        cardId: "c1",
        authorId: "u1",
        authorName: "An",
        body: "Sau",
        createdAt: 200,
      },
      {
        id: "a",
        cardId: "c1",
        authorId: "u2",
        authorName: "Bình",
        body: "Trước",
        createdAt: 100,
      },
    ];
    const sorted = sortComments(list);
    expect(sorted.map(item => item.id)).toEqual(["a", "b"]);
    expect(list.map(item => item.id)).toEqual(["b", "a"]);
  });

  it("checks comment authorship safely", () => {
    expect(isCommentAuthor({ authorId: "u1" }, "u1")).toBe(true);
    expect(isCommentAuthor({ authorId: "u1" }, "u2")).toBe(false);
    expect(isCommentAuthor({ authorId: "" }, "")).toBe(false);
    expect(isCommentAuthor({ authorId: "u1" }, undefined)).toBe(false);
  });
});
