import { nonEmptyFreeText } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import type { commitSchema } from "dalbo-facts";
import { readJson, repoPathSchema } from "dalbo-limits";
import type { FileText, RepoPath } from "dalbo-limits";
import { z } from "zod";
import { LIST_FILE, movedRows } from "#src/codeSmells/check.ts";
import type { Moved } from "#src/codeSmells/check.ts";
import { codeSmellsListSchema, landingSmellsSchema } from "#src/codeSmells/codeSmells.contract.ts";
import type {
  CodeSmellsDaily,
  CodeSmellsList,
  SmellRow,
} from "#src/codeSmells/codeSmells.contract.ts";

/**
 * What a land on `main` did to the counts, read from git with no lint run: `pnpm check` passed at each, so its list is its
 * counts (slice-023's plan, Design 1).
 */

export type Commit = Inferred<typeof commitSchema>;

/** One commit of `main`'s first-parent line: the one before it, and each file it changed. */
export interface Landed {
  readonly commit: Commit;
  readonly before: Commit | null;
  readonly changed: readonly RepoPath[];
}

/** One with another before it. */
type Followed = Landed & { readonly before: Commit };

/** A file's text as it was at a commit, or null where git can't show it. */
export type TextAt = (commit: Commit, path: RepoPath) => FileText | null;

type Landing = CodeSmellsDaily["landings"][number];
/** A landing, and each row it raised. */
export interface Read {
  readonly landing: Landing;
  readonly raised: CodeSmellsDaily["raised"];
}

/** Each file that decides a count: the rules, which files are read, what puts a site in its package and part, and the caps' limits. */
const DECIDES =
  /^packages\/(?:lint\/(?:src\/(?:codeSmells\/(?:rules\/|counts\.ts$|oxlint\.json$|codeSmells\.contract\.ts$)|immutable\/)|bin\/smellsPlugin\.ts$)|limits\/(?:src\/(?:limits|folderSizes\/sizes)|bin\/nodePorts)\.ts$)/u;
/** The rules' own tests and fixtures, which go with them. */
const WITH_RULES = /^packages\/lint\/(?:tests|fixtures)\//u;
const CODE = /^(?:packages\/.+|[^/]+)\.[cm]?tsx?$/u;
const MANIFEST = repoPathSchema.parse("package.json");

/** Whether a land changed what's counted, its rules or the list: an archive of the records changes none. */
export const changesCounts = ({ changed }: Landed): boolean =>
  changed.some(
    (path) => CODE.test(path) || DECIDES.test(path) || path === LIST_FILE || path === MANIFEST,
  );

const manifestSchema = z.object({ devDependencies: z.object({ oxlint: z.unknown() }) });

const changedOxlint = ({ commit, before, changed }: Followed, textAt: TextAt): boolean => {
  if (!changed.includes(MANIFEST)) return false;
  const [was, is] = [before, commit].map((at) => {
    const read = readJson((path) => textAt(at, path), MANIFEST, manifestSchema);
    return read.kind === "read" ? read.value.devDependencies.oxlint : null;
  });
  return was !== is;
};

/** The packages whose code it changed, the rules and their tests apart. */
const packagesChanged = ({ changed }: Landed): ReadonlySet<unknown> =>
  new Set(
    changed
      .filter((path) => CODE.test(path) && !DECIDES.test(path) && !WITH_RULES.test(path))
      .map((path) => /^packages\/[^/]+/u.exec(path)?.[0] ?? "."),
  );

const kindOf = (
  landed: Followed,
  textAt: TextAt,
  was: CodeSmellsList,
  moved: readonly SmellRow[],
): Exclude<Landing["kind"], "unreadable"> => {
  if (!landed.changed.some((path) => DECIDES.test(path)) && !changedOxlint(landed, textAt))
    return "code";
  const held = new Set(was.rows.map(({ smell }) => smell));
  const packages = packagesChanged(landed);
  return moved.some(({ smell, package: folder }) => held.has(smell) && packages.has(folder))
    ? "mixed"
    : "classification";
};

const whySchema = nonEmptyFreeText("why its list couldn't be read");
const unreadable = (commit: Commit, why: unknown): Read => ({
  landing: { commit, kind: "unreadable", why: whySchema.parse(why) },
  raised: [],
});

const sum = (moves: readonly Moved[]) => moves.reduce((all, { by }) => all + by, 0);

/** What `landed` did, or null where there was no list before it: it's the one that brought the list, or one older. */
export const landingRead = (landed: Landed, textAt: TextAt): Read | null => {
  const { commit, before } = landed;
  if (before === null || textAt(before, LIST_FILE) === null) return null;
  const was = readJson((path) => textAt(before, path), LIST_FILE, codeSmellsListSchema);
  const is = readJson((path) => textAt(commit, path), LIST_FILE, codeSmellsListSchema);
  if (is.kind === "unusable") return unreadable(commit, is.why);
  if (was.kind === "unusable") return unreadable(commit, `the one before it: ${was.why}`);
  const { rose, fell } = movedRows(was.value.rows, is.value.rows);
  return {
    landing: landingSmellsSchema.parse({
      commit,
      kind: kindOf(
        { ...landed, before },
        textAt,
        was.value,
        [...rose, ...fell].map(({ row }) => row),
      ),
      added: sum(rose),
      removed: sum(fell),
    }),
    raised: rose.map(({ row, from }) => ({ row, from, commit })),
  };
};
