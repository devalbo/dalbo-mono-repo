import { describe, expect, it } from "vitest";
import { ANY_FACT, FACT_TYPES } from "../../../src/commands/factsCopy.ts";
import { FACTS } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { idOf } from "../../helpers/idOf.ts";
import { cli } from "../../helpers/cli.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import {
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "../../helpers/sliceFacts.ts";
import { workspace } from "../../helpers/sliceCommands.ts";

/** `dalbo facts copy` (slice-002a2, Design 5), on the fake's two stores. */

const COPY = ["facts", "copy"] as const;
const DEVALBO = agentSchema.parse("devalbo");
const OTHER = agentSchema.parse("cl-albo1");
const short = (fact: object, author: string | null) => idOf(fact, author).slice(0, 8);

describe("dalbo's facts, made again from a stored row", () => {
  it("covers every fact type in the schema, each parsed back as it was", () => {
    expect(FACT_TYPES).toEqual(Object.keys(FACTS));
    for (const fact of [sliceAddedFact(), stateSetFact(), sliceStartedOnBranchFact()]) {
      expect(ANY_FACT.parse(fact)).toEqual(fact);
    }
  });
});

describe("dalbo facts copy", () => {
  it("says there's nothing to copy when the stores agree", async () => {
    const fake = workspace();
    await cli(fake, "slice", "add", "--name", "agreed");
    expect(await cli(fake, ...COPY)).toEqual({ code: 0, printed: ["dalbo: nothing to copy"] });
  });

  it("copies Evolu's fact to SQLite as its own author, and the author's own fact to Evolu", async () => {
    const fake = workspace();
    const theirs = sliceAddedFact();
    const mine = sliceAddedFact({ sliceId: "slice-002" });
    fake.rows.evolu.set(idOf(theirs, OTHER), { fact: theirs, author: OTHER });
    fake.rows.sqlite.set(idOf(mine, DEVALBO), { fact: mine, author: DEVALBO });
    expect(await cli(fake, ...COPY)).toEqual({
      code: 0,
      printed: [
        `dalbo: copied sliceAdded slice-001 ${short(theirs, OTHER)} to sqlite`,
        `dalbo: copied sliceAdded slice-002 ${short(mine, DEVALBO)} to evolu`,
      ],
    });
    expect(fake.rows.sqlite.get(idOf(theirs, OTHER))?.author).toBe(OTHER);
    expect(fake.rows.evolu.get(idOf(mine, DEVALBO))?.author).toBe(DEVALBO);
    expect((await cli(fake, "slices")).code).toBe(0);
    expect((await cli(fake, ...COPY)).printed).toEqual(["dalbo: nothing to copy"]);
  });
});

describe("dalbo facts copy: what it leaves, and whose databases it reads", () => {
  it("leaves another author's fact for them to copy, and says so; and one with no author", async () => {
    const fake = workspace();
    const theirs = stateSetFact();
    const nobodys = sliceAddedFact({ sliceId: "slice-009" });
    fake.rows.sqlite.set(idOf(theirs, OTHER), { fact: theirs, author: OTHER });
    fake.rows.sqlite.set(idOf(nobodys, null), { fact: nobodys, author: null });
    expect(await cli(fake, ...COPY)).toEqual({
      code: 0,
      printed: [
        `dalbo: sliceAdded slice-009 ${short(nobodys, null)} isn't in evolu, and has no author, so no Evolu database takes it\n  start the stores again, as a store gone wrong is`,
        `dalbo: sliceStateSet slice-001 ${short(theirs, OTHER)} isn't in evolu, and it's cl-albo1's\n  cl-albo1 copies it: pnpm dalbo facts copy --author cl-albo1`,
      ],
    });
    expect(fake.rows.evolu.size).toBe(0);
  });

  it("reads every other author's Evolu database too, and never copies a fact with no author as the runner (cl-rp1's finding 8)", async () => {
    const fake = workspace({ authors: ["devalbo", "cl-albo1"] });
    const nobodys = sliceAddedFact();
    fake.rows.evolu.set(idOf(nobodys, null), { fact: nobodys, author: null });
    expect((await cli(fake, ...COPY)).printed).toEqual([
      `dalbo: sliceAdded slice-001 ${short(nobodys, null)} isn't in sqlite, and has no author, so SQLite won't take it as anyone's\n  start the stores again, as a store gone wrong is`,
    ]);
    expect(fake.opened.map(({ choice }) => `${choice.kind} ${choice.author}`)).toEqual([
      "sqlite devalbo",
      "reader cl-albo1",
      "evolu devalbo",
    ]);
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("refuses with no author, as every command that touches the stores does", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect((await cli(fake, ...COPY)).printed[0]).toMatch(/^dalbo: AUTHOR_REQUIRED: /u);
  });
});
