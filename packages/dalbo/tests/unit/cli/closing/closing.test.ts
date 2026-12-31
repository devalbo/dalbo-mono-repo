import { describe, expect, it } from "vitest";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { slowOrConfig, slowRefused } from "#src/commands/store/refusals.ts";
import { TEN_SECONDS, type DalboFacts, type FactStore, storeFolderSchema } from "dalbo-facts";
import { lockedBySomebody } from "dalbo-facts/shared-test";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** A store's close, failing or not, after whatever the command did (slice-033, Design 6; cases 10 and 11, C8). */

const LOCKED = lockedBySomebody(storeFolderSchema.parse("/stores/a"), TEN_SECONDS.ms(), "sqlite");
const CLOSED = "dalbo: closing the store failed too: Error: the close's own";

/** A workspace whose store's close always fails, `more` put over what else it does. */
const closeFailing = (more: Partial<FactStore<DalboFacts>>) => {
  const fake = workspace({});
  const open: Facts["open"] = async (judged, choice) => {
    const opened = await fake.ctx.facts.open(judged, choice);
    return {
      ...opened,
      ...more,
      [Symbol.asyncDispose]: () => Promise.reject(new Error("the close's own")),
    };
  };
  return { ...fake, ctx: { ...fake.ctx, facts: { ...fake.ctx.facts, open } } };
};

describe("a close that fails after a command's refusal (C8)", () => {
  it("leaves the refusal the body gave as it is, and is said after it, on stderr", async () => {
    // Arrange
    const fake = closeFailing({});

    // Act
    const ran = await cli(fake, "slice", "set", "slice-999", "--state", "planned");

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/^dalbo: SLICE_NOT_FOUND: /u);
    expect(fake.printedError).toStrictEqual([CLOSED]);
  });

  it("leaves a lock held past its wait, thrown by the body, the refusal said for it", async () => {
    // Arrange
    const fake = closeFailing({ list: () => Promise.reject(LOCKED) });

    // Act
    const ran = await cli(fake, "slices");

    // Assert
    expect([ran.code, ran.printed[0]?.split(": ")[1]]).toStrictEqual([2, "STORE_LOCKED"]);
    expect(fake.printedError).toStrictEqual([CLOSED]);
  });

  it("is thrown, a crash, when the command did all it was asked", async () => {
    // Act, Assert
    await expect(cli(closeFailing({}), "slices")).rejects.toThrow("the close's own");
  });

  it("is thrown with the body's when that's no refusal", async () => {
    // Arrange
    const broken = new Error("broke");
    const running = slowRefused(Date.now, async () => {
      await using opened = new AsyncDisposableStack();
      opened.defer(() => Promise.reject(new Error("closing")));
      throw broken;
    });

    // Act, Assert
    await expect(running).rejects.toBeInstanceOf(SuppressedError);
    expect(slowOrConfig(broken, Date.now)).toBeNull();
  });
});

describe("what's thrown and is no error", () => {
  it("is known for no refusal, so it's thrown on whole", () => {
    // Arrange
    const plain = { type: "AbortError" };

    // Act
    const refusal = slowOrConfig(plain, Date.now);

    // Assert
    expect(refusal).toBeNull();
  });
});
