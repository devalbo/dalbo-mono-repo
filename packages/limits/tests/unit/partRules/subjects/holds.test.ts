import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { HOLDS } from "#src/partRules/subjects/holds.ts";
import {
  holdsSchema,
  MAY_USE,
  PROGRAMS,
  rowSchema,
  type Subject,
  subjectSchema,
  usedAcrossSchema,
} from "#src/partRules/subjects/subjects.contract.ts";
import { everyHeld, heldBy } from "#src/partRules/subjects/whose.ts";
import { SRC } from "./given.ts";

/** Whose each file of dalbo's is (slice-049c, Design 3), and what each part may use (Design 1). */

const WORDS_AND_GROUND: readonly Subject[] = ["ground", "words"];

describe("whose each file is", () => {
  it("is never the program's by HOLDS, which would let it use everything unasked", () => {
    // Act
    const held = holdsSchema.safeParse([{ path: `${SRC}/sliks`, subject: "program" }]);

    // Assert
    expect(held.success).toBe(false);
  });

  it("has no path of the program's, nor one that ends in a `/`, which would hold nothing", () => {
    // Act
    const programs = HOLDS.filter(({ path }) => PROGRAMS.includes(path));
    const ended = HOLDS.filter(({ path }) => path.endsWith("/"));

    // Assert
    expect([...programs, ...ended]).toStrictEqual([]);
  });
});

describe("what holds a file", () => {
  it.each([
    ["the longer path's", `${SRC}/sliks/deep/a.ts`, "slices"],
    ["its folder's", `${SRC}/sliks/a.ts`, "messages"],
    ["the program's, by the contract", `${SRC}/catalog/commands/a.ts`, "program"],
    ["another's, inside a folder of the program's", `${SRC}/catalog/commands/words.ts`, "words"],
  ])("is %s", (_whose, file, subject) => {
    // Arrange
    const holds = holdsSchema.parse([
      { path: `${SRC}/sliks`, subject: "messages" },
      { path: `${SRC}/sliks/deep`, subject: "slices" },
      { path: `${SRC}/catalog/commands/words.ts`, subject: "words" },
    ]);

    // Act
    const held = heldBy(repoPathSchema.parse(file), everyHeld(holds));

    // Assert
    expect(held?.subject).toBe(subject);
  });

  it("is nobody's where a path only begins the same", () => {
    // Arrange
    const holds = holdsSchema.parse([{ path: `${SRC}/sliks`, subject: "messages" }]);

    // Act
    const held = heldBy(repoPathSchema.parse(`${SRC}/sliksOther.ts`), everyHeld(holds));

    // Assert
    expect(held).toBeNull();
  });
});

describe("what the contract refuses", () => {
  const twice = { path: `${SRC}/sliks`, subject: "messages" };
  const used = { file: `${SRC}/runs/a.ts`, line: 1, uses: `${SRC}/runs/b.ts`, from: "runs" };

  it.each([
    ["a path that's held twice", holdsSchema.safeParse([twice, twice])],
    ["a use of the part's own", usedAcrossSchema.safeParse({ ...used, to: "runs" })],
    ["a use that's let by", usedAcrossSchema.safeParse({ ...used, to: "ground" })],
    ["a row of a part and itself", rowSchema.safeParse({ subject: "runs", uses: "runs", most: 1 })],
  ])("is %s", (_what, { success }) => {
    // Act, Assert
    expect(success).toBe(false);
  });

  it("isn't a use that may not be", () => {
    // Act
    const { success } = usedAcrossSchema.safeParse({ ...used, to: "stores" });

    // Assert
    expect(success).toBe(true);
  });
});

describe("what each part may use", () => {
  it.each(subjectSchema.exclude(["program", "ground", "words"]).options)(
    "is the ground and the words alone, for %s",
    (part) => {
      // Act, Assert
      expect(MAY_USE[part]).toStrictEqual(WORDS_AND_GROUND);
    },
  );

  it("has no row for a pair that may be", () => {
    // Act
    const row = rowSchema.safeParse({ subject: "messages", uses: "ground", most: 1 });

    // Assert
    expect(row.success).toBe(false);
  });
});
