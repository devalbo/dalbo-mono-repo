import { shownWords } from "dalbo-brands";
import { storeFolderSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { NO_VERSION } from "#src/recording/conditions.ts";
import { storeProblemSchema } from "dalbo-store-interface";
import type { StoreFault } from "#src/recording/trouble/watch/troublePorts.ts";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import { fakeContext, path } from "#tests/helpers/fakeContext.ts";
import { DEVALBO } from "#tests/helpers/sliceCommands.ts";
import { bench, named, only, RUN, SINCE } from "./bench.ts";

/** A command is as it was, watched or not; and one run in another is judged by itself (slice-033d, Designs 2 and 3). */

const SECRET = "the words of a message";
const sayLast = () => {
  throw new Error("no stderr");
};
const noGit = () => Promise.reject(new Error("no git"));
const failing = (thrown: Error | typeof SECRET) =>
  vi.fn<() => Promise<never>>().mockRejectedValue(thrown);

describe("what's watched (slice-033d)", () => {
  it("gives what it gave, with nothing to watch by, and is given its own context", async () => {
    // Arrange
    const { ctx } = fakeContext({});

    // Act
    const gave = await watching(ctx, RUN, (inner) => Promise.resolve(inner));

    // Assert
    expect(gave).toBe(ctx);
  });

  it("gives what it gave though its report can't be kept, and says why", async () => {
    // Arrange
    const at = bench({ keeps: "throws" });

    // Act
    const gave = await watching(at.ctx, RUN, () => {
      at.waited("folder", 90, "refused");
      return Promise.resolve("done");
    });

    // Assert
    expect(gave).toBe("done");
    expect(at.last).toStrictEqual([
      "dalbo: trouble: label: refused the folder lock: not kept: no such disk",
    ]);
  });
});

describe("a watch that goes wrong, or has no name (slice-033d)", () => {
  it("is changed by nothing that goes wrong with its watch", async () => {
    // Arrange
    const at = bench({});
    const ctx = { ...at.ctx, trouble: { ...at.ctx.trouble, sayLast } };

    // Act, Assert
    await expect(
      watching(ctx, RUN, () => {
        at.waited("folder", 90, "refused");
        return Promise.resolve("done");
      }),
    ).resolves.toBe("done");
  });

  it("is `dalbo` where its words named no command, and has the usual time", async () => {
    // Arrange
    const at = bench({});

    // Act
    await watching(at.ctx, { ...RUN, name: null }, () => {
      at.waited("folder", 90, "refused");
      return Promise.resolve("done");
    });

    // Assert
    expect(only(at)?.command).toBe("dalbo");
  });
});

describe("a report made where something's missing (slice-033d)", () => {
  it("is kept in a test's store's own folder, run in no repo", async () => {
    // Arrange
    const at = bench({});
    const ctx = {
      ...at.ctx,
      env: { ...at.ctx.env, testStoreDir: storeFolderSchema.parse("/a-store") },
    };

    // Act
    await watching(ctx, { ...RUN, cwd: path("/elsewhere") }, () => {
      at.waited("folder", 90, "refused");
      return Promise.resolve("done");
    });

    // Assert
    expect([...at.files.keys()]).toStrictEqual(["/a-store/trouble/1.json"]);
  });

  it("is kept with no version, where which dalbo it is can't be told", async () => {
    // Arrange
    const at = bench({});
    const ctx = { ...at.ctx, itself: { ...at.ctx.itself, running: noGit } };

    // Act
    await watching(ctx, RUN, () => {
      at.waited("folder", 90, "refused");
      return Promise.resolve("done");
    });

    // Assert
    expect(only(at)?.dalbo).toBe(NO_VERSION);
  });
});

describe("what's thrown (slice-033d)", () => {
  it("is passed on as it is, and told by its name and never its words", async () => {
    // Arrange
    const at = bench({});
    const error = new TypeError(SECRET);

    // Act
    const run = watching(at.ctx, RUN, failing(error));

    // Assert
    await expect(run).rejects.toBe(error);
    expect(only(at)).toMatchObject({
      ended: true,
      troubles: [{ is: "unknown-error", name: "TypeError", code: null }],
    });
    expect(JSON.stringify([...at.files.values(), ...at.last])).not.toContain(SECRET);
  });

  it("is the command's own, where closing its stores threw as well, and both are passed on", async () => {
    // Arrange
    const at = bench({});
    const both = new SuppressedError(new RangeError("close"), new TypeError(SECRET), "both");

    // Act
    const run = watching(at.ctx, RUN, failing(both));

    // Assert
    await expect(run).rejects.toBe(both);
    expect(only(at)?.troubles).toMatchObject([{ is: "unknown-error", name: "TypeError" }]);
  });

  it("is told though it's no error", async () => {
    // Arrange
    const at = bench({});

    // Act
    const run = watching(at.ctx, RUN, failing(SECRET));

    // Assert
    await expect(run).rejects.toBe(SECRET);
    expect(only(at)?.troubles).toMatchObject([{ is: "unknown-error", name: "Error" }]);
    expect(JSON.stringify([...at.files.values()])).not.toContain(SECRET);
  });
});

describe("a command run in another, as a line of `dalbo cmd` (slice-033d, Design 2)", () => {
  it("tells of what's thrown once, by the one it was thrown in", async () => {
    // Arrange
    const at = bench({});
    const run = watching(at.ctx, named("cmd"), (ctx) =>
      watching(ctx, RUN, failing(new Error(SECRET))),
    );

    // Act
    await expect(run).rejects.toThrow(SECRET);

    // Assert
    expect(only(at)?.command).toBe("label");
  });

  it("has its own waits and holds, and the one round it has the rest", async () => {
    // Arrange
    const at = bench({});

    // Act
    await watching(at.ctx, named("cmd"), async (ctx) => {
      at.held("sqlite", 60);
      await watching(ctx, RUN, () => {
        at.waited("folder", 90, "refused");
        return Promise.resolve("done");
      });
      at.held("sqlite", 70);
    });

    // Assert
    const each = [...at.files.values()].map(({ command, waits, holds }) => ({
      command,
      waits: waits.length,
      holds: holds.map(({ ms }) => ms),
    }));
    expect(each).toStrictEqual([
      { command: "label", waits: 1, holds: [] },
      { command: "cmd", waits: 0, holds: [60, 70] },
    ]);
  });
});

describe("a store's fault (slice-033d, Design 3)", () => {
  const NOT_TAKEN: Parameters<StoreFault>[0] = {
    code: "STORE_WRITE_FAILED",
    stores: ["sqlite"],
    problem: storeProblemSchema.parse({ is: "sqlite", number: 1811 }),
    row: { type: shownWords("sliceAdded"), author: DEVALBO, at: SINCE, dalbo: null },
    where: { is: "database", of: null, making: false },
    writing: null,
  };
  const DIFFER: Parameters<StoreFault>[0] = {
    code: "STORE_PARITY",
    stores: ["jsonl-fs"],
    problem: storeProblemSchema.parse({ is: "differ", facts: 3 }),
    row: null,
    where: null,
    writing: null,
  };

  it("is told with the row it was over, or none where that isn't known", async () => {
    // Arrange
    const at = bench({});

    // Act
    await watching(at.ctx, RUN, ({ storeFault }) => {
      storeFault?.(NOT_TAKEN);
      storeFault?.(DIFFER);
      return Promise.resolve("done");
    });

    // Assert
    expect(only(at)?.troubles).toStrictEqual([
      {
        is: "store-fault",
        ...NOT_TAKEN,
        message: "SQLite error 1811: a trigger refused the row",
      },
      { is: "store-fault", ...DIFFER, message: "3 facts differ" },
    ]);
  });
});
