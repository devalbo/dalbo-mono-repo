/** From bfg-mono-repo's tooling/scripts/src/workspace/workspaceFile.ts and workspace.ts at 7ce6e0de0. */
import { matchesGlob, posix } from "node:path";
import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type FileText, type Ports, repoPathSchema } from "dalbo-limits";
import { z } from "zod";

/** A repo's packages, by its pnpm-workspace.yaml: read by its own simple shape, and refused in any other, so no YAML parser is needed. */

const WORKSPACE_FILE = repoPathSchema.parse("pnpm-workspace.yaml");
const ROOT = filePathSchema.parse(".");

const workspaceGlobSchema = defaultBranded("WorkspaceGlob", z.string().min(1)).schema();
type WorkspaceGlob = Inferred<typeof workspaceGlobSchema>;
const lineNumberSchema = counted("a line of pnpm-workspace.yaml", z.int().positive());

type GlobsRead =
  | { readonly kind: "read"; readonly globs: readonly WorkspaceGlob[] | null }
  | { readonly kind: "unreadable"; readonly line: Inferred<typeof lineNumberSchema> };

const HEAD = /^packages:/u;
const HEAD_ALONE = /^packages:\s*(?:#.*)?$/u;
const NONE = /^packages:\s*\[\s*\]\s*(?:#.*)?$/u;
const ENTRY =
  /^\s*- +(?:"(?<double>[^"]+)"|'(?<single>[^']+)'|(?<bare>[^\s"'#[{&*!|>][^\s]*))\s*(?:#.*)?$/u;
const PASSED_BY = /^\s*(?:#.*)?$/u;
const MORE = /^(?:\s|-|#|$)/u;

/** A line of the file, as `split` gives it. */
type Line = ReturnType<FileText["split"]>[number];

const globIn = (line: Line) => {
  const groups = ENTRY.exec(line)?.groups;
  return workspaceGlobSchema.safeParse(groups?.["double"] ?? groups?.["single"] ?? groups?.["bare"])
    .data;
};

/** The `packages:` list, null where the file has none. */
export const workspaceGlobsIn = (text: FileText): GlobsRead => {
  const lines = text.split(/\r?\n/u);
  const named = lines.find((line) => HEAD.test(line));
  if (named === undefined) return { kind: "read", globs: null };
  const head = lines.indexOf(named);
  if (NONE.test(named)) return { kind: "read", globs: [] };
  if (!HEAD_ALONE.test(named))
    return { kind: "unreadable", line: lineNumberSchema.parse(head + 1) };
  const rest = lines.slice(head + 1);
  const end = rest.findIndex((line) => !MORE.test(line));
  const block = (end === -1 ? rest : rest.slice(0, end)).map((line, at) => ({
    glob: globIn(line),
    passedBy: PASSED_BY.test(line),
    line: lineNumberSchema.parse(head + at + 2),
  }));
  const lost = block.find(({ glob, passedBy }) => glob === undefined && !passedBy);
  return lost === undefined
    ? { kind: "read", globs: block.flatMap(({ glob }) => (glob === undefined ? [] : [glob])) }
    : { kind: "unreadable", line: lost.line };
};

/** A pattern as a folder's path has it: `./packages/*` is `packages/*`. */
const matches = (folder: FilePath, glob: Line) =>
  matchesGlob(folder, posix.normalize(glob).replace(/(?<=.)\/$/u, ""));

/** A repo by its files: each one's text, and the list of them. */
interface RepoListed extends Pick<Ports, "readText"> {
  readonly paths: readonly FilePath[];
}

/** Each package's folder, those the file leaves out left out; the root alone where it names none; or why it can't be read. */
export const workspaceFolders = ({
  readText,
  paths,
}: RepoListed):
  | { readonly kind: "read"; readonly folders: readonly FilePath[] }
  | { readonly kind: "refused"; readonly why: ShownWords } => {
  const text = readText(WORKSPACE_FILE);
  const read: GlobsRead = text === null ? { kind: "read", globs: null } : workspaceGlobsIn(text);
  if (read.kind === "unreadable")
    return {
      kind: "refused",
      why: shownWords(
        `✗ ${WORKSPACE_FILE}:${String(read.line)}: not read: its packages are a list, a line each, as \`  - packages/*\``,
      ),
    };
  if (read.globs === null) return { kind: "read", folders: [ROOT] };
  const taken = read.globs.filter((glob) => !glob.startsWith("!"));
  const left = read.globs.filter((glob) => glob.startsWith("!")).map((glob) => glob.slice(1));
  return {
    kind: "read",
    folders: paths
      .filter((path) => posix.basename(path) === "package.json")
      .map((path) => filePathSchema.parse(posix.dirname(path)))
      .filter((folder) => taken.some((glob) => matches(folder, glob)))
      .filter((folder) => !left.some((glob) => matches(folder, glob)))
      .toSorted((one, other) => one.localeCompare(other, "en")),
  };
};
