import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { wholeRun } from "#src/commands/store/migrating/whole/wholeRun.ts";
import { errorOf } from "#tests/helpers/plainError.ts";
import { SET_UP } from "#tests/helpers/storeConfigs.ts";
import { SQLITE_OLDER } from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { EVOLU, SQLITE } from "./leftThere.ts";
import { refusedBy } from "./ranOver.ts";
import { underOf } from "./underOf.ts";

/** A run of `facts migrate` over every store that's refused before anything is changed (slice-062h, Design 3 and 9). */

describe("what no run can go through", () => {
  it("is refused as any command is, where every store is gone", async () => {
    // Arrange
    const seen: typeof SET_UP = { ...SET_UP, [SQLITE]: "absent", [EVOLU]: "absent" };

    // Act
    const { fake, result } = await underOf(SET_UP, {}, (under) =>
      wholeRun({ ...under, seen }, null),
    );

    // Assert
    expect(errorOf(result).code).toBe("STORE_MISSING");
    expect(fake.layout.migrated).toStrictEqual([]);
  });

  it("is a file of a stopped run's that can't be gone by", async () => {
    // Act
    const { layout, said } = await refusedBy(SQLITE_OLDER, {
      migrateLeft: {
        is: "unusable",
        file: filePathSchema.parse("/store/dalbo-store-migrating.json"),
        why: shownWords("not JSON"),
      },
    });

    // Assert
    expect(said.message).toMatch(/can't be used: not JSON/u);
    expect(layout.migrated).toStrictEqual([]);
  });
});

describe("a dalbo that isn't released", () => {
  it("brings up no shared store, and changes nothing", async () => {
    // Arrange
    const shared = filePathSchema.parse("/shared");
    const seen = SQLITE_OLDER;

    // Act
    const { result, fake } = await underOf(seen, {}, (under) =>
      wholeRun(
        {
          ...under,
          ctx: {
            ...under.ctx,
            files: { ...under.ctx.files, realPath: () => Promise.resolve(shared) },
            itself: {
              ...under.ctx.itself,
              landed: () => Promise.resolve({ is: "not-landed", why: "commit" }),
            },
          },
        },
        null,
      ),
    );

    // Assert
    expect(errorOf(result).code).toBe("DALBO_UNRELEASED");
    expect(fake.layout.migrated).toStrictEqual([]);
  });
});
