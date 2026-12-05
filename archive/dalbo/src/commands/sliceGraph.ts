import { parentOf } from "./sliceIds.ts";

/**
 * What waits on what: each slice's explicit waits (`dalbo slice link --waits-on`), and each parent
 * waiting on its children, since a parent is done only once they are.
 */
export type Waits = ReadonlyMap<string, readonly string[]>;

/** Every edge: a slice's own waits, and from each parent to each child. */
const edgesOf = (waits: Waits, slices: Iterable<string>): Map<string, string[]> => {
  const edges = new Map<string, string[]>();
  const add = (from: string, to: string) => {
    edges.set(from, [...(edges.get(from) ?? []), to]);
  };
  for (const [from, tos] of waits) {
    for (const to of tos) {
      add(from, to);
    }
  }
  for (const slice of slices) {
    const parent = parentOf(slice);
    if (parent !== null) {
      add(parent, slice);
    }
  }
  return edges;
};

/**
 * The loop `from` waiting on `to` would close, as the path from `to` back round to `from`; null
 * when there's none, so the wait can be added.
 */
export const cycleOf = (
  waits: Waits,
  slices: Iterable<string>,
  from: string,
  to: string,
): readonly string[] | null => {
  if (from === to) {
    return [from, to];
  }
  const edges = edgesOf(waits, slices);
  const cameFrom = new Map<string, string>();
  // Breadth first from `to`: a for-of over an array also visits what's pushed onto it as it goes.
  const queue = [to];
  for (const at of queue) {
    for (const next of edges.get(at) ?? []) {
      if (!cameFrom.has(next) && next !== to) {
        cameFrom.set(next, at);
        queue.push(next);
      }
    }
  }
  if (!cameFrom.has(from)) {
    return null;
  }
  const path = [from];
  for (let step = cameFrom.get(from); step !== undefined; step = cameFrom.get(step)) {
    path.unshift(step);
  }
  return [from, ...path];
};
