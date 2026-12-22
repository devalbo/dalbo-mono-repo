import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** Done, a contract has no stub left (slice-033a): each of its stubs' bodies throws `notBuilt`. */

const SRC = join(import.meta.dirname, "../../../../src");

describe("no stub left in src/", () => {
  it("calls notBuilt nowhere", () => {
    const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter((file) =>
      file.endsWith(".ts"),
    );
    expect(files.length).toBeGreaterThan(100);
    expect(
      files.filter((file) => readFileSync(join(SRC, file), "utf8").includes("notBuilt")),
    ).toEqual([]);
  });
});
