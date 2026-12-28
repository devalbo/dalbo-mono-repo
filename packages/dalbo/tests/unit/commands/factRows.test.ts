import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { newestFirst, ofRepo } from "../../../src/commands/factRows.ts";
import { factIdSchema, timestampSchema, repoIdSchema } from "dalbo-facts";

const row = (at: z.input<typeof timestampSchema>, id: "a" | "b" | "z") => ({
  atTime: timestampSchema.parse(at),
  id: factIdSchema.parse(id.padEnd(22, "x")),
});

describe("newestFirst", () => {
  it("orders by time, then by id for facts of the same millisecond", () => {
    const older = row("2026-12-05T23:00:00.000Z", "z");
    const same = [row("2026-12-05T23:00:01.000Z", "a"), row("2026-12-05T23:00:01.000Z", "b")];
    expect([older, ...same].toSorted(newestFirst).map((each) => each.id[0])).toEqual([
      "b",
      "a",
      "z",
    ]);
  });
});

describe("ofRepo", () => {
  it("keeps one repo's rows, by its id", () => {
    const a = repoIdSchema.parse("aaaaaaaaaaaa");
    const rows = [{ repoId: a }, { repoId: repoIdSchema.parse("bbbbbbbbbbbb") }];
    expect(ofRepo(rows, a)).toEqual([{ repoId: a }]);
  });
});
