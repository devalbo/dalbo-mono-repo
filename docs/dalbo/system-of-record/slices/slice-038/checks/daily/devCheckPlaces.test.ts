import { describe, expect, it } from "vitest";
import { z } from "zod";
import { changed, type Files, OURS, saidOf } from "./asked.ts";

/** DEVCHECK-05 (slice-038a): a package that loses a check, by its tag or its task, or gains one, is found by both names. */

const DALBO = "packages/dalbo/moon.yml";
const FACTS = "packages/facts/moon.yml";
const without = (gone: string): Files =>
  Object.fromEntries(Object.entries(OURS).filter(([file]) => file !== gone));

const keptSchema = z.record(z.string(), z.array(z.string()));
const keptIn = (files: Files) => keptSchema.parse(JSON.parse(files["dev-checks.json"] ?? ""));
/** Our files, with dev-checks.json written anew. */
const kept = (anew: (was: ReturnType<typeof keptIn>) => ReturnType<typeof keptIn>): Files => ({
  ...OURS,
  "dev-checks.json": JSON.stringify(anew(keptIn(OURS))),
});

/** What every package tagged `library` or `tool` is given. */
const GIVEN = ["coverage", "exclusions", "lint", "typecheck"];

describe("where each check runs", () => {
  // Its own `property` only adds inputs to what the tag brings: moon keeps it with no command, does nothing, and passes.
  it("has lost one where a package's tag is gone, though its own file still names the task", () => {
    expect(OURS[DALBO]).toMatch(/^ {2}property:$/mu);
    expect(saidOf(changed(DALBO, 'tags: ["tool", "property"]', 'tags: ["tool"]'))).toContain(
      "runs-elsewhere property dalbo gone",
    );
  });

  it("has lost one where the tag is misspelt", () => {
    expect(
      saidOf(changed(DALBO, 'tags: ["tool", "property"]', 'tags: ["tool", "properties"]')),
    ).toContain("runs-elsewhere property dalbo gone");
  });

  it("has lost all a package was given, where its tag or its file is gone", () => {
    const gone = GIVEN.map((check) => `runs-elsewhere ${check} facts gone`);
    expect(saidOf(changed(FACTS, 'tags: ["library"]', "tags: []"))).toEqual(gone);
    expect(saidOf(without(FACTS))).toEqual(gone);
  });

  it("has lost one a package excludes", () => {
    const text = `${OURS[FACTS] ?? ""}workspace:\n  inheritedTasks:\n    exclude: ["lint"]\n`;
    expect(saidOf({ ...OURS, [FACTS]: text })).toEqual(["runs-elsewhere lint facts gone"]);
  });

  it("has lost those a package no longer includes", () => {
    const text = `${OURS[FACTS] ?? ""}workspace:\n  inheritedTasks:\n    include: ["lint"]\n`;
    expect(saidOf({ ...OURS, [FACTS]: text })).toEqual(
      GIVEN.filter((check) => check !== "lint").map(
        (check) => `runs-elsewhere ${check} facts gone`,
      ),
    );
  });
});

describe("where each check runs, by its file", () => {
  it("has a new one where a package has a tag more, a task more, or excludes one no longer", () => {
    expect(saidOf(changed(FACTS, '["library"]', '["library", "property"]'))).toEqual([
      "runs-elsewhere property facts new",
    ]);
    const text = `${OURS[FACTS] ?? ""}tasks:\n  seams:\n    command: "vitest"\n`;
    expect(saidOf({ ...OURS, [FACTS]: text })).toEqual(["runs-elsewhere seams facts new"]);
    expect(
      saidOf(
        changed("packages/store-tests/moon.yml", '["coverage", "exclusions"]', '["coverage"]'),
      ),
    ).toEqual(["runs-elsewhere exclusions store-tests new"]);
  });

  it("has every one of a new package's, and the root's own as root", () => {
    const files = { ...OURS, "packages/planted/moon.yml": 'tags: ["library"]\nlayer: "library"\n' };
    expect(saidOf(files)).toEqual(GIVEN.map((check) => `runs-elsewhere ${check} planted new`));
    const root = changed("moon.yml", "\ntasks:\n", '\ntasks:\n  lint:\n    command: "oxlint"\n');
    expect(saidOf(root)).toEqual(["runs-elsewhere lint root new"]);
  });

  it("is held to dev-checks.json, whichever of the two was changed", () => {
    const files = kept((was) => ({ ...was, seams: ["dalbo", "facts"] }));
    expect(saidOf(files)).toEqual(["runs-elsewhere seams facts gone"]);
  });

  it("is all new where dev-checks.json says nothing", () => {
    const said = saidOf({ ...OURS, "dev-checks.json": "{}" });
    expect(said).toContain("runs-elsewhere typecheck brands new");
    expect(said).toContain("runs-elsewhere secrets-scan root new");
  });

  it("is refused where dev-checks.json is gone, or names what isn't a check", () => {
    expect(() => saidOf(without("dev-checks.json"))).toThrow();
    expect(() => saidOf(kept((was) => ({ ...was, planted: ["dalbo"] })))).toThrow();
  });
});

describe("a check that runs in no package", () => {
  // The file written again after a tag is lost agrees with moon's files, and would hide it (cl-rp1/422#1).
  it("is said, though dev-checks.json has been written again without it", () => {
    const { property: _gone, ...rest } = keptIn(OURS);
    const files = changed(DALBO, 'tags: ["tool", "property"]', 'tags: ["tool"]');
    expect(saidOf({ ...files, "dev-checks.json": JSON.stringify(rest) })).toEqual([
      "no-task property",
    ]);
  });

  it("is said where its one task is turned to nothing, by moon's word for it", () => {
    const files = changed(
      "moon.yml",
      '  sizes:\n    command: "node"',
      '  sizes:\n    command: "noop"',
    );
    expect(saidOf(files)).toEqual(["no-task sizes", "runs-elsewhere sizes root gone"]);
  });
});

describe("a moon file written another way", () => {
  // Read right, or refused, and never taken for fewer than there are.
  it.each([
    ["tags a line each", "tags:\n  - tool\n  - property", []],
    [
      "a tag in a comment",
      'tags: ["tool"] # "property"',
      ["no-task property", "runs-elsewhere property dalbo gone"],
    ],
  ])("is never read as well, unless it is: %s", (_name, tags, right) => {
    const files = changed(DALBO, 'tags: ["tool", "property"]', tags);
    const said = ((): readonly string[] | "refused" => {
      try {
        return saidOf(files);
      } catch {
        return "refused";
      }
    })();
    expect(["refused", right]).toContainEqual(said);
  });
});
