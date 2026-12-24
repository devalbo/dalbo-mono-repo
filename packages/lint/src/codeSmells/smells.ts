/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/smells.ts at 7ce6e0de0. */
import type { Inferred } from "@brute-force-games/brands";
import { STORY_FOLDER } from "@brute-force-games/vitest-preset/stories";
import { z } from "zod";

/**
 * code-smells' closed sets (roadmap slice-221; the user, 2026-11-17: "i'd like to have thresholds,
 * per package"): the smells it counts, each one rule of its oxlint plugin by the same name, and the
 * parts of a package each counted on its own ("Own thresholds").
 */

/** Every smell counted, each its plugin's rule of the same name. */
const smellSchema = z.enum([
  "unknown",
  "any",
  "satisfies",
  "cast",
  "as-const",
  "non-null",
  "ts-suppression",
  "lint-disable",
  "loose-shape",
  "mutable",
  "untyped-argument",
  "deep-import",
  "folder-reach",
  "parent-import",
  "subfolder-import",
  "stray-re-export",
  "default-export",
  "let",
  "raw-type",
  "hand-narrowing",
  "aaa-crowded",
  "no-aaa",
  "near-file-cap",
  "near-function-cap",
]);
type Smell = Inferred<typeof smellSchema>;

/**
 * A package's three parts: its tests, its stories (slice-261d; the user, 2026-11-30: "Own part,
 * 'stories' (Recommended)"), and everything else in it.
 */
const partSchema = z.enum(["src", "stories", "tests"]);
type Part = Inferred<typeof partSchema>;

/** The plugin's name, which oxlint puts before each rule's: `code-smells(let)`. */
const PLUGIN_NAME = "code-smells";

/**
 * A test's file: under a `tests/` or `fixtures/` folder, or named `*.test.*` or `*.spec.*`, as the
 * lint's own test overrides find them (oxlint-config's base).
 */
const TEST_PATH = /(?:^|\/)(?:tests|fixtures)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/u;

/** A story's file, or its data's: under the stories' folder vitest-preset names. */
const STORY_PATH = new RegExp(`(?:^|/)${STORY_FOLDER}/`, "u");

/** The part of its package `path` is in: a test before a story, so a test of stories is a test. */
const partOf = (path: string): Part => {
  if (TEST_PATH.test(path)) {
    return "tests";
  }
  return STORY_PATH.test(path) ? "stories" : "src";
};

export type { Part, Smell };
export { PLUGIN_NAME, partOf, partSchema, smellSchema };
