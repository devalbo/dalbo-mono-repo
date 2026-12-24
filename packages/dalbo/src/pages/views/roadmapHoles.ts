import { rowIdSchema } from "dalbo-facts";
import { z } from "zod";
import { stateOf } from "../../commands/sliceView.ts";
import {
  type BroughtBy,
  broughtBySchema,
  type BroughtStands,
  type HolesStanding,
  roadmapHoleListedSchema,
} from "./view.contract.ts";

/**
 * What isn't built yet (slice-039, Design 4 and 6): each column no row can fill, and what brings it. The slice that
 * fills one takes its line out, in its own work.
 */
export const NOT_BUILT_YET = z.array(roadmapHoleListedSchema).parse([
  {
    column: "WAITS FOR",
    broughtBy: { is: "slice", slice: "slice-020", added: "J1KCk2yKfIKHmmzPuHF0Yw" },
  },
  { column: "ORDER", broughtBy: { is: "backlog-item", item: 101 } },
  {
    column: "APPROVED",
    broughtBy: { is: "slice", slice: "slice-002c", added: "O3jUX3etm0IEGgGY2ziv_A" },
  },
  { column: "BUILT BY", broughtBy: { is: "backlog-item", item: 101 } },
  { column: "WHAT YOU GET", broughtBy: { is: "backlog-item", item: 101 } },
]);

/** What brings `view roadmap plan`: the order, and what each slice gives, as rows. */
export const PLAN_BROUGHT_BY = broughtBySchema.parse({ is: "backlog-item", item: 101 });

/** Where what brings it stands: looked up by its row, as another repo has a `slice-020` of its own. */
const standsOf = (by: BroughtBy, facts: Parameters<HolesStanding>[1]): BroughtStands => {
  if (by.is === "backlog-item") return "no-slice";
  const added = facts.sliceAdded.find(({ id }) => rowIdSchema.parse(id) === by.added);
  const state = added === undefined ? null : stateOf(facts, added.sliceId);
  if (state === "landed-on-main") return "overdue";
  return state === "dropped" ? "dropped" : "to-come";
};

export const holesStanding: HolesStanding = (listed, facts) =>
  listed.map((hole) => ({ ...hole, stands: standsOf(hole.broughtBy, facts) }));
