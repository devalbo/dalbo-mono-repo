import type { Context } from "../adapters/ports.ts";
import type { StoreArgs } from "./facts.ts";
import { type CommandResult, succeeded } from "./result.ts";
import { listSlices, type SliceView } from "./slices.ts";

/**
 * The roadmap: the slices still to do, in order (as bfg-mono-repo keeps its roadmap). Placed slices
 * (`dalbo slice place`) come first, in the order they were placed. The rest are ordered by what can be
 * inferred: each after the slices it waits on, and a parent after its children (it's done when they
 * are), then by number. Nothing is stored that can be worked out; no slice has an estimate.
 */

/** Whether a slice is still to do: not completed, not dropped. */
const open = (view: SliceView): boolean => view.state !== "completed" && view.state !== "dropped";

/** A slice on the roadmap: its view, its position from 1, and whether that position was placed. */
export interface RoadmapEntry {
  readonly view: SliceView;
  readonly position: number;
  readonly placed: boolean;
}

/** What each unplaced slice must come after: the open, unplaced slices it waits on, and its children. */
const before = (view: SliceView, unplaced: ReadonlySet<string>): string[] =>
  [...view.waitsOn, ...view.children].filter((id) => unplaced.has(id));

/**
 * The unplaced slices in an order that respects what each waits on, smallest id first among those
 * free to go next. A loop (refused when written, but possible in an old store) falls back to id order.
 */
const inferred = (views: readonly SliceView[]): SliceView[] => {
  const ids = new Set(views.map((view) => view.slice));
  const done = new Set<string>();
  const order: SliceView[] = [];
  for (;;) {
    const remaining = views.filter((view) => !done.has(view.slice));
    const next =
      remaining.find((view) => before(view, ids).every((id) => done.has(id))) ?? remaining[0];
    if (next === undefined) {
      return order;
    }
    done.add(next.slice);
    order.push(next);
  }
};

/** The roadmap from the slices as they are now: placed first, then inferred. */
export const roadmapOf = (views: readonly SliceView[]): readonly RoadmapEntry[] => {
  const todo = views.filter((view) => open(view));
  const placed = todo
    .flatMap((view) => (view.place === null ? [] : [{ view, place: view.place }]))
    .toSorted((a, b) => a.place - b.place)
    .map(({ view }) => view);
  const rest = inferred(todo.filter((view) => view.place === null));
  return [
    ...placed.map((view) => ({ view, placed: true })),
    ...rest.map((view) => ({ view, placed: false })),
  ].map((entry, index) => ({ ...entry, position: index + 1 }));
};

/**
 * What's next: the first ready slice on the roadmap. For an agent, its own first ready slice, or
 * else the first ready one nobody has.
 */
export const nextOf = (
  roadmap: readonly RoadmapEntry[],
  agent?: string,
): RoadmapEntry | undefined => {
  const ready = roadmap.filter((entry) => entry.view.ready);
  if (agent === undefined) {
    return ready[0];
  }
  return (
    ready.find((entry) => entry.view.owner === agent) ??
    ready.find((entry) => entry.view.owner === null)
  );
};

/** `dalbo roadmap [--agent a]`: the roadmap, or an agent's own slices on it. */
export const listRoadmap = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  agent?: string,
): Promise<CommandResult<readonly RoadmapEntry[]>> => {
  const views = await listSlices(ctx, from, args, {});
  return views.success
    ? succeeded(
        roadmapOf(views.data).filter((entry) => agent === undefined || entry.view.owner === agent),
      )
    : views;
};

/** `dalbo next [--agent a]`: the first ready slice on the roadmap (yours, or one nobody has). */
export const nextSlice = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  agent?: string,
): Promise<CommandResult<{ readonly next: RoadmapEntry | null; readonly open: number }>> => {
  const roadmap = await listRoadmap(ctx, from, args);
  return roadmap.success
    ? succeeded({ next: nextOf(roadmap.data, agent) ?? null, open: roadmap.data.length })
    : roadmap;
};
