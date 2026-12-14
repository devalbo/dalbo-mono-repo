import { type Blob, type Label, timestampSchema, type Timestamp } from "../kinds/brands.ts";
import { factId } from "../factId.ts";
import {
  type DalboFacts,
  type FactId,
  FACTS,
  type FactSchema,
  factOfSchema,
  type FactType,
  type StoredHead,
  type StoredOf,
} from "../schema.ts";
import type { Agent, Repo } from "../sliceSchema.ts";
import type { KeptOf } from "../store.ts";
import type { RepoId } from "../storeWhere.ts";
import type { V1Facts } from "../v1/schemas.ts";
import { readNote } from "./notes.ts";

/**
 * The classifier (slice-003a2a, implementation 6): version 1's rows made into the kinds, one pure
 * function, with no store open. A row that becomes one row keeps its id; the update with both a
 * state and an owner keeps it on its `sliceStateSet`, its `sliceOwnerSet` getting its own. What a
 * note says is read into a `rowLabelled`, signed by whoever runs the migration, never by the note's
 * author; the note is kept whole on its row. A row it can't make is refused, nothing made, so the
 * store's `keep` never refuses one partway.
 */

/** A version-1 store's rows, each kind's, as it lists them. */
export interface OldRows {
  readonly slice: readonly StoredOf<V1Facts, "slice">[];
  readonly sliceUpdate: readonly StoredOf<V1Facts, "sliceUpdate">[];
  readonly sliceStarted: readonly StoredOf<V1Facts, "sliceStarted">[];
}

/** What the classifier is given beside the rows: the repo, the labels' blob, who runs it, and when. */
export interface ClassifyWith {
  readonly repo: { readonly id: RepoId; readonly name: Repo };
  readonly labelsBlob: Blob;
  readonly by: Agent;
  readonly at: Timestamp;
}

/** A row of the kinds, with its id and author. */
export type AnyKept = KeptOf<DalboFacts>;

/** The new rows, what each old row became, and the notes nothing was read in; or the row refused. */
export type Classified =
  | {
      readonly is: "classified";
      readonly rows: readonly AnyKept[];
      readonly from: ReadonlyMap<FactId, readonly FactId[]>;
      readonly notRead: readonly FactId[];
    }
  | { readonly is: "refused"; readonly id: FactId; readonly why: string };

/** Every old row's head and the fields each kind has. */
type Old = StoredHead & { readonly repo: Repo; readonly at: string };

/** Why an old row can't be classified, or null when it can (G9; cl-rv1's review, 3). */
const refusalOf = (row: Old, repo: Repo): string | null => {
  if (row.repo !== repo) return `it's of another repo, ${row.repo}, not ${repo}`;
  return timestampSchema.safeParse(row.at).success
    ? null
    : `its time, ${row.at}, hasn't exactly three digits after the second`;
};

const ANY_FACT = factOfSchema(FACTS);

/** A row made from an old one, its id given; or why it can't be. */
type Made =
  | { readonly is: "made"; readonly row: AnyKept }
  | { readonly is: "refused"; readonly why: string };

/**
 * The row a kind makes of `fields`, checked by the kind's schema first, so a refusal is in its
 * words; or why it can't be.
 */
const made = (id: FactId, author: Agent, type: FactType<DalboFacts>, fields: object): Made => {
  const schema: FactSchema = FACTS[type];
  const checked = schema.safeParse(fields);
  return checked.success
    ? { is: "made", row: { id, author, fact: ANY_FACT.parse({ type, ...fields }) } }
    : {
        is: "refused",
        why: `the ${type} it becomes isn't one this dalbo keeps: ${checked.error.issues.map((issue) => issue.message).join("; ")}`,
      };
};

/** An old row's head, refused, or its author once it's known it has one. */
const authorOf = (row: Old, repo: Repo): { readonly author: Agent } | { readonly why: string } => {
  if (row.author === null) return { why: "it has no author" };
  const why = refusalOf(row, repo);
  return why === null ? { author: row.author } : { why };
};

/** What one old row became: its new rows, a note nothing was read in, or why it's refused. */
interface Became {
  readonly rows: readonly AnyKept[];
  readonly notRead: boolean;
}

type Outcome =
  | { readonly is: "became"; readonly became: Became }
  | { readonly is: "refused"; readonly why: string };

const refusedFor = (why: string): Outcome => ({ is: "refused", why });

/** The rows made, or the first refused. */
const outcomeOf = (rows: readonly Made[], notRead: boolean): Outcome => {
  const kept: AnyKept[] = [];
  for (const each of rows) {
    if (each.is === "refused") return refusedFor(each.why);
    kept.push(each.row);
  }
  return { is: "became", became: { rows: kept, notRead } };
};

