/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/smells.ts at 7ce6e0de0; its closed sets are the contract's. */
import type { Context } from "@oxlint/plugins";
import type { SmellSite } from "#src/codeSmells/codeSmells.contract.ts";

/** The plugin's name, which oxlint puts before each rule's: `code-smells(let)`. */
export const PLUGIN_NAME = "code-smells";

/** A test's file: under `tests/`, `shared-test/` or `fixtures/`, or named `*.test.*`. */
const TEST_PATH = /(?:^|\/)(?:tests|shared-test|fixtures)\/|\.test\.[cm]?[jt]sx?$/u;

/** The part of its package `path`, from the repo's root, is in. */
export const partOf = (path: Context["filename"]): SmellSite["part"] =>
  TEST_PATH.test(path) ? "tests" : "src";

/**
 * The part the file being linted is in, by its path from where the lint runs, which is the repo's root: so a rule and the
 * count agree, wherever the repo itself is.
 */
export const partOfLinted = ({
  cwd,
  filename,
}: Pick<Context, "cwd" | "filename">): SmellSite["part"] =>
  partOf(filename.startsWith(`${cwd}/`) ? filename.slice(cwd.length + 1) : filename);
