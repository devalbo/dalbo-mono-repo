import type { PageRow } from "../../../src/facts/json/pages/pagesOfRows.ts";
import { idOf } from "../idOf.ts";
import {
  ownerSetFact,
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "../sliceFacts.ts";

/**
 * The rows the golden pages are rendered from (slice-003a3, Design 7): slice-001 added, started,
 * building and owned; its implementation subslice with a state; slice-001a under it; slice-002 at
 * the top, with a name a page writes in a code span and a note with a line break and backticks.
 */

const AUTHOR = "cl-vk7";

const logged = (fact: Readonly<Record<string, unknown>>): PageRow => ({
  ...fact,
  id: idOf(fact, AUTHOR),
  author: AUTHOR,
});

export const PAGE_ROWS: readonly PageRow[] = [
  sliceAddedFact(),
  sliceStartedOnBranchFact(),
  stateSetFact(),
  ownerSetFact({ sliceOwner: "cl-vk7", note: "taken on from cl-albo1" }),
  stateSetFact({
    sliceId: "slice-001.implementation",
    sliceState: "building",
    atTime: "2026-12-06T09:00:00.000Z",
  }),
  sliceAddedFact({
    sliceId: "slice-001a",
    sliceName: "the stores, split",
    parentSliceId: "slice-001",
    atTime: "2026-12-06T10:00:00.000Z",
  }),
  sliceAddedFact({
    sliceId: "slice-002",
    sliceName: "the *pages*, kept",
    atTime: "2026-12-07T10:00:00.000Z",
  }),
  stateSetFact({
    sliceId: "slice-002",
    sliceState: "building",
    note: "taken on\nfrom `cl-albo1`, with x`` and ` too",
    atTime: "2026-12-07T11:00:00.000Z",
  }),
].map((fact) => logged(fact));
