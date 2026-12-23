import { describe, expect, it } from "vitest";
import { z } from "zod";
import { changed, type Files, OURS, saidOf } from "./asked.ts";

/** DEVCHECK-05 (slice-038a): a package that loses a check, by its tag or its task, or gains one, is found by both names. */

const DALBO = "packages/dalbo/moon.yml";
const FACTS = "packages/facts/moon.yml";
const without = (gone: string): Files =>
  Object.fromEntries(Object.entries(OURS).filter(([file]) => file !== gone));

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

  it("has lost one where the tag is misspelt, or is a comment's", () => {
    for (const tags of ['tags: ["tool", "properties"]', 'tags: ["tool"] # "property"'])
      expect(saidOf(changed(DALBO, 'tags: ["tool", "property"]', tags))).toContain(
        "runs-elsewhere property dalbo gone",
      );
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
    const kept = z
      .record(z.string(), z.array(z.string()))
      .parse(JSON.parse(OURS["dev-checks.json"] ?? ""));
    const files = {
      ...OURS,
      "dev-checks.json": JSON.stringify({ ...kept, seams: ["dalbo", "facts"] }),
    };
    expect(saidOf(files)).toEqual(["runs-elsewhere seams facts gone"]);
  });

  it("isn't taken as agreed where dev-checks.json is gone, or says nothing", () => {
    expect(() => saidOf(without("dev-checks.json"))).toThrow("dev-checks.json");
    expect(() => saidOf({ ...OURS, "dev-checks.json": "{}" })).toThrow();
  });

  // A list may be written a line each: read right, or refused, and never taken for none.
  it("is never read as fewer than there are, where moon's file is written another way", () => {
    const files = changed(DALBO, 'tags: ["tool", "property"]', "tags:\n  - tool\n  - property");
    const said = ((): readonly string[] | "refused" => {
      try {
        return saidOf(files);
      } catch {
        return "refused";
      }
    })();
    expect(["refused", []]).toContainEqual(said);
  });
});
