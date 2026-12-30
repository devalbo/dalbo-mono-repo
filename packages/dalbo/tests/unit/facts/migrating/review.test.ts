import { describe, expect, it } from "vitest";
import { sha256Of } from "#src/facts/export/manifest.ts";
import {
  versionOneIdOf,
  blobSchema,
  timestampSchema,
  agentSchema,
  repoSchema,
  type FactTypeName,
  fileTextSchema,
} from "dalbo-facts";
import { classify, type OldRows } from "#src/facts/migrating/classify.ts";
import { oldFilesOf } from "#src/facts/migrating/oldFiles.ts";
import { reviewText } from "#src/facts/migrating/review.ts";
import {
  reviewHashOf,
  reviewHashSchema,
  type Steps,
  stepsOf,
  stepsText,
} from "#src/facts/migrating/steps.ts";
import { REPO_ID } from "dalbo-facts/shared-test";
import {
  v1SliceFact,
  v1SliceStartedFact,
  v1SliceUpdateFact,
} from "#tests/helpers/older/v1Facts.ts";

/** What the first run writes beside the store: `old.zip`'s files, `review.md`, `steps.json`. */

const BUILDER = agentSchema.parse("clanker-d-albo-1");
const AT = timestampSchema.parse("2026-12-14T09:00:00.000Z");
const HASH = reviewHashSchema.parse("0123456789ab");

const stored = async <
  F extends { readonly type: FactTypeName | "slice" | "sliceUpdate" | "sliceStarted" },
>({
  type,
  ...fields
}: F) => {
  const id = await versionOneIdOf({ type, ...fields });
  return { ...fields, id, author: BUILDER };
};

const decoded = (bytes: Uint8Array | undefined) => new TextDecoder().decode(bytes);

describe("old.zip's files", () => {
  it("writes a CSV a kind of version 1's, in time then id order, ids and authors first", async () => {
    // Arrange
    const later = await stored(v1SliceFact({ slice: "slice-002", name: "a, quoted" }));
    const earlier = await stored(v1SliceFact({ at: "2026-12-05T23:00:00.000Z" }));

    // Act
    const files = oldFilesOf({ slice: [later, earlier], sliceUpdate: [], sliceStarted: [] });

    // Assert
    expect(files.map(({ name, rows }) => [name, rows])).toStrictEqual([
      ["slice.csv", 2],
      ["sliceUpdate.csv", 0],
      ["sliceStarted.csv", 0],
    ]);
    expect(decoded(files[0]?.bytes).split("\r\n")).toStrictEqual([
      "id,author,repo,slice,name,parent,plan,at",
      `${earlier.id},clanker-d-albo-1,dalbo-mono-repo,slice-001,promote the minimum from the archive,,docs/dalbo/plans/slice-001-promote-minimum.md,2026-12-05T23:00:00.000Z`,
      `${later.id},clanker-d-albo-1,dalbo-mono-repo,slice-002,"a, quoted",,docs/dalbo/plans/slice-001-promote-minimum.md,2026-12-05T23:10:39.894Z`,
      "",
    ]);
  });
});

describe("old.zip's files: two rows at one time", () => {
  it("orders them by id", async () => {
    // Arrange
    const one = await stored(v1SliceFact({ slice: "slice-002" }));
    const other = await stored(v1SliceFact({ slice: "slice-003" }));

    // Act
    const [file] = oldFilesOf({ slice: [one, other], sliceUpdate: [], sliceStarted: [] });

    // Assert
    const ids = decoded(file?.bytes)
      .split("\r\n")
      .slice(1, 3)
      .map((line) => line.split(",")[0]);
    expect(ids).toStrictEqual([one.id, other.id].toSorted());
  });
});