const ofSlice = (row: StoredOf<V1Facts, "slice">, given: ClassifyWith): Outcome => {
  const head = authorOf(row, given.repo.name);
  if ("why" in head) return refusedFor(head.why);
  return outcomeOf(
    [
      made(row.id, head.author, "sliceAdded", {
        atTime: row.at,
        repoId: given.repo.id,
        sliceId: row.slice,
        sliceName: row.name,
        parentSliceId: row.parent,
      }),
    ],
    false,
  );
};

const ofStart = (row: StoredOf<V1Facts, "sliceStarted">, given: ClassifyWith): Outcome => {
  const head = authorOf(row, given.repo.name);
  if ("why" in head) return refusedFor(head.why);
  return outcomeOf(
    [
      made(row.id, head.author, "sliceStartedOnBranch", {
        atTime: row.at,
        repoId: given.repo.id,
        sliceId: row.slice,
        sliceBranchName: row.branch,
        startsFromBranchName: row.onto,
        docLocation: row.plan,
        docBlob: row.planBlob,
        planDraftedIn: row.from,
      }),
    ],
    false,
  );
};

/** The label a note gives, on the row it's said of, signed by whoever runs the migration. */
const labelling = async (about: AnyKept, label: Label, given: ClassifyWith): Promise<Made> => {
  const fields = {
    atTime: given.at,
    aboutKind: about.fact.type,
    aboutId: about.id,
    label,
    labelsBlob: given.labelsBlob,
    labelledAtEntry: false,
    labelledBecause: null,
  };
  const id = await factId({ type: "rowLabelled", ...fields }, given.by);
  return made(id, given.by, "rowLabelled", fields);
};

/** An update's rows: its state's (the id kept), its owner's, or both; each a fact of its own. */
const updateRows = async (
  row: StoredOf<V1Facts, "sliceUpdate">,
  author: Agent,
  given: ClassifyWith,
): Promise<readonly Made[]> => {
  const of = { atTime: row.at, repoId: given.repo.id, sliceId: row.slice, note: row.note };
  const state =
    row.state === null ? null : { ...of, sliceState: row.state, stateReason: null, atCommit: null };
  const owner = row.owner === null ? null : { ...of, sliceOwner: row.owner };
  if (owner === null) {
    return state === null ? [] : [made(row.id, author, "sliceStateSet", state)];
  }
  if (state === null) {
    return [made(row.id, author, "sliceOwnerSet", owner)];
  }
  const ownerId = await factId({ type: "sliceOwnerSet", ...owner }, author);
  return [
    made(row.id, author, "sliceStateSet", state),
    made(ownerId, author, "sliceOwnerSet", owner),
  ];
};

const ofUpdate = async (
  row: StoredOf<V1Facts, "sliceUpdate">,
  given: ClassifyWith,
): Promise<Outcome> => {
  const head = authorOf(row, given.repo.name);
  if ("why" in head) return refusedFor(head.why);
  const rows = await updateRows(row, head.author, given);
  const [first] = rows;
  if (first === undefined) return refusedFor("it sets neither a state nor an owner");
  const label = row.note === null ? null : readNote(row.note);
  const labelled =
    label === null || first.is === "refused" ? [] : [await labelling(first.row, label, given)];
  return outcomeOf([...rows, ...labelled], row.note !== null && label === null);
};

/**
 * `classify`: every old row made into its new rows, in the kinds' order, then by the rows' own; or
 * the first row that can't be, by its id and why (implementation 6).
 */
export const classify = async (old: OldRows, given: ClassifyWith): Promise<Classified> => {
  const outcomes: (readonly [FactId, Outcome])[] = [
    ...old.slice.map((row) => [row.id, ofSlice(row, given)] as const),
    ...old.sliceStarted.map((row) => [row.id, ofStart(row, given)] as const),
  ];
  for (const row of old.sliceUpdate) {
    outcomes.push([row.id, await ofUpdate(row, given)]);
  }
  const rows: AnyKept[] = [];
  const from = new Map<FactId, readonly FactId[]>();
  const notRead: FactId[] = [];
  for (const [id, outcome] of outcomes) {
    if (outcome.is === "refused") return { is: "refused", id, why: outcome.why };
    rows.push(...outcome.became.rows);
    from.set(
      id,
      outcome.became.rows.map((kept) => kept.id),
    );
    if (outcome.became.notRead) notRead.push(id);
  }
  return { is: "classified", rows, from, notRead };
};
