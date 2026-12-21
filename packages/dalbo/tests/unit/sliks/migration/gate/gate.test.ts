import { describe, expect, it } from "vitest";
import { MIGRATION_GATE_CONDITIONS } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { migrateAs } from "../rows/world.ts";
import { append, edit, gate, gateWorld, refusal, reportAt } from "./gateWorld.ts";

/**
 * The gate (slice-012f's answers 34, 37): each author's last run read, the six conditions; held, a line each; each
 * failing alone, `MIGRATION_GATE_FAILED`, a line naming the condition, the author and the report's line.
 */

const KEY = { writer: "cl-vk7", number: 1 };

describe("the gate holding", () => {
  it("is a line each condition but the staging's, held, once every author has run", async () => {
    const result = await gate(await gateWorld());
    expect(result.success ? result.data : result.error.code).toEqual(
      MIGRATION_GATE_CONDITIONS.filter((condition) => condition !== "rows-as-staged").map(
        (condition) => ({ held: true, condition }),
      ),
    );
  });

  it("reads each author's last run: what an earlier run left waiting doesn't count", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", { kind: "waiting", on: "cl-rv1", message: KEY });
    await migrateAs(fake, "cl-vk7");
    expect(await refusal(fake)).toBeNull();
  });

  it("writes nothing", async () => {
    const fake = await gateWorld();
    const before = new Map(fake.files);
    await gate(fake);
    expect(fake.files).toEqual(before);
  });
});

describe("the gate failing a condition alone", () => {
  it("every-author-reported: an author with no report", async () => {
    const refused = await refusal(await gateWorld(["devalbo"]));
    expect(refused?.code).toBe("MIGRATION_GATE_FAILED");
    expect(refused?.words).toContain(
      `every-author-reported: devalbo: no report at ${reportAt("devalbo")}`,
    );
  });

  it("one-commit: an author's last run at another commit", async () => {
    const fake = await gateWorld();
    edit(fake, "cl-rv1", (text) => text.replace("c".repeat(40), "d".repeat(40)));
    expect((await refusal(fake))?.words).toContain(
      `one-commit: cl-rv1: {"kind":"run","author":"cl-rv1","commit":"${"d".repeat(40)}"`,
    );
  });
});

describe("the gate failing a condition of the last run alone", () => {
  it("nothing-waiting: a waiting line in an author's last run", async () => {
    const fake = await gateWorld();
    append(fake, "cl-vk7", { kind: "waiting", on: "cl-rv1", message: KEY });
    expect((await refusal(fake))?.words).toContain(
      `nothing-waiting: cl-vk7: {"kind":"waiting","on":"cl-rv1"`,
    );
  });

  it("differences-allowed: a difference whose why isn't on the list", async () => {
    const fake = await gateWorld();
    const line = {
      kind: "difference",
      why: "made-up",
      path: "p",
      was: "b".repeat(40),
      rendered: "b".repeat(40),
    };
    append(fake, "cl-vk7", line);
    expect((await refusal(fake))?.words).toContain(
      `differences-allowed: cl-vk7: ${JSON.stringify(line)}`,
    );
  });

  it("every-header-read: a message listed header-unread, its file counted", async () => {
    const fake = await gateWorld();
    append(fake, "cl-albo1", {
      kind: "listed",
      why: "header-unread",
      path: "p",
      line: "no header",
      forTheRecord: false,
    });
    edit(fake, "cl-albo1", (text) => text.replace('"files":1,', '"files":2,'));
    const words = (await refusal(fake))?.words ?? "";
    expect(words).toContain(`every-header-read: cl-albo1: {"kind":"listed","why":"header-unread"`);
    expect(words).not.toContain("counts-hold");
  });
});
