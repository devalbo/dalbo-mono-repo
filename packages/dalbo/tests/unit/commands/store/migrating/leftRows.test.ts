import { factTypeNameSchema, type OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { fakeStore } from "#tests/helpers/fakeFolder/storeWords.ts";
import { ALBO1, oldIdOf, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { EVOLU_OLDER, migrated } from "./storesBehind.ts";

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

/** SQLite with `rows`, and an older Evolu that has none and says `why` it won't take them; what's said of them at the end. */
const saidLast = async (rows: readonly OldRow[], why: CantTakeWhy) => {
  const { code, words } = await migrated(EVOLU_OLDER, {
    toMigrate: ({ holds }) =>
      holds.map((store) => {
        const own = store === "sqlite" ? rows : [];
        const there = { isThere: () => true, broughtUp: nobody, rewritten: nobody };
        const one = fakeStore(store, there, () => Promise.resolve(own));
        return { ...one, keeping: { ...one.keeping, cantTake: saying(why) } };
      }),
  });
  const lines = words.split("\n");
  return { code, last: lines.slice(lines.findIndex((line) => line.includes(" isn't in "))) };
};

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
