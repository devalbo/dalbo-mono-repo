import { agentSchema, factIdSchema, type FieldValue } from "dalbo-facts";
import { ownerSetFact, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import type { SliceFacts } from "../../../../src/commands/sliceView.ts";
import {
  type RoadmapAsked,
  roadmapAskedSchema,
  type RoadmapRow,
} from "../../../../src/pages/views/view.contract.ts";

/** Slices as their rows make them, each on a line of a table, for the roadmap's cases (slice-039). */

/** `added` is the minute it was added in; left out, its place in the list; null, it never was. */
export interface Given {
  readonly slice: FieldValue;
  readonly parent?: FieldValue;
  readonly state?: FieldValue;
  readonly owner?: FieldValue;
  readonly name?: FieldValue;
  readonly added?: FieldValue;
  /** Its `sliceAdded` row's id, where a case looks it up. */
  readonly id?: FieldValue;
}

const MINUTES = Array.from({ length: 60 }, (_, at) =>
  new Date(Date.UTC(2026, 11, 5, 12, at)).toISOString(),
);
const by = { author: agentSchema.parse("devalbo") };
const idAt = (at: NonNullable<FieldValue>) => factIdSchema.parse(String(at).padStart(22, "A"));

export const factsOf = (...given: readonly Given[]): SliceFacts => ({
  sliceAdded: given.flatMap(({ slice, parent = null, name = "a name", added, id }, at) =>
    added === null
      ? []
      : [
          {
            ...sliceAddedFact({
              sliceId: slice,
              parentSliceId: parent,
              sliceName: name,
              atTime: MINUTES[Number(added ?? at)],
            }),
            id: id === undefined ? idAt(at) : factIdSchema.parse(id),
            ...by,
          },
        ],
  ),
  sliceStateSet: given.flatMap(({ slice, state }, at) =>
    state === undefined
      ? []
      : [{ ...stateSetFact({ sliceId: slice, sliceState: state }), id: idAt(100 + at), ...by }],
  ),
  sliceOwnerSet: given.flatMap(({ slice, owner }, at) =>
    owner === undefined
      ? []
      : [{ ...ownerSetFact({ sliceId: slice, sliceOwner: owner }), id: idAt(200 + at), ...by }],
  ),
  sliceStartedOnBranch: [],
});

/** `view roadmap full` with no filter, but for what's given. */
export const askedOf = (given: Partial<Record<keyof RoadmapAsked, unknown>> = {}): RoadmapAsked =>
  roadmapAskedSchema.parse({ flavor: "full", owner: null, state: null, all: false, ...given });

/** Each row's slice, set in as it's shown. */
export const shown = (rows: readonly RoadmapRow[]) =>
  rows.map(({ slice, depth }) => `${"  ".repeat(depth)}${slice}`);
