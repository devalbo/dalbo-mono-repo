import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import {
  type At,
  held,
  inJson,
  LINE,
  name,
  namesHeld,
  PAGE,
  records,
  recordsOver,
  refused,
  ROOT,
  TOP,
} from "./given.ts";

/** `records checkpoint` (slice-033b, Design 2), over a store in memory and git in memory: what it commits, and when. */

/** Where a path really is, when its first folder is a link, as macOS's `/var` is. */
const real = (path: z.input<typeof filePathSchema>) => filePathSchema.parse(`/private${path}`);

type LockIs = "held" | "free";
/** Whether the lock is held in the records made, free before there are any. */
const lockOf = (made: readonly At[]): LockIs =>
  made.some((at) => at.fake.json.lock.held.size > 0) ? "held" : "free";

describe("a checkpoint", () => {
  it("commits the logs, the pages, by-hand.md and the paths named, and nothing else changed", async () => {
    // Arrange
    const at = await records();
    for (const each of ["by-hand.md", "roadmap.md", "slices/slice-001/plan.md"]) {
      await at.git.file(name(`${ROOT}/${each}`), fileTextSchema.parse("words\n"));
    }

    // Act
    const { code, printed } = await cli(at.fake, ...LINE, `${ROOT}/roadmap.md`);

    // Assert
    expect([code, printed.length]).toStrictEqual([0, 1]);
    expect(printed[0]).toMatch(
      /^dalbo: committed [0-9a-f]{8} on records, files \d+: records: a line$/u,
    );
    const names = await namesHeld(at);
    expect(names).toStrictEqual(
      expect.arrayContaining([
        PAGE,
        `${ROOT}/slices.md`,
        `${ROOT}/by-hand.md`,
        `${ROOT}/roadmap.md`,
      ]),
    );
    const logged = names.some((each) => each.endsWith("slice.log.jsonl"));
    expect([logged, names.includes(name(`${ROOT}/slices/slice-001/plan.md`))]).toStrictEqual([
      true,
      false,
    ]);
    await expect(at.git.staged()).resolves.toStrictEqual([]);
  });

  it("writes a stale page first, saying how many, and commits it", async () => {
    // Arrange
    const at = await records();
    const right = at.files.get(inJson(PAGE));
    at.files.delete(inJson(PAGE));

    // Act
    const { printed } = await cli(at.fake, ...LINE);

    // Assert
    expect(printed[0]).toBe("dalbo: pages rendered again: 1");
    const ids = await held(at);
    expect(ids?.get(name(PAGE))).toBe(right);
  });
});

describe("a checkpoint whose root is written through a link", () => {
  it("finds the store in the repo when its root is written through a link, as git never gives it", async () => {
    // Arrange
    const at = await records();
    const ctx = {
      ...at.fake.ctx,
      files: { ...at.fake.ctx.files, realPath: (path: FilePath) => Promise.resolve(real(path)) },
      workingFolder: { ...at.fake.ctx.workingFolder, top: () => Promise.resolve(real(TOP)) },
    };

    // Act
    const { code } = await cli({ ...at.fake, ctx }, ...LINE);

    // Assert
    expect(code).toBe(0);
    const ids = await held(at);
    expect(ids?.has(name(PAGE))).toBe(true);
  });
});

describe("the lock, as a checkpoint is made", () => {
  it("stages while the lock is held, and commits once it's let go", async () => {
    // Arrange
    const locks: `${"stage" | "commit"} ${LockIs}`[] = [];
    const made: At[] = [];
    const at = await recordsOver("jsonl-fs", (git) => ({
      stage: (...given) => {
        locks.push(`stage ${lockOf(made)}`);
        return git.stage(...given);
      },
      commit: (...given) => {
        locks.push(`commit ${lockOf(made)}`);
        return git.commit(...given);
      },
    }));
    made.push(at);

    // Act
    await cli(at.fake, ...LINE);

    // Assert
    expect(locks).toStrictEqual(["stage held", "commit free"]);
  });
});

describe("what a checkpoint leaves out", () => {
  it("leaves a page kept by hand out, even in a folder named, but takes it named by itself", async () => {
    // Arrange
    const at = await records();
    at.files.set(inJson(PAGE), "kept by hand\n");

    // Act
    await cli(at.fake, ...LINE, `${ROOT}/slices`);

    // Assert
    const ids = await held(at);
    expect(ids?.has(name(PAGE))).toBe(false);

    // Act
    await cli(at.fake, ...LINE, PAGE);

    // Assert
    const files = await held(at);
    expect(files?.get(name(PAGE))).toBe("kept by hand\n");
  });

  it("never takes the store's own files or a half-written one, a folder named or not", async () => {
    // Arrange
    const at = await records();
    const never = [
      `${ROOT}/store/pages-stale.jsonl.writing`,
      `${ROOT}/store/days/2026-12-22.log.jsonl.writing`,
      `${PAGE}.writing`,
    ];
    for (const each of never) at.files.set(inJson(each), "half");

    // Act
    await cli(at.fake, ...LINE, "docs");

    // Assert
    const names = await namesHeld(at);
    expect(names.filter((each) => each.endsWith(".writing"))).toStrictEqual([]);

    // Act
    const { printed } = await cli(at.fake, ...LINE, ...never);

    // Assert
    expect(printed.join("\n")).toMatch(refused("PATH_NOT_CHANGED"));
  });
});
