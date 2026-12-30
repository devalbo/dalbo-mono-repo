import { type ShownWords, shownWords } from "dalbo-brands";
import type { CheckReport, PortsAt } from "dalbo-limits";
import type { Expression, ImportDeclaration, Program } from "oxc-parser";
import { reachedFrom } from "#src/imports/reachedBy.ts";
import type { SourceFile } from "./closedSetLists.ts";
import { type Argv, type Fault, type SyntaxCheck, syntaxCheckRun } from "./syntaxCheck.ts";

/**
 * vitest-configs-by-preset, `node packages/lint/bin/vitestConfigs.ts [<root>]` (slice-031h2, Design 7): each config Vitest is given
 * is made by one of dalbo-vitest-preset's functions, which are what ask for its workers. One made by hand would have as many as
 * Vitest likes, on top of everybody's.
 */

type SourceText = ImportDeclaration["source"]["value"];

const CONFIG = /^(?:packages\/[^/]+\/)?vitest(?:\.[^/]+)?\.config\.[cm]?[jt]s$/u;
/** The preset by its name, and by the root's way to it. */
const PRESET = /^(?:dalbo-vitest-preset|#packages\/vitest-preset\/src\/index\.ts)$/u;
/** The preset's own way to it, by a dot or by its name for it. */
const ENTRY = "packages/vitest-preset/src/index.ts";
/** Those that ask for workers: `settingsOf` and the rest don't, and are for within one of these. */
const MAKES = new Set([
  shownWords("everyPackageConfig"),
  shownWords("packageConfig"),
  shownWords("packageIntegrationConfig"),
  shownWords("packagePropertyConfig"),
  shownWords("withWorkers"),
]);

/** What `name` is called where it's imported from, as `from` says that is; nothing where it isn't from there. */
const importedAs = (
  program: Program,
  name: ShownWords,
  from: (source: SourceText) => boolean,
): ShownWords | undefined => {
  const [found] = program.body.flatMap((each) =>
    each.type === "ImportDeclaration" && from(each.source.value)
      ? each.specifiers.flatMap((one) =>
          one.type === "ImportSpecifier" &&
          one.imported.type === "Identifier" &&
          one.local.name === name
            ? [shownWords(one.imported.name)]
            : [],
        )
      : [],
  );
  return found;
};

const MERGES = shownWords("mergeConfig");
/**
 * Whether what's exported is a call to one that asks, or Vitest's own `mergeConfig` round such a call: that adds to it, and
 * takes nothing out, so what stops a run with more workers than it was given is still there.
 */
const isMade = (
  program: Program,
  exported: Expression,
  path: SourceFile["path"],
): ReturnType<typeof CONFIG.test> => {
  if (exported.type !== "CallExpression" || exported.callee.type !== "Identifier") return false;
  const [first] = exported.arguments;
  const name = shownWords(exported.callee.name);
  const makes = importedAs(
    program,
    name,
    (source) => PRESET.test(source) || reachedFrom(path, source) === ENTRY,
  );
  if (makes !== undefined) return MAKES.has(makes);
  const merges = importedAs(program, name, (source) => source === "vitest/config");
  return (
    merges === MERGES &&
    first !== undefined &&
    first.type !== "SpreadElement" &&
    isMade(program, first, path)
  );
};

const NONE: Fault = {
  of: "no-default-export",
  said: shownWords("has no default export for Vitest to take"),
};
const BY_HAND: Fault = {
  of: "made-by-hand",
  said: shownWords("isn't made by a function of dalbo-vitest-preset that asks for workers"),
};

const CHECK: SyntaxCheck = {
  name: shownWords("vitest-configs-by-preset"),
  usage: shownWords("usage: node packages/lint/bin/vitestConfigs.ts [<root>] [--json]"),
  reads: (path) => CONFIG.test(path),
  faultsIn: (program, path): readonly Fault[] => {
    const exported = program.body.find((each) => each.type === "ExportDefaultDeclaration");
    if (exported === undefined) return [NONE];
    const { declaration } = exported;
    const made = declaration.type === "CallExpression" && isMade(program, declaration, path);
    return made ? [] : [BY_HAND];
  },
  toDo: shownWords(
    "export packageConfig(import.meta.dirname), or withWorkers(…) round its own settings",
  ),
};

export const vitestConfigsRun = (argv: Argv, portsAt: PortsAt): Promise<CheckReport> =>
  syntaxCheckRun(CHECK, argv, portsAt);
