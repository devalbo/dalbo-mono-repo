import { describe, expect, it } from "vitest";
import {
  factId,
  versionOneIdOf,
  blobSchema,
  timestampSchema,
  type Agent,
  agentSchema,
  repoSchema,
} from "dalbo-facts";
import {
  type Classified,
  type ClassifyWith,
  classify,
  type OldRows,
} from "#src/facts/migrating/classify.ts";
import { REPO_ID } from "dalbo-facts/shared-test";
import {
  v1SliceFact,
  v1SliceStartedFact,
  v1SliceUpdateFact,
} from "#tests/helpers/older/v1Facts.ts";

/** The classifier (slice-003a2a, implementation 6): version 1's rows into the kinds, pure. */

const BUILDER = agentSchema.parse("clanker-d-albo-1");
const MIGRATOR = agentSchema.parse("devalbo");

const GIVEN: ClassifyWith = {
  repo: { id: REPO_ID, name: repoSchema.parse("dalbo-mono-repo") },
  labelsBlob: blobSchema.parse("0123456789abcdef0123456789abcdef01234567"),
  by: MIGRATOR,
  at: timestampSchema.parse("2026-12-14T09:00:00.000Z"),
};

/** A fact of version 1's three kinds. */
type VersionOneFact =
  | ReturnType<typeof v1SliceFact>
  | ReturnType<typeof v1SliceUpdateFact>
  | ReturnType<typeof v1SliceStartedFact>;

/** A version-1 fact as its store lists it: its fields, its id version 1's way, and its author. */
const storedBy = async <F extends VersionOneFact>({ type, ...fields }: F, author: Agent | null) => {
  const id = await versionOneIdOf({ type, ...fields });
  return { ...fields, id, author };
};

/** The same, by the builder. */
const stored = <F extends VersionOneFact>(fact: F) => storedBy(fact, BUILDER);

const NONE: OldRows = { slice: [], sliceUpdate: [], sliceStarted: [] };

/** The classified rows, or the refusal, for these old rows. */
const classified = (old: Partial<OldRows>) => classify({ ...NONE, ...old }, GIVEN);

/** What was classified, where it wasn't refused. */
const madeOf = async (old: Partial<OldRows>) => {
  const result = await classified(old);
  if (result.is !== "classified") throw new Error("refused");
  return result;
};

/** Why it was refused; null where it wasn't. */
const whyIn = (result: Classified) => (result.is === "refused" ? result.why : null);

/** The rows, each kind and id, of what was classified; the refusal as it is. */
const rowsOf = async (old: Partial<OldRows>) => {
  const result = await classified(old);
  return result.is === "classified" ? result.rows : result;
};

describe("classify: a row that becomes one row keeps its id and author", () => {
  it("makes a slice a sliceAdded, and a start a sliceStartedOnBranch, their fields renamed", async () => {
    // Arrange
    const added = await stored(v1SliceFact({ parent: "slice-000" }));
    const started = await stored(v1SliceStartedFact());

    // Act, Assert
    const rows = await rowsOf({ slice: [added], sliceStarted: [started] });
    expect(rows).toStrictEqual([
      {
        id: added.id,
        author: BUILDER,
        fact: {
          type: "sliceAdded",
          atTime: "2026-12-05T23:10:39.894Z",
          repoId: REPO_ID,
          sliceId: "slice-001",
          sliceName: "promote the minimum from the archive",
          parentSliceId: "slice-000",
        },
      },
      {
        id: started.id,
        author: BUILDER,
        fact: {
          type: "sliceStartedOnBranch",
          atTime: "2026-12-05T23:11:02.117Z",
          repoId: REPO_ID,
          sliceId: "slice-001",
          sliceBranchName: "slice-001-promote-the-minimum",
          startsFromBranchName: "main",
          docLocation: "docs/dalbo/plans/slice-001-promote-the-minimum.md",
          docBlob: "89abcdef0123456789abcdef0123456789abcdef",
          planDraftedIn: "/tmp/plans/promote.md",
        },
      },
    ]);
  });
});

describe("classify: an update of one, the state or the owner", () => {
  it("makes an update of a state a sliceStateSet, and of an owner a sliceOwnerSet", async () => {
    // Arrange
    const state = await stored(v1SliceUpdateFact({ owner: null }));
    const owner = await stored(v1SliceUpdateFact({ state: null, note: "the builder" }));

    // Act, Assert
    const rows = await rowsOf({ sliceUpdate: [state, owner] });
    expect(rows).toStrictEqual([
      {
        id: state.id,
        author: BUILDER,
        fact: {
          type: "sliceStateSet",
          atTime: "2026-12-05T23:12:20.614Z",
          repoId: REPO_ID,
          sliceId: "slice-001",
          sliceState: "building",
          stateReason: null,
          atCommit: null,
          note: null,
        },
      },
      {
        id: owner.id,
        author: BUILDER,
        fact: {
          type: "sliceOwnerSet",
          atTime: "2026-12-05T23:12:20.614Z",
          repoId: REPO_ID,
          sliceId: "slice-001",
          sliceOwner: "clanker-d-albo-1",
          note: "the builder",
        },
      },
    ]);
  });
});

