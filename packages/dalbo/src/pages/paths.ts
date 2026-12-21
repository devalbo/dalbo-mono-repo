import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { sliceFolderOf } from "../facts/json/logs.ts";
import {
  type SliceId,
  sliceIdSchema,
  type SlikNumber,
  slikNumberSchema,
} from "../facts/kinds/brands.ts";
import { type Agent, agentSchema } from "../facts/sliceSchema.ts";

/**
 * The pages' paths, both ways (slice-003a3, Design 7; slice-012c, Design 2): from a page's params to
 * its path, and from a path back to its params, taken only if they build the same path again.
 */

/** A page's path from the JSON store's root: `slices.md`, or `slices/<slice>/slice.md`. */
export const pagePathSchema = defaultBranded("PagePath", z.string().min(1)).schema();
export type PagePath = Inferred<typeof pagePathSchema>;

export const SLICES_PAGE = pagePathSchema.parse("slices.md");

/** A row as a log holds it: its kind, id and author among its fields. */
export type PageRow = Readonly<Record<string, unknown>>;

/** A slice's own page: a purpose subslice's is its slice's, whose folder its rows are in. */
export const ownerOf = sliceFolderOf;

/** A slice's page, in its folder beside its logs' (Design 7). */
export const slicePageOf = (slice: SliceId): PagePath =>
  pagePathSchema.parse(`slices/${ownerOf(slice)}/slice.md`);

/** The slice a page is, or `slices.md`'s null; undefined for a path that's no page. */
export const pageSliceOf = (page: PagePath): SliceId | null | undefined => {
  if (page === SLICES_PAGE) return null;
  const slice = sliceIdSchema.safeParse(/^slices\/([^/]+)\/slice\.md$/u.exec(page)?.[1]);
  return slice.success && slicePageOf(slice.data) === page ? slice.data : undefined;
};

/** A row's slice, when it's about one. */
export const sliceOf = (row: PageRow): SliceId | null => {
  const slice = sliceIdSchema.safeParse(row.sliceId);
  return slice.success ? slice.data : null;
};

/**
 * The sliks' three pages (slice-012c, Design 2), in each writer's box where the hand-kept ones are
 * (`sliks/messages/by-<agent>/`, practice P32): a message's `msg-<n>.md`, an agent's `inbox.md`,
 * and a writer's `to-<agent>.md`, the messages it wrote to that agent.
 */
const BOXES = "sliks/messages";

/** The folder the boxes are in, from the JSON store's root (slice-012e, Design 0). */
export const BOXES_FOLDER = pagePathSchema.parse(BOXES);

export const messagePageOf = (writer: Agent, n: SlikNumber): PagePath =>
  pagePathSchema.parse(`${BOXES}/by-${writer}/msg-${String(n)}.md`);
export const inboxPageOf = (agent: Agent): PagePath =>
  pagePathSchema.parse(`${BOXES}/by-${agent}/inbox.md`);
export const indexPageOf = (writer: Agent, to: Agent): PagePath =>
  pagePathSchema.parse(`${BOXES}/by-${writer}/to-${to}.md`);

/** An agent named in a path, parsed, or undefined. */
const agentIn = (raw: string | undefined): Agent | undefined => {
  const read = agentSchema.safeParse(raw);
  return read.success ? read.data : undefined;
};

/** The message a path is, taken only if it's the path the message's page has (`msg-007.md` isn't). */
export const messageOfPage = (page: PagePath): { writer: Agent; n: SlikNumber } | undefined => {
  const [, by, digits] = /^sliks\/messages\/by-([^/]+)\/msg-(\d+)\.md$/u.exec(page) ?? [];
  const writer = agentIn(by);
  const n = slikNumberSchema.safeParse(Number(digits));
  if (writer === undefined || !n.success) return undefined;
  return messagePageOf(writer, n.data) === page ? { writer, n: n.data } : undefined;
};

/** The agent whose inbox a path is: an agent's name has no other spelling, so it's that inbox's. */
export const inboxOfPage = (page: PagePath): Agent | undefined =>
  agentIn(/^sliks\/messages\/by-([^/]+)\/inbox\.md$/u.exec(page)?.[1]);

/** The writer and agent whose index a path is, as with an inbox. */
export const indexOfPage = (page: PagePath): { writer: Agent; to: Agent } | undefined => {
  const [, by, of] = /^sliks\/messages\/by-([^/]+)\/to-([^/]+)\.md$/u.exec(page) ?? [];
  const writer = agentIn(by);
  const to = agentIn(of);
  return writer === undefined || to === undefined ? undefined : { writer, to };
};
