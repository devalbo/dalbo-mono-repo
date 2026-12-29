import { agentSchema, type DalboFacts, factIdSchema, type FactType } from "dalbo-facts";
import {
  indexPageOf,
  inboxPageOf,
  messagePageOf,
  SLICES_PAGE,
  slicePageOf,
  sliceOf,
} from "./paths.ts";
import type { PagePath, PageRow } from "dalbo-store-interface";
import type { SlikRows } from "./sliks.ts";

/**
 * Which pages a write renders (slice-012c, Design 2; cl-rp1's round 3, 8, and round 5, 16): one
 * function from a row to the pages it touches, every fact type named, so one not named doesn't
 * compile. A slice's facts its `slice.md` and `slices.md`; a `slikWritten` its message's page and
 * its writer's index for each agent it's to; a `slikAddressedTo` the same for its agent; a
 * `slikSeen` its reader's inbox and the message's page; a `slikRelatesTo` both messages' pages, and
 * for an answer, its writer's inbox; a `rowLabelled` its message's page when it's on one. The rest
 * touch none. The sliks' rows are every row held, so a row names a message written before it.
 */

/** Every row held, read for the sliks' pages only when a row asks, and then once. */
type Sliks = () => SlikRows;
type Touches = (row: PageRow, sliks: Sliks) => readonly PagePath[];

const none: Touches = () => [];

/** A slice's page and `slices.md`, for a row about a slice. */
const slicePages: Touches = (row) => {
  const slice = sliceOf(row);
  return slice === null ? [] : [slicePageOf(slice), SLICES_PAGE];
};

/** The message `id`'s writer, number and the agents it's to, when it's held. */
const messageOf = (sliks: Sliks, id: unknown) => {
  const read = factIdSchema.safeParse(id);
  return read.success ? sliks().byId(read.data) : undefined;
};

/** The page of the message `id`, when it's held. */
const messagePages = (sliks: Sliks, id: unknown): readonly PagePath[] => {
  const message = messageOf(sliks, id);
  return message === undefined ? [] : [messagePageOf(message.writer, message.number)];
};

/** An agent a row names in `field`, when it's one. */
const agentAt = (row: PageRow, field: "toAgent" | "seenByAgent") => {
  const read = agentSchema.safeParse(row[field]);
  return read.success ? read.data : null;
};

const slikWritten: Touches = (row, sliks) => {
  const message = messageOf(sliks, row.id);
  if (message === undefined) return [];
  const to = sliks().to.get(message.id) ?? [];
  return [
    messagePageOf(message.writer, message.number),
    ...to.map((agent) => indexPageOf(message.writer, agent)),
  ];
};

const slikAddressedTo: Touches = (row, sliks) => {
  const message = messageOf(sliks, row.slikId);
  const agent = agentAt(row, "toAgent");
  if (message === undefined || agent === null) return [];
  return [messagePageOf(message.writer, message.number), indexPageOf(message.writer, agent)];
};

const slikSeen: Touches = (row, sliks) => {
  const agent = agentAt(row, "seenByAgent");
  return [...(agent === null ? [] : [inboxPageOf(agent)]), ...messagePages(sliks, row.slikId)];
};

const slikRelatesTo: Touches = (row, sliks) => {
  const from = messageOf(sliks, row.slikId);
  const inbox = row.relation === "re" && from !== undefined ? [inboxPageOf(from.writer)] : [];
  return [...messagePages(sliks, row.slikId), ...messagePages(sliks, row.toSlikId), ...inbox];
};

const rowLabelled: Touches = (row, sliks) =>
  row.aboutKind === "slikWritten" ? messagePages(sliks, row.aboutId) : [];

export const PAGES_OF: { readonly [T in FactType<DalboFacts>]: Touches } = {
  sliceAdded: slicePages,
  sliceStateSet: slicePages,
  sliceOwnerSet: slicePages,
  sliceStartedOnBranch: slicePages,
  sliceWorkflowSet: slicePages,
  branchMergedIntoSlice: slicePages,
  planPartWritten: slicePages,
  planApproved: slicePages,
  workDone: slicePages,
  workAccepted: slicePages,
  mergeRequested: slicePages,
  mergeReviewAsked: none,
  mergeReviewed: none,
  rowLabelled,
  rowBlocked: none,
  rowUnblocked: none,
  rowSettled: none,
  referenceAttached: none,
  candidateProposed: none,
  candidateIncluded: none,
  candidateReadyToLand: none,
  candidateAbandoned: none,
  candidateLandingTried: none,
  runStarted: none,
  runStageReached: none,
  runEnded: none,
  slikWritten,
  slikRelatesTo,
  slikAddressedTo,
  slikSeen,
  slikHighlighted: none,
  commandRan: none,
  workSpent: none,
  measured: none,
  repoNamed: none,
  agentAdded: none,
};

const TOUCHES: ReadonlyMap<unknown, Touches> = new Map(Object.entries(PAGES_OF));

/** Whether a row's of a kind that touches any page. */
export const mayTouchPages = ({ type }: PageRow): boolean => (TOUCHES.get(type) ?? none) !== none;

/** Whether a row's of a kind on a slik's page, which `messagePages` turns off. */
export const mayTouchSliks = (row: PageRow): boolean =>
  mayTouchPages(row) && TOUCHES.get(row.type) !== slicePages;

/** The pages a write's rows touch, each once, `slices.md` last, as it lists every slice. */
export const pagesTouchedBy = (
  rows: readonly PageRow[],
  read: () => SlikRows,
): readonly PagePath[] => {
  let held: SlikRows | undefined;
  const sliks = (): SlikRows => {
    held ??= read();
    return held;
  };
  const pages = new Set(rows.flatMap((row) => (TOUCHES.get(row.type) ?? none)(row, sliks)));
  const slices = pages.delete(SLICES_PAGE);
  return [...pages, ...(slices ? [SLICES_PAGE] : [])];
};
