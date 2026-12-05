import type { DocumentReference } from "firebase/firestore";

import { spaceSdk } from "./firebaseMembers";

// A write batch holds at most 500 operations, so a big board is removed in
// several batches; the documents given first go first.
const CHUNK = 400;

async function deleteAll(refs: DocumentReference[]): Promise<void> {
  const { db, fs } = await spaceSdk();
  for (let at = 0; at < refs.length; at += CHUNK) {
    const batch = fs.writeBatch(db);
    for (const ref of refs.slice(at, at + CHUNK)) batch.delete(ref);
    await batch.commit();
  }
}

// Everything under a board (comments, cards, columns), then the board itself.
async function boardRefs(
  spaceId: string,
  boardId: string,
): Promise<DocumentReference[]> {
  const { db, fs } = await spaceSdk();
  const board = fs.doc(db, "spaces", spaceId, "boards", boardId);
  const [cols, cards] = await Promise.all([
    fs.getDocs(fs.collection(board, "columns")),
    fs.getDocs(fs.collection(board, "cards")),
  ]);
  const comments = await Promise.all(
    cards.docs.map(card => fs.getDocs(fs.collection(card.ref, "comments"))),
  );
  return [
    ...comments.flatMap(snap => snap.docs.map(d => d.ref)),
    ...cards.docs.map(d => d.ref),
    ...cols.docs.map(d => d.ref),
    board,
  ];
}

export async function deleteBoardData(
  spaceId: string,
  boardId: string,
): Promise<void> {
  await deleteAll(await boardRefs(spaceId, boardId));
}

// A space goes with everything that hangs off it: boards with their cards,
// columns and comments, the guest sessions and the share links that point at
// it. The space document is removed last, so a failure part-way leaves a
// space that can simply be deleted again.
export async function deleteSpaceData(spaceId: string): Promise<void> {
  const { db, fs } = await spaceSdk();
  const space = fs.doc(db, "spaces", spaceId);
  const [boards, sessions, links] = await Promise.all([
    fs.getDocs(fs.collection(space, "boards")),
    fs.getDocs(fs.collection(space, "guestSessions")),
    fs.getDocs(
      fs.query(
        fs.collection(db, "shareLinks"),
        fs.where("spaceId", "==", spaceId),
      ),
    ),
  ]);
  const perBoard = await Promise.all(
    boards.docs.map(b => boardRefs(spaceId, b.id)),
  );
  await deleteAll([
    ...perBoard.flat(),
    ...sessions.docs.map(d => d.ref),
    ...links.docs.map(d => d.ref),
  ]);
  await deleteAll([space]);
}
