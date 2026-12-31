import { shownWords } from "dalbo-brands";
import { repoIdSchema, storeFolderSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { unreleasedOn } from "#src/commands/store/migrating/released.ts";
import {
  type BuiltFrom,
  buildSchema,
  type RunningDalbo,
} from "#src/workspace/shipped/build.contract.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";

/** slice-045b, Design 9: a build on the shared store is asked what it was built from, and git nothing. */

const REPO = repoIdSchema.parse("0123456789ab");
const SHARED = storeFolderSchema.parse(`/home/me/.local/share/dalbo/${REPO}`);
const ELSEWHERE = storeFolderSchema.parse(`/elsewhere/${REPO}`);
const builtFrom = (from: BuiltFrom): RunningDalbo => ({
  kind: "built",
  build: buildSchema.parse({
    builtAt: "2026-12-24T16:00:00.000Z",
    commit: "a".repeat(40),
    from,
    content: "c".repeat(64),
    files: 1,
  }),
});
const UNKNOWN: RunningDalbo = { kind: "built-unknown", why: shownWords("build.json is gone") };

describe("a build and the shared store", { tags: ["slice:045b"] }, () => {
  it.for<[RunningDalbo, ReturnType<typeof shownWords> | null]>([
    [builtFrom("landed"), null],
    [builtFrom("not-on-main"), shownWords("it was built from a commit that hadn't landed on main")],
    [builtFrom("uncommitted"), shownWords("it was built with changes that weren't committed")],
    [builtFrom("archived"), null],
    [UNKNOWN, shownWords("it can't say which build it is: build.json is gone")],
  ])("%o: %s", async ([running, why]) => {
    // Arrange: git, asked at all, would fail, and that's a refusal of its own.
    const { ctx } = fakeContext({ code: { running, landed: "fails" } });

    // Act, Assert
    await expect(unreleasedOn(ctx, SHARED, REPO)).resolves.toBe(why);
  });

  it("is refused in dalbo's own repo from an archive, which can't say whether it landed", async () => {
    // Arrange
    const { ctx } = fakeContext({ code: { running: builtFrom("archived"), landed: "fails" } });
    const own = repoIdSchema.parse("a5e9d7879587");
    const shared = storeFolderSchema.parse(`/home/me/.local/share/dalbo/${own}`);

    // Act, Assert
    await expect(unreleasedOn(ctx, shared, own)).resolves.toBe(
      "it was built from an archive, which can't say whether it landed",
    );
  });

  it("is never refused on a store of its own", async () => {
    // Arrange
    const { ctx } = fakeContext({ code: { running: UNKNOWN } });

    // Act, Assert
    await expect(unreleasedOn(ctx, ELSEWHERE, REPO)).resolves.toBeNull();
  });
});