describe("classify: an update of both", () => {
  it("makes one of each, the state's keeping the id, the owner's its own, the same time and note", async () => {
    // Arrange
    const both = await stored(v1SliceUpdateFact({ note: "devalbo's own" }));

    // Act
    const result = await madeOf({ sliceUpdate: [both] });

    // Assert
    const [state, owner] = result.rows;
    expect([state?.id, state?.fact.type, owner?.fact.type]).toStrictEqual([
      both.id,
      "sliceStateSet",
      "sliceOwnerSet",
    ]);
    const expected = await factId(
      {
        type: "sliceOwnerSet",
        atTime: both.at,
        repoId: REPO_ID,
        sliceId: "slice-001",
        note: "devalbo's own",
        sliceOwner: "clanker-d-albo-1",
      },
      BUILDER,
    );
    expect(owner?.id).toBe(expected);
    expect(result.from.get(both.id)).toStrictEqual([both.id, owner?.id]);
    expect(result.notRead).toStrictEqual([both.id]);
  });
});

describe("classify: a note read into a label", () => {
  it("labels the row it's on, signed by whoever migrates, at the migration's time", async () => {
    // Arrange
    const landed = await stored(
      v1SliceUpdateFact({ owner: null, state: "landed-on-main", note: "landed at 944bb20" }),
    );

    // Act
    const result = await madeOf({ sliceUpdate: [landed] });

    // Assert
    const [state, label] = result.rows;
    const fields = {
      atTime: GIVEN.at,
      aboutKind: "sliceStateSet",
      aboutId: landed.id,
      label: "landed",
      labelsBlob: GIVEN.labelsBlob,
      labelledAtEntry: false,
      labelledBecause: null,
    };
    const id = await factId({ type: "rowLabelled", ...fields }, MIGRATOR);
    expect(label).toStrictEqual({
      id,
      author: MIGRATOR,
      fact: { type: "rowLabelled", ...fields },
    });
    expect(state?.fact).toMatchObject({ note: "landed at 944bb20" });
    expect(result.from.get(landed.id)).toStrictEqual([landed.id, label?.id]);
    expect(result.notRead).toStrictEqual([]);
  });
});

describe("classify: refused, nothing made", () => {
  it.each([
    ["one with no author", {}, null, "it has no author"],
    [
      "one of another repo",
      { repo: "another-repo" },
      BUILDER,
      "it's of another repo, another-repo, not dalbo-mono-repo",
    ],
    [
      "one whose time hasn't three digits after the second",
      { at: "2026-12-05T23:10:39.89Z" },
      BUILDER,
      "its time, 2026-12-05T23:10:39.89Z, hasn't exactly three digits after the second",
    ],
  ])("refuses %s, by its id", async (_case, fields, author, why) => {
    // Arrange
    const good = await stored(v1SliceFact({ slice: "slice-002" }));
    const bad = await storedBy(v1SliceFact(fields), author);

    // Act, Assert
    const result = await classified({ slice: [good, bad] });
    expect(result).toStrictEqual({ is: "refused", id: bad.id, why });
  });

  it("refuses an update that sets neither a state nor an owner", async () => {
    // Arrange
    const empty = await stored(v1SliceUpdateFact({ state: null, owner: null, note: "words" }));

    // Act, Assert
    const result = await classified({ sliceUpdate: [empty] });
    expect(result).toStrictEqual({
      is: "refused",
      id: empty.id,
      why: "it sets neither a state nor an owner",
    });
  });
});

describe("classify: refused, for what the new kinds won't take", () => {
  it("refuses an update of another repo, or one whose note is read, too long to keep", async () => {
    // Arrange
    const other = await stored(v1SliceUpdateFact({ repo: "another-repo" }));

    // Act, Assert
    const result = await classified({ sliceUpdate: [other] });
    expect(result).toMatchObject({ id: other.id });

    // Arrange
    const read = await stored(v1SliceUpdateFact({ note: `picked up ${"x".repeat(4000)}` }));

    // Act, Assert
    const found = await classified({ sliceUpdate: [read] });
    expect(found).toMatchObject({ id: read.id });
  });

  it("refuses a row whose new kind won't take a value, in the kind's words", async () => {
    // Arrange
    const long = await stored(v1SliceUpdateFact({ owner: null, note: "x".repeat(4001) }));
    const started = await stored(v1SliceStartedFact({ at: "2026-12-05T23:11:02Z" }));

    // Act
    const refused = await classified({ sliceUpdate: [long] });

    // Assert
    expect(refused).toMatchObject({ is: "refused", id: long.id });
    expect(whyIn(refused)).toMatch(/^the sliceStateSet it becomes isn't one this dalbo keeps: /u);

    // Act, Assert
    const result = await classified({ sliceStarted: [started] });
    expect(result).toMatchObject({ id: started.id });
  });
});
