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
    .replace(/\[\[([^\]]+)\]\]/g, (_, inner: string) => {
      const parts = inner.split("|");
      return parts[parts.length - 1] ?? inner;
    })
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
    if (idx !== -1) return { start: idx, length: token.length };
  }
  const { folded, indexMap } = foldText(original);
  for (const token of foldedTokens) {
    const idx = folded.indexOf(token);
    if (idx !== -1) {
      const start = indexMap[idx] ?? 0;
      const lastOrig = indexMap[idx + token.length - 1] ?? start;
      const cp = original.codePointAt(lastOrig);
      const len = cp !== undefined && cp > 0xffff ? 2 : 1;
      return { start, length: lastOrig + len - start };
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
  return range === null
    ? { text: title, matchStart: 0, matchLength: 0 }
    : { text: title, matchStart: range.start, matchLength: range.length };
}

function buildSnippetHighlight(
  plainBody: string,
  tokens: readonly string[],
  foldedTokens: readonly string[],
): TextHighlight | null {
  if (plainBody === "") return null;
  const range = findMatchRange(plainBody, tokens, foldedTokens);
  if (range === null) return null;
  const rawStart = Math.max(0, range.start - 40);
  const rawEnd = Math.min(plainBody.length, range.start + range.length + 90);
  const prefix = rawStart > 0 ? "…" : "";
  const suffix = rawEnd < plainBody.length ? "…" : "";
  return {
    text: `${prefix}${plainBody.slice(rawStart, rawEnd)}${suffix}`,
    matchStart: prefix.length + (range.start - rawStart),
    matchLength: range.length,
  };
}

function scoreTokens(
  title: string,
  plainBody: string,
  tokens: readonly string[],
  foldedTokens: readonly string[],
): number {
  const titleExact = title.toLowerCase();
  const titleFolded = foldText(title).folded;
  const bodyExact = plainBody.toLowerCase();
  const bodyFolded = foldText(plainBody).folded;
  let score = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const exact = tokens[i] ?? "";
    const folded = foldedTokens[i] ?? "";
    if (titleExact.includes(exact)) {
      score += titleExact.startsWith(exact) ? 125 : 100;
    } else if (titleFolded.includes(folded)) {
      score += 70;
    }
    if (bodyExact.includes(exact)) score += 40;
    else if (bodyFolded.includes(folded)) score += 25;
  }
  return score;
}

export function searchSpaceCards(
  entries: readonly SpaceCardEntry[],
  rawQuery: string,
  options: SpaceSearchOptions = {},
): SpaceSearchHit[] {
  const tokens = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(token => token !== "");
  if (tokens.length === 0) return [];

  const foldedTokens = tokens.map(token => foldText(token).folded);
  const includeArchived = options.includeArchived ?? false;
  const hits: SpaceSearchHit[] = [];

  for (const entry of entries) {
    if (!includeArchived && entry.card.archivedAt !== undefined) continue;
    const plainBody = stripMarkdown(entry.card.body);
    const combinedFolded = foldText(`${entry.card.title}\n${plainBody}`).folded;
    if (!foldedTokens.every(token => combinedFolded.includes(token))) continue;

    hits.push({
      ...entry,
      titleHighlight: buildTitleHighlight(
        entry.card.title,
        tokens,
        foldedTokens,
      ),
      snippetHighlight: buildSnippetHighlight(plainBody, tokens, foldedTokens),
      score: scoreTokens(entry.card.title, plainBody, tokens, foldedTokens),
    });
  }

  hits.sort((a, b) => b.score - a.score || b.card.updatedAt - a.card.updatedAt);
  return hits.slice(0, options.limit ?? 30);
}
