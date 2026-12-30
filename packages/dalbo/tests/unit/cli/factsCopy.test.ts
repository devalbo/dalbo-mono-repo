import { describe, expect, it } from "vitest";
import { ANY_FACT } from "#src/facts/anyFact.ts";
import { FACT_TYPES, FACTS, agentSchema } from "dalbo-facts";
import {
  idOf,
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "dalbo-facts/shared-test";
import { cli } from "#tests/helpers/cli.ts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** `dalbo facts copy` (slice-002a2, Design 5), on the fake's two stores. */

const COPY = ["facts", "copy"];
const DEVALBO = agentSchema.parse("devalbo");
const OTHER = agentSchema.parse("cl-albo1");
const short = (...of: Parameters<typeof idOf>) => idOf(...of).slice(0, 8);

describe("dalbo's facts, made again from a stored row", () => {
  it("covers every fact type in the schema, each parsed back as it was", () => {
    // Act, Assert
    expect(FACT_TYPES).toStrictEqual(Object.keys(FACTS));
    for (const fact of [sliceAddedFact({}), stateSetFact({}), sliceStartedOnBranchFact({})]) {
      expect(ANY_FACT.parse(fact)).toStrictEqual(fact);
    }
  });
});

describe("dalbo facts copy", () => {
  it("says there's nothing to copy when the stores agree", async () => {
    // Arrange
    const fake = workspace({});
    await cli(fake, "slice", "add", "--name", "agreed");

    // Act, Assert
    await expect(cli(fake, ...COPY)).resolves.toStrictEqual({
      code: 0,
      printed: ["dalbo: nothing to copy"],
    });
  });

  it("copies Evolu's fact to SQLite as its own author, and the author's own fact to Evolu", async () => {
    // Arrange
    const fake = workspace({});
    const theirs = sliceAddedFact({});
    const mine = sliceAddedFact({ sliceId: "slice-002" });
    fake.rows.evolu.set(idOf(theirs, OTHER), { fact: theirs, author: OTHER });
    fake.rows.sqlite.set(idOf(mine, DEVALBO), { fact: mine, author: DEVALBO });

    // Act, Assert
    const told = await cli(fake, ...COPY);
    expect(told).toStrictEqual({
      code: 0,
      printed: [
        `dalbo: copied sliceAdded slice-001 ${short(theirs, OTHER)} to sqlite`,
        `dalbo: copied sliceAdded slice-002 ${short(mine, DEVALBO)} to evolu`,
      ],
    });
    expect(fake.rows.sqlite.get(idOf(theirs, OTHER))?.author).toBe(OTHER);
    expect(fake.rows.evolu.get(idOf(mine, DEVALBO))?.author).toBe(DEVALBO);
    const slices = await cli(fake, "slices");
    expect(slices.code).toBe(0);
    const copied = await cli(fake, ...COPY);
    expect(copied.printed).toStrictEqual(["dalbo: nothing to copy"]);
  });
});

describe("dalbo facts copy: what it leaves, and whose databases it reads", () => {
  it("leaves another author's fact for them to copy, and says so; and one with no author", async () => {
    // Arrange
    const fake = workspace({});
    const theirs = stateSetFact({});
    const nobodys = sliceAddedFact({ sliceId: "slice-009" });
    fake.rows.sqlite.set(idOf(theirs, OTHER), { fact: theirs, author: OTHER });
    fake.rows.sqlite.set(idOf(nobodys, null), { fact: nobodys, author: null });

    // Act, Assert
    const told = await cli(fake, ...COPY);
    expect(told).toStrictEqual({
      code: 0,
      printed: [
        `dalbo: sliceAdded slice-009 ${short(nobodys, null)} isn't in evolu, and has no author, so it won't take it as anyone's\n  start the stores again, as a store gone wrong is`,
        `dalbo: sliceStateSet slice-001 ${short(theirs, OTHER)} isn't in evolu, and it's cl-albo1's\n  cl-albo1 copies it: pnpm dalbo facts copy --author cl-albo1`,
      ],
    });
    expect(fake.rows.evolu.size).toBe(0);
  });

  it("reads Evolu once, as its open gives it, and never copies a fact with no author as the runner (cl-rp1's finding 8; slice-030)", async () => {
    // Arrange
    const fake = workspace({});
    const nobodys = sliceAddedFact({});
    fake.rows.evolu.set(idOf(nobodys, null), { fact: nobodys, author: null });

    // Act, Assert
    const told = await cli(fake, ...COPY);
    expect(told.printed).toStrictEqual([
      `dalbo: sliceAdded slice-001 ${short(nobodys, null)} isn't in sqlite, and has no author, so it won't take it as anyone's\n  start the stores again, as a store gone wrong is`,
    ]);
    expect(fake.opened.map(({ choice }) => `${choice.kind} ${choice.author}`)).toStrictEqual([
      "sqlite devalbo",
      "evolu devalbo",
    ]);
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("refuses with no author, as every command that touches the stores does", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });

    // Act, Assert
    const told = await cli(fake, ...COPY);
    expect(told.printed[0]).toMatch(/^dalbo: AUTHOR_REQUIRED: /u);
  });
});
