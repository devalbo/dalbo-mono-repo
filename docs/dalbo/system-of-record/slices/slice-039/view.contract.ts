import { counted, type Inferred, nonEmptyFreeText, type ShownWords } from "dalbo-brands";
import {
  agentSchema,
  rowIdSchema,
  sliceIdSchema,
  sliceNameSchema,
  sliceStateSchema,
} from "dalbo-facts";
import { z } from "zod";
import type { SliceFacts } from "../commands/sliceView.ts";

/**
 * slice-039: `dalbo view roadmap`. By cl-albo1, 2026-12-23. Pure, over rows; in `packages/dalbo/src/views/`.
 * The build implements each type as `export const <name>: <Type> = …`, and imports these schemas, never writes them again.
 */

export const viewNameSchema = z.enum(["roadmap"]);
export type ViewName = Inferred<typeof viewNameSchema>;
export const viewFormatSchema = z.enum(["table", "markdown"]);
export type ViewFormat = Inferred<typeof viewFormatSchema>;

/** The columns no row can fill yet, in the order they're printed, between PARTS and NAME. */
export const roadmapHoleColumnSchema = z.enum([
  "WAITS FOR",
  "ORDER",
  "APPROVED",
  "BUILT BY",
  "WHAT YOU GET",
]);
export type RoadmapHoleColumn = Inferred<typeof roadmapHoleColumnSchema>;

/**
 * What brings something not built yet: a slice, or a backlog item while no slice does. `added` is the id of the slice's
 * `sliceAdded` row, and what it's looked up by: in another repo's store, `slice-020` is some other slice.
 */
export const broughtBySchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("slice"), slice: sliceIdSchema, added: rowIdSchema }),
  z.strictObject({
    is: z.literal("backlog-item"),
    item: counted("a backlog item's number", z.int().positive()),
  }),
]);
export type BroughtBy = Inferred<typeof broughtBySchema>;

/** One line of the list of what isn't built. Each column is in it once, or not at all once it's built. */
export const roadmapHoleListedSchema = z.strictObject({
  column: roadmapHoleColumnSchema,
  broughtBy: broughtBySchema,
});
export type RoadmapHoleListed = Inferred<typeof roadmapHoleListedSchema>;

/** What's asked of the roadmap: null is not asked. `owner` and `state` are asked last, of the rows that'd be shown. */
export const roadmapAskedSchema = z.strictObject({
  owner: agentSchema.nullable(),
  state: sliceStateSchema.nullable(),
  all: z.boolean(),
});
export type RoadmapAsked = Inferred<typeof roadmapAskedSchema>;

/** A slice's own parts, a purpose's never counted: none at all; some open; or every one ended. */
export const slicePartsSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("none") }),
  z.strictObject({
    is: z.literal("open"),
    count: counted("a slice's open parts", z.int().positive()),
  }),
  z.strictObject({ is: z.literal("all-ended") }),
]);
export type SliceParts = Inferred<typeof slicePartsSchema>;

/** One slice as shown. Null is `-`: dalbo knows there's nothing. */
export const roadmapRowSchema = z.strictObject({
  slice: sliceIdSchema,
  /** How far it's set in: 0 at the left, or where its parent isn't shown. */
  depth: counted("how many shown parents a part is under", z.int().nonnegative()),
  state: sliceStateSchema.nullable(),
  owner: agentSchema.nullable(),
  parts: slicePartsSchema,
  /** Null for a slice only updated, never added. */
  name: sliceNameSchema.nullable(),
});
export type RoadmapRow = Inferred<typeof roadmapRowSchema>;

/** The slices to show, in Design 2's order, each part after its parent. This repo's rows alone. */
export type RoadmapRowsOf = (rows: SliceFacts, asked: RoadmapAsked) => readonly RoadmapRow[];

/** Where what brings a hole stands (Design 4). `to-come` is also a slice that isn't in this store. */
export const broughtStandsSchema = z.enum(["to-come", "overdue", "dropped", "no-slice"]);
export type BroughtStands = Inferred<typeof broughtStandsSchema>;
export interface RoadmapHoleStanding extends RoadmapHoleListed {
  readonly stands: BroughtStands;
}
export type HolesStanding = (
  listed: readonly RoadmapHoleListed[],
  rows: SliceFacts,
) => readonly RoadmapHoleStanding[];

/** The whole answer, as data. `nothing-open` prints its one line and no table. */
export type RoadmapAnswer =
  | {
      readonly is: "table";
      readonly rows: readonly [RoadmapRow, ...RoadmapRow[]];
      readonly holes: readonly RoadmapHoleStanding[];
    }
  | { readonly is: "nothing-open"; readonly filtered: boolean };
/** The answer in words. Both formats are made from the same answer, and neither asks the store anything. */
export type RoadmapPrinted = (answer: RoadmapAnswer, format: ViewFormat) => ShownWords;

/** `dalbo view` alone: each view, and the question it answers. */
export const viewListedSchema = z.strictObject({
  view: viewNameSchema,
  answers: nonEmptyFreeText("the question a view answers"),
});
export type ViewListed = Inferred<typeof viewListedSchema>;
