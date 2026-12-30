import { describe, expect, it } from "vitest";
import type { DalboFacts, FactOf } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { leaveWaiting, pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { joined } from "dalbo-facts/shared-test";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** Lines an older dalbo left in the pending file itself, as its author's next write takes them in. */

const PENDING = "/home/me/.local/share/dalbo/pending/0123456789ab.jsonl";

/** The first run SQLite holds that `is` says yes to. */
const runOf = (fake: Pick<Fake, "rows">, is: (run: FactOf<DalboFacts, "commandRan">) => boolean) =>
  [...fake.rows.sqlite.values()]
    .flatMap(({ fact }) => (fact.type === "commandRan" ? [fact] : []))
    .find((run) => is(run));

describe("a row from before slice-012a, scrubbed as it's drained (slice-012a, Design 4)", () => {
  it("scrubs a pending row's line, what it resolved to and why, as it's written in", async () => {
    // Arrange
    const fake = workspace({});
    await cli(fake, "slices", "--because", "first");

    // Act, Assert
    const told = await cli(fake, "slices", "--rely", "hunter2");
    expect(told.code).toBe(2);

    // Arrange
    const old = pendingText(fake, PENDING)
      .replaceAll('"dalbo slices', joined('"dalbo slices --relay ws', "://me:pw@host"))
      .replace('"first"', joined('"p', 'assword=hunter2"'));
    leaveWaiting(fake, PENDING, PENDING, old);

    // Act
    await cli(fake, "slice", "add", "--name", "one");

    // Assert
    const slices = runOf(fake, ({ commandName }) => commandName === "slices");
    expect(slices).toMatchObject({
      // the relay refuses an address with a login, so the line isn't read: --because's text withheld (A5)
      commandTyped: 'dalbo slices --relay "<withheld: a relay address>" --because <withheld>',
      invokedBecause: "password=<withheld: a named secret>",
    });
    expect(JSON.stringify(slices)).not.toContain("hunter2");
    expect(JSON.stringify(slices)).not.toContain("me:pw");
    const refused = runOf(fake, ({ resolvedToCommand }) => resolvedToCommand === null);
    expect(refused).toMatchObject({
      commandTyped: 'dalbo slices --relay "<withheld: a relay address>" --rely <withheld>',
    });
  });
});

describe("a long line at the drain (slice-012a, cl-rv1's V1)", () => {
  it("keeps a line cut inside a quote as its command, not withheld whole", async () => {
    // Arrange
    const fake = workspace({});
    await cli(fake, "slices");
    // As an older dalbo kept a long line: cut at 8,000 inside its quote.
    const cutLine = `dalbo slices --owner cl-vk7 "x ${"a".repeat(7960)}`;
    leaveWaiting(
      fake,
      PENDING,
      PENDING,
      pendingText(fake, PENDING).replace('"dalbo slices"', JSON.stringify(cutLine)),
    );

    // Act
    await cli(fake, "slice", "add", "--name", "one");

    // Assert
    expect(runOf(fake, ({ commandName }) => commandName === "slices")).toMatchObject({
      commandTyped: "dalbo slices --owner cl-vk7 <withheld>",
    });
  });
});
