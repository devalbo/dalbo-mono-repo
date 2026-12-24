import { purposeSubsliceOf, type SliceId, type Timestamp } from "dalbo-facts";
import { ENDED, type SliceFacts, type SliceView, viewSlices } from "../../commands/sliceView.ts";
import {
  moreOpenSchema,
  type RoadmapAnswer,
  type RoadmapAsked,
  type RoadmapHoleListed,
  type RoadmapRow,
  roadmapRowSchema,
  type RoadmapRowsOf,
  type SliceParts,
  slicePartsSchema,
} from "./view.contract.ts";
import { holesStanding } from "./roadmapHoles.ts";

/**
 * The roadmap's rows (slice-039, Design 2): which slices, in the order they're read in, each part after its parent.
 * Pure, from the slices' own rows; git isn't asked.
 */

const isOpen = ({ state }: Pick<SliceView, "state">): boolean =>
  state === null || !ENDED.includes(state);
const isPurposes = ({ slice }: SliceView): boolean => purposeSubsliceOf(slice) !== null;

/** Where a slice is read by its own state: an ended one is after every open one. */
const PLACES: readonly SliceView["state"][] = ["building", "planned", null, "backlog"];
const ownPlace = (view: SliceView) => (isOpen(view) ? PLACES.indexOf(view.state) : PLACES.length);

const depthSchema = roadmapRowSchema.shape.depth;
const AT_THE_LEFT = depthSchema.parse(0);

type PartsOf = (slice: SliceId) => readonly SliceView[];

/** Its place, or that of an open part of it at any depth, if that's sooner. */
const placeOf = (view: SliceView, partsOf: PartsOf): ReturnType<typeof ownPlace> =>
  Math.min(
    ownPlace(view),
    ...partsOf(view.slice)
      .filter((part) => !isPurposes(part))
      .map((part) => placeOf(part, partsOf)),
  );

/** After every time there is, for a slice never added. */
const LAST: Timestamp | "9" = "9";

/** `views` in Design 2's order. They come by id, and a sort keeps what's equal as it was. */
const inOrder = (views: readonly SliceView[], partsOf: PartsOf): readonly SliceView[] =>
  views
    .map((view) => ({ view, place: placeOf(view, partsOf), added: view.added ?? LAST }))
    .toSorted((a, b) => a.place - b.place || a.added.localeCompare(b.added))
    .map(({ view }) => view);

/** How many of a slice's parts are open, a purpose's never counted. */
const partsSaid = (parts: readonly SliceView[]): SliceParts => {
  const own = parts.filter((part) => !isPurposes(part));
  const count = own.filter((part) => isOpen(part)).length;
  if (own.length === 0) return slicePartsSchema.parse({ is: "none" });
  return slicePartsSchema.parse(count === 0 ? { is: "all-ended" } : { is: "open", count });
};

/** Whether a slice is there at all, before `--owner` and `--state`. */
const isThere = (view: SliceView, { state, all }: RoadmapAsked): boolean => {
  if (all) return true;
  // A state that has ended needs no `--all`.
  return !isPurposes(view) && (isOpen(view) || (state !== null && ENDED.includes(state)));
};

/** What `short` shows: what's being built, or has an owner and isn't in the backlog. */
const isShort = ({ state, owner }: SliceView): boolean =>
  state === "building" || (owner !== null && state !== "backlog");

const isAskedFor = (view: SliceView, { flavor, owner, state }: RoadmapAsked): boolean =>
  (flavor === "full" || isShort(view)) &&
  (owner === null || view.owner === owner) &&
  (state === null || view.state === state);

export const roadmapRowsOf: RoadmapRowsOf = (facts, asked) => {
  const views = viewSlices(facts);
  const byParent = Map.groupBy(views, ({ parent }) => parent);
  const partsOf: PartsOf = (slice) => byParent.get(slice) ?? [];
  const there = views.filter((view) => isThere(view, asked));
  const ids = new Set(there.map(({ slice }) => slice));
  const rows: RoadmapRow[] = [];
  const show = (view: SliceView, depth: RoadmapRow["depth"]): void => {
    const parts = partsOf(view.slice);
    const shown = isAskedFor(view, asked);
    if (shown) {
      const { slice, state, owner, name } = view;
      rows.push(
        roadmapRowSchema.parse({ slice, depth, state, owner, parts: partsSaid(parts), name }),
      );
    }
    const under = shown ? depthSchema.parse(depth + 1) : AT_THE_LEFT;
    const within = parts.filter(({ slice }) => ids.has(slice));
    for (const part of inOrder(within, partsOf)) show(part, under);
  };
  const atTheTop = there.filter(({ parent }) => parent === null || !ids.has(parent));
  for (const view of inOrder(atTheTop, partsOf)) show(view, AT_THE_LEFT);
  return rows;
};

/** The whole answer: the rows, what isn't built, and how many more are open where `short` leaves some out. */
export const roadmapAnswer = (
  facts: SliceFacts,
  asked: RoadmapAsked,
  listed: readonly RoadmapHoleListed[],
): RoadmapAnswer => {
  const [first, ...rest] = roadmapRowsOf(facts, asked);
  const shown = first === undefined ? [] : [first, ...rest];
  const ids = new Set(shown.map(({ slice }) => slice));
  const left = roadmapRowsOf(facts, { ...asked, flavor: "full" }).filter(
    (row) => isOpen(row) && !ids.has(row.slice),
  );
  const moreOpen = moreOpenSchema.parse(left.length);
  if (first === undefined) {
    return { is: "nothing-open", filtered: asked.owner !== null || asked.state !== null, moreOpen };
  }
  return { is: "table", rows: [first, ...rest], holes: holesStanding(listed, facts), moreOpen };
};
