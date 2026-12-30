import { type ShownWords, shownWords } from "dalbo-brands";
import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { evoluFolderSchema, evoluUnreadable } from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import type { Writing } from "#src/recording/trouble/storeFault.contract.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { factsWith } from "#tests/helpers/fakeFolder/factsWith.ts";
import { copyTold, eachLacking, whole, wroteAs } from "./lacking.ts";

/** `facts copy` where a store has what it lacked, and fails only as it closes (slice-033d2, Design 2; cl-vk7/802#3). */

/** A fake whose stores each lack something, `store` failing with `thrown` as it closes, once it has kept what it lacked. */
const closingBadly = async (store: HeldStore, thrown: Error): Promise<Fake> => {
  const fake = await eachLacking({});
  const { facts } = fake.ctx;
  const open: typeof facts.open = async (judged, choice) => {
    const opened = await facts.open(judged, choice);
    if (choice.kind !== store) return opened;
    const kept = new Set<HeldStore>();
    return {
      ...opened,
      keep: async (rows) => {
        const written = await opened.keep(rows);
        kept.add(store);
        return written;
      },
      [Symbol.asyncDispose]: async () => {
        await opened[Symbol.asyncDispose]();
        // fails loudly: the fault this is for
        if (kept.size > 0) throw thrown;
      },
    };
  };
  return { ...fake, ctx: { ...fake.ctx, facts: factsWith(facts, { open }) } };
};

describe("facts copy, a store failing only as it closes", () => {
  it.each<{
    readonly at: HeldStore;
    readonly said: ShownWords;
    readonly writing: Writing;
    readonly after: readonly HeldStore[];
  }>([
    {
      at: "sqlite",
      said: shownWords(
        "kept in sqlite, and not in evolu, which lacked 1 of them, and jsonl-fs, which lacked 1 of them",
      ),
      writing: wroteAs("kept", "not-kept", "not-kept"),
      after: ["sqlite"],
    },
    {
      at: JSONL_FS,
      said: shownWords("kept in sqlite, evolu and jsonl-fs"),
      writing: wroteAs("kept", "kept", "kept"),
      after: ["sqlite", "evolu", JSONL_FS],
    },
  ])("says $at has them, and which others", async ({ at, said, writing, after }) => {
    // Arrange
    const fake = await closingBadly(at, new Error("disk full"));

    // Act
    const { words, told } = await copyTold(fake);
    const held = await whole(fake);

    // Assert
    expect(words).toMatch(
      new RegExp(`^dalbo: STORE_WRITE_FAILED: ${at} failed once it had them \\(disk full\\)`, "u"),
    );
    expect(words).toContain(`${said}: put that right`);
    expect(told).toMatchObject([{ stores: [at], writing }]);
    expect(held).toStrictEqual(after);
  });
});

describe("facts copy, Evolu failing only as it closes", () => {
  it("says SQLite and Evolu have them, the JSON store's turn not come", async () => {
    // Arrange
    const folder = evoluFolderSchema.parse("/store/dalbo-db-evolu");
    const spoilt = evoluUnreadable(folder, { is: "folder" }, new Error("disk full"));
    const fake = await closingBadly("evolu", spoilt);

    // Act
    const { words, told } = await copyTold(fake);
    const held = await whole(fake);

    // Assert
    expect(words).toMatch(/^dalbo: STORE_UNREADABLE: /u);
    expect(told).toMatchObject([
      { stores: ["evolu"], writing: wroteAs("kept", "kept", "not-kept") },
    ]);
    expect(held).toStrictEqual(["sqlite", "evolu"]);
  });
});
