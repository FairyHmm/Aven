import type { Card } from "../../board/lib/types";

export interface SpaceCardEntry {
  boardId: string;
  boardName: string;
  columnId: string;
  columnName: string;
  card: Card;
}

export interface TextHighlight {
  text: string;
  matchStart: number;
  matchLength: number;
}

export interface SpaceSearchHit {
  boardId: string;
  boardName: string;
  columnId: string;
  columnName: string;
  card: Card;
  titleHighlight: TextHighlight;
  snippetHighlight: TextHighlight | null;
  score: number;
}

export interface SpaceSearchOptions {
  includeArchived?: boolean;
  limit?: number;
}

interface FoldedText {
  folded: string;
  indexMap: number[];
}

function foldChar(char: string): string {
  if (char === "đ") return "d";
  if (char === "Đ") return "D";
  return char.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function foldText(input: string): FoldedText {
  let folded = "";
  const indexMap: number[] = [];
  let offset = 0;

  for (const ch of input) {
    const clean = foldChar(ch).toLowerCase();
    for (const c of clean) {
      folded += c;
      indexMap.push(offset);
    }
    offset += ch.length;
  }

  return { folded, indexMap };
}

export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\[\[(?:[^\vert{}\]]+\Vert{})?([^\]]+)\]\]/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function findMatchRange(
  original: string,
  tokens: readonly string[],
  foldedTokens: readonly string[],
): { start: number; length: number } | null {
  const lower = original.toLowerCase();
  for (const token of tokens) {
    const idx = lower.indexOf(token);
    if (idx !== -1) {
      return { start: idx, length: token.length };
    }
  }

  const { folded, indexMap } = foldText(original);
  for (const token of foldedTokens) {
    const idx = folded.indexOf(token);
    if (idx !== -1) {
      const start = indexMap[idx] ?? 0;
      const endFoldedIdx = idx + token.length - 1;
      const lastOrigStart = indexMap[endFoldedIdx] ?? start;
      const charAtEnd = original.codePointAt(lastOrigStart);
      const endCharLen =
        charAtEnd !== undefined && charAtEnd > 0xffff ? 2 : 1;
      return {
        start,
        length: lastOrigStart + endCharLen - start,
      };
    }
  }

  return null;
}

function buildTitleHighlight(
  title: string,
  tokens: readonly string[],
  foldedTokens: readonly string[],
): TextHighlight {
  const range = findMatchRange(title, tokens, foldedTokens);
  if (range === null) {
    return { text: title, matchStart: 0, matchLength: 0 };
  }
  return {
    text: title,
    matchStart: range.start,
    matchLength: range.length,
  };
}

function buildSnippetHighlight(
  plainBody: string,
  tokens: readonly string[],
  foldedTokens: readonly string[],
): TextHighlight | null {
  if (plainBody === "") return null;
  const range = findMatchRange(plainBody, tokens, foldedTokens);
  if (range === null) return null;

  const before = 40;
  const after = 90;
  const rawStart = Math.max(0, range.start - before);
  const rawEnd = Math.min(plainBody.length, range.start + range.length + after);

  const prefix = rawStart > 0 ? "…" : "";
  const suffix = rawEnd < plainBody.length ? "…" : "";
  const slice = plainBody.slice(rawStart, rawEnd);

  return {
    text: `${prefix}${slice}${suffix}`,
    matchStart: prefix.length + (range.start - rawStart),
    matchLength: range.length,
  };
}

export function searchSpaceCards(
  entries: readonly SpaceCardEntry[],
  rawQuery: string,
  options: SpaceSearchOptions = {},
): SpaceSearchHit[] {
  const trimmed = rawQuery.trim();
  if (trimmed === "") return [];

  const tokens = trimmed
    .toLowerCase()
    .split(/\s+/)
    .filter(token => token !== "");
  const foldedTokens = tokens.map(token => foldText(token).folded);

  const includeArchived = options.includeArchived ?? false;
  const limit = options.limit ?? 30;
  const hits: SpaceSearchHit[] = [];

  for (const entry of entries) {
    if (!includeArchived && entry.card.archivedAt !== undefined) {
      continue;
    }

    const title = entry.card.title;
    const plainBody = stripMarkdown(entry.card.body);
    const combinedExact = `${title}\n${plainBody}`.toLowerCase();
    const combinedFolded = foldText(combinedExact).folded;

    const allMatched = foldedTokens.every(token =>
      combinedFolded.includes(token),
    );
    if (!allMatched) continue;

    const titleExact = title.toLowerCase();
    const titleFolded = foldText(title).folded;
    const bodyExact = plainBody.toLowerCase();
    const bodyFolded = foldText(plainBody).folded;

    let score = 0;
    for (let i = 0; i < tokens.length; i += 1) {
      const exactTok = tokens[i] ?? "";
      const foldedTok = foldedTokens[i] ?? "";

      if (exactTok !== "" && titleExact.includes(exactTok)) {
        score += 100;
        if (titleExact.startsWith(exactTok)) score += 25;
      } else if (foldedTok !== "" && titleFolded.includes(foldedTok)) {
        score += 70;
      }

      if (exactTok !== "" && bodyExact.includes(exactTok)) {
        score += 40;
      } else if (foldedTok !== "" && bodyFolded.includes(foldedTok)) {
        score += 25;
      }
    }

    hits.push({
      boardId: entry.boardId,
      boardName: entry.boardName,
      columnId: entry.columnId,
      columnName: entry.columnName,
      card: entry.card,
      titleHighlight: buildTitleHighlight(title, tokens, foldedTokens),
      snippetHighlight: buildSnippetHighlight(plainBody, tokens, foldedTokens),
      score,
    });
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.card.updatedAt - a.card.updatedAt;
  });

  return hits.slice(0, limit);
}
