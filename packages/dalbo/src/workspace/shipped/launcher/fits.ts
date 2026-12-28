import type { Agent, FilePath, FileText } from "dalbo-facts";
import type { BuildName } from "#src/workspace/shipped/builtHere.contract.ts";

/**
 * What the launcher takes words for, with no schema loaded (slice-045d, Design 4): each by a pattern of its own, and a test holds each to the
 * schema it stands in for.
 */

const PATTERNS = {
  agent: /^[a-z0-9][a-z0-9-]{0,30}$/u,
  buildName: /^[0-9a-f]{12}-\d{8}T\d{9}Z$/u,
  path: /./u,
  text: /^/u,
};
interface Known {
  readonly agent: Agent;
  readonly buildName: BuildName;
  readonly path: FilePath;
  readonly text: FileText;
}

/** `word`, where it's one: a list of it alone, or of none. */
export const known = <Kind extends keyof Known>(
  kind: Kind,
  word: unknown,
): readonly Known[Kind][] =>
  [word].filter(
    (each): each is Known[Kind] => typeof each === "string" && PATTERNS[kind].test(each),
  );