describe("steps.json", () => {
  const steps: Steps = { madeAt: AT, hash: HASH, stores: ["sqlite"], rebuilt: [], moving: null };

  it("reads back what it writes, and nothing that isn't its", () => {
    // Act, Assert
    expect(stepsOf(stepsText(steps))).toStrictEqual(steps);
    expect(stepsOf(fileTextSchema.parse("{ not json"))).toBeNull();
    expect(stepsOf(fileTextSchema.parse(JSON.stringify({ ...steps, stores: [] })))).toBeNull();
  });

  it("takes a review's hash from the start of new.zip's SHA-256", async () => {
    // Arrange
    const zip = new TextEncoder().encode("new.zip's bytes");

    // Act, Assert
    const reviewHash = await reviewHashOf(zip);
    const hash = await sha256Of(zip);
    expect(reviewHash).toBe(hash.slice(0, 12));
  });
});

/** Two slices: one added, its state set with a note read, its owner with one not, and a start. */
const oldRows = async (): Promise<OldRows> => {
  const kept = await stored(v1SliceFact());
  const update = await stored(v1SliceUpdateFact({ owner: null, note: "picked up | by\ncl-vk7" }));
  const second = await stored(v1SliceUpdateFact({ state: null, note: "devalbo's own" }));
  const started = await stored(v1SliceStartedFact());
  return {
    slice: [kept],
    sliceUpdate: [update, second],
    sliceStarted: [started],
  };
};

/** What the first run's classifier makes of `old`. */
const madeOf = async (old: OldRows) => {
  const classified = await classify(old, {
    repo: { id: REPO_ID, name: repoSchema.parse("dalbo-mono-repo") },
    labelsBlob: blobSchema.parse("0123456789abcdef0123456789abcdef01234567"),
    by: agentSchema.parse("devalbo"),
    at: AT,
  });
  if (classified.is !== "classified") throw new Error("refused");
  return classified;
};

describe("review.md", () => {
  it("names each old row beside its new ones, the notes read and not, and how to go on", async () => {
    // Arrange
    const old = await oldRows();
    const classified = await madeOf(old);

    // Act
    const text = reviewText(old, classified, {
      at: AT,
      repo: "dalbo-mono-repo",
      hash: HASH,
      stores: ["sqlite", "evolu"],
      asMe: " --author devalbo",
    });

    // Assert
    const [state, owner] = old.sliceUpdate;
    const label = classified.rows.find((kept) => kept.fact.type === "rowLabelled");
    expect(text.split(AT)).toHaveLength(2);
    const said = [
      `| slice-001 | slice ${String(old.slice[0]?.id)} | sliceAdded ${String(old.slice[0]?.id)} |`,
      `| slice-001 | sliceUpdate ${String(state?.id)} | sliceStateSet ${String(state?.id)}<br>rowLabelled ${String(label?.id)} |`,
      `| ${String(state?.id)} | picked up \\| by<br>cl-vk7 | picked-up |`,
      `| ${String(owner?.id)} | devalbo's own |`,
      "Made at 2026-12-14T09:00:00.000Z, of dalbo-mono-repo: 4 rows of version 1 into 5.",
    ];
    expect(said.filter((words) => !text.includes(words))).toStrictEqual([]);
    expect(text.trimEnd().split("\n").slice(-2)).toStrictEqual([
      "    DALBO_STORE=sqlite pnpm dalbo facts migrate --reviewed 0123456789ab --author devalbo",
      "    DALBO_STORE=evolu pnpm dalbo facts migrate --reviewed 0123456789ab --author devalbo",
    ]);
  });
});

describe("review.md, given rows its classification doesn't name", () => {
  it("says what it can't find plainly, rather than failing", async () => {
    // Arrange
    const slice = await stored(v1SliceFact());
    const rows = await oldRows();
    const old = { ...rows, slice: [slice] };

    // Act
    const text = reviewText(
      old,
      { is: "classified", rows: [], from: new Map([[slice.id, [slice.id]]]), notRead: [slice.id] },
      { at: AT, repo: "dalbo-mono-repo", hash: HASH, stores: ["sqlite"], asMe: "" },
    );

    // Assert
    expect(text).toContain(`| slice-001 | slice ${slice.id} | ? ${slice.id} |`);
    expect(text).toContain(`| ${slice.id} |  |`);
  });
});
