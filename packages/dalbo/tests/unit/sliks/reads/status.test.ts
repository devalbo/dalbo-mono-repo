import { describe, expect, it } from "vitest";
import { cli } from "../../../helpers/cli.ts";
import type { Fake } from "../../../helpers/fakeContext.ts";
import { countOf, rx, tx, txWorld } from "../../../helpers/across/txWorld.ts";

/**
 * `dalbo status [--agent <agent>]` (slice-012e, Design 3; STATUS-01 and STATUS-02 as units): a line
 * an agent the rows name, its messages unseen and owed, its slices part the stub's fixed words.
 */

const STUB = "slices: in item 101's view, not yet";

/** cl-rv1 owes cl-vk7's request; devalbo hasn't seen a message; cl-rp1 owns a slice. */
const world = async (): Promise<Fake> => {
  const fake = await txWorld();
  await tx(fake, "please look", "--to", "cl-rv1");
  await tx(fake, "for the record", "--to", "devalbo");
  await rx(fake, "cl-rv1", "--author", "cl-rv1");
  await cli(fake, "slice", "add", "--name", "a slice", "--owner", "cl-rp1");
  return fake;
};

describe("status (STATUS-01)", () => {
  it("a line each agent, by name, two spaces after it, the stub's words", async () => {
    const fake = await world();
    const before = countOf(fake);
    expect(await cli(fake, "status")).toEqual({
      code: 0,
      printed: [
        [
          `  cl-rp1  messages: 0 unseen, 0 owed  ${STUB}`,
          `  cl-rv1  messages: 0 unseen, 1 owed  ${STUB}`,
          `  cl-vk7  messages: 0 unseen, 0 owed  ${STUB}`,
          `  devalbo  messages: 1 unseen, 0 owed  ${STUB}`,
        ].join("\n"),
      ],
    });
    expect(countOf(fake)).toBe(before);
  });

  it("no agent named by the rows: no agents yet", async () => {
    expect(await cli(await txWorld(), "status")).toEqual({ code: 0, printed: ["no agents yet"] });
  });
});

describe("status --agent (STATUS-02; answers 7 and 16)", () => {
  it("that agent's line alone; one the rows don't name, at nought", async () => {
    const fake = await world();
    expect((await cli(fake, "status", "--agent", "cl-rv1")).printed).toEqual([
      `  cl-rv1  messages: 0 unseen, 1 owed  ${STUB}`,
    ]);
    expect((await cli(fake, "status", "--agent", "cl-zz9")).printed).toEqual([
      `  cl-zz9  messages: 0 unseen, 0 owed  ${STUB}`,
    ]);
    expect((await cli(await txWorld(), "status", "--agent", "cl-zz9")).printed).toEqual([
      `  cl-zz9  messages: 0 unseen, 0 owed  ${STUB}`,
    ]);
  });
});
