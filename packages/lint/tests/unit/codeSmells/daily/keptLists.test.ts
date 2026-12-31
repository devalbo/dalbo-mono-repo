import { describe, expect, it } from "vitest";
import { codeSmellsListSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { commitAt, dailyOver } from "#tests/helpers/repos/history.ts";
import { listOf } from "#tests/helpers/lists/smells.ts";
import type { Count } from "#tests/helpers/written.ts";

/** A list kept before a smell went, read still (slice-023l): `folder-reach`, in its rows and for later, as slice-051 had it. */

const { approvedBy, rows } = listOf(["any", 2], ["let", 5]);
const [ANY] = rows;
const FOR_LATER = [
  {
    smell: "folder-reach",
    laterFor: { is: "waits-for-a-slice", slice: "slice-065" },
    why: "it finds what it had missed",
    approvedBy,
  },
];
const goneAt = (most: Count) => ({ ...ANY, smell: "folder-reach", most });
const keptWith = (most: Count) => ({
  approvedBy,
  forLater: FOR_LATER,
  rows: [...rows, goneAt(most)],
});
const TODAY = listOf(["any", 2], ["let", 4]);

describe("the landings of a list that had a smell since gone", () => {
  it("are counted on both sides of the one it went at, its rows among what rose and fell", async () => {
    // Arrange
    const lands = [keptWith(7), keptWith(9), TODAY, TODAY].map((list) => ({ list }));

    // Act
    const { landings, raised } = await dailyOver(lands, null);

    // Assert
    expect(landings).toStrictEqual([
      { commit: commitAt(1), kind: "code", added: 2, removed: 0 },
      { commit: commitAt(2), kind: "code", added: 0, removed: 10 },
      { commit: commitAt(3), kind: "code", added: 0, removed: 0 },
    ]);
    expect(raised).toStrictEqual([{ row: goneAt(9), from: 7, commit: commitAt(1) }]);
  });
});

describe("a list kept at an earlier commit", () => {
  it("is read where it says nothing of what's for later, as each did before slice-023k", async () => {
    // Arrange
    const list = { approvedBy, rows };

    // Act
    const { landings } = await dailyOver([{ list }, { list }], null);

    // Assert
    expect(landings).toStrictEqual([{ commit: commitAt(1), kind: "code", added: 0, removed: 0 }]);
  });

  it("is read where a smell that's gone has a sentence for its approval, as slice-051's had", async () => {
    // Arrange
    const sentence = "devalbo, that day: yes";
    const kept = (most: Count) => ({
      list: { approvedBy: sentence, rows: [{ ...goneAt(most), approvedBy: sentence }] },
    });

    // Act
    const { landings, raised } = await dailyOver([kept(7), kept(9), { list: listOf() }], null);

    // Assert
    expect(landings).toStrictEqual([
      { commit: commitAt(1), kind: "code", added: 2, removed: 0 },
      { commit: commitAt(2), kind: "code", added: 0, removed: 9 },
    ]);
    expect(raised).toStrictEqual([{ row: goneAt(9), from: 7, commit: commitAt(1) }]);
  });

  it("is unreadable where it names a smell that never was", async () => {
    // Arrange
    const list = { approvedBy, rows: [{ ...ANY, smell: "folder-stretch" }] };

    // Act
    const { landings } = await dailyOver([{ list: TODAY }, { list }, { list: TODAY }], null);

    // Assert
    expect(landings.map(({ kind }) => kind)).toStrictEqual(["unreadable", "unreadable"]);
  });
});

describe("today's list", () => {
  it.each([
    ["a row", { approvedBy, rows: [goneAt(1)] }],
    ["what's for later", { approvedBy, forLater: FOR_LATER, rows }],
  ])("is refused where %s names a smell that's gone", (_where, list) => {
    // Act
    const { success } = codeSmellsListSchema.safeParse(list);

    // Assert
    expect(success).toBe(false);
  });
});
