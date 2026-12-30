import { factTypeNameSchema, type OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { fakeStore } from "#tests/helpers/fakeFolder/storeWords.ts";
import { ALBO1, oldIdOf, VK7 } from "#tests/helpers/older/oldMessages.ts";
import type { FolderPorts, TooBig } from "#src/adapters/folderPorts.ts";
import { wholeRun } from "#src/commands/store/migrating/whole/wholeRun.ts";
import { EVOLU_OLDER, migrated } from "./storesBehind.ts";
import { underOf } from "#tests/unit/commands/store/migrating/whole/underOf.ts";

/** Rows that `facts migrate` can't give a store: said, and the rest goes on (slice-062h, Design 9). */

type CantTake = StoreToMigrate["keeping"]["cantTake"];
type CantTakeWhy = Awaited<ReturnType<CantTake>>[number]["why"];
const saying =
  (why: CantTakeWhy): CantTake =>
  (_runner, rows) =>
    Promise.resolve(
      rows.map(({ id, author, fact }) => ({
        row: { id, author, type: factTypeNameSchema.parse(fact.type) },
        why,
      })),
    );
const sliceOf = (letter: "A" | "B" | "C" | "D", author: OldRow["author"]): OldRow => ({
  type: "sliceAdded",
  id: oldIdOf(letter),
  author,
  fields: rawRowOf("sliceAdded", { sliceId: "slice-014" }),
});
const nobody = () => Promise.resolve([]);

/** SQLite with `rows`, and an older Evolu that has none and says `why` it won't take them. */
const givenRows =
  (rows: readonly OldRow[], why: CantTakeWhy, isThere: boolean): FolderPorts["storesToMigrate"] =>
  ({ holds }) =>
    holds.map((store) => {
      const own = store === "sqlite" ? rows : [];
      const there = {
        isThere: () => store === "sqlite" || isThere,
        broughtUp: nobody,
        rewritten: nobody,
      };
      const one = fakeStore(store, there, () => Promise.resolve(own));
      return { ...one, keeping: { ...one.keeping, cantTake: saying(why) } };
    });

/** What's said of them at the end. */
const saidLast = async (rows: readonly OldRow[], why: CantTakeWhy) => {
  const { code, words } = await migrated(EVOLU_OLDER, { toMigrate: givenRows(rows, why, true) });
  const lines = words.split("\n");
  return { code, last: lines.slice(lines.findIndex((line) => line.includes(" isn't in "))) };
};

/** What whoever makes the stores whole is told no store of theirs will ever take. */
const toldTooBig = async (rows: readonly OldRow[], why: CantTakeWhy, isThere: boolean) => {
  const told: TooBig[] = [];
  await underOf(
    { ...EVOLU_OLDER, evolu: isThere ? "there" : "absent" },
    { toMigrate: givenRows(rows, why, isThere) },
    (under) => {
      const { ctx } = under;
      const wholeOf: typeof ctx.facts.wholeOf = (asked) => {
        told.push(...asked.tooBig);
        return ctx.facts.wholeOf(asked);
      };
      return wholeRun({ ...under, ctx: { ...ctx, facts: { ...ctx.facts, wholeOf } } }, null);
    },
  );
  return told;
};

describe("rows left, as the stores are made whole", () => {
  it.each<{ readonly why: CantTakeWhy; readonly told: readonly TooBig[] }>([
    { why: "too-big", told: [{ store: "evolu", id: oldIdOf("A") }] },
    { why: "its-author-isnt-here", told: [] },
  ])("are named where they're $why only if no copy could give them", async (at) => {
    // Act
    const told = await toldTooBig([sliceOf("A", ALBO1)], at.why, true);

    // Assert
    expect(told).toStrictEqual(at.told);
  });

  it("are named where the store is made again too", async () => {
    // Act
    const told = await toldTooBig([sliceOf("A", ALBO1)], "too-big", false);

    // Assert
    expect(told).toStrictEqual([{ store: "evolu", id: oldIdOf("A") }]);
  });
});

describe("rows that an older store can't be given", () => {
  it("are said once for each of their authors, who copies them, and the run goes on", async () => {
    // Act
    const said = await saidLast(
      [sliceOf("A", VK7), sliceOf("B", ALBO1), sliceOf("C", VK7)],
      "its-author-isnt-here",
    );

    // Assert
    const TILL = "  till then a command that reads rows of its kind is refused";
    expect(said).toStrictEqual({
      code: 0,
      last: [
        "dalbo: sliceAdded slice-014 AAAAAAAA isn't in evolu, and it's cl-vk7's",
        "  sliceAdded slice-014 CCCCCCCC isn't in evolu, and it's cl-vk7's",
        "  cl-vk7 copies it: pnpm dalbo facts copy --author cl-vk7",
        TILL,
        "dalbo: sliceAdded slice-014 BBBBBBBB isn't in evolu, and it's cl-albo1's",
        "  cl-albo1 copies it: pnpm dalbo facts copy --author cl-albo1",
        TILL,
      ],
    });
  });
});

describe("rows that no copy can give an older store", () => {
  it("are said to be over its size, whoever copies them", async () => {
    // Act
    const said = await saidLast([sliceOf("A", VK7)], "too-big");

    // Assert
    expect(said).toStrictEqual({
      code: 0,
      last: [
        "dalbo: sliceAdded slice-014 AAAAAAAA isn't in evolu: it's over the size evolu takes, whoever copies it",
        "  a command that reads rows of its kind is refused, and dalbo has no way on for this yet",
      ],
    });
  });

  it("are said to have no author, where they've none", async () => {
    // Act
    const said = await saidLast([sliceOf("D", null)], "too-big");

    // Assert
    expect(said).toStrictEqual({
      code: 0,
      last: [
        "dalbo: sliceAdded slice-014 DDDDDDDD isn't in evolu, and has no author, so it won't take it as anyone's",
        "  start the stores again, as a store gone wrong is",
      ],
    });
  });
});
