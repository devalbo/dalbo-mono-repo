import { shownWords } from "dalbo-brands";
import { type Ports, readJson } from "#src/reading/ports.ts";
import type { LintAt } from "#src/reading/ruleOutput.ts";
import { type CheckReport, type RepoPath, unable } from "#src/report.ts";
import { importsIn } from "./found.ts";
import { lookedAt } from "./looked.ts";
import { isSource, MANIFEST, ownNamesSchema } from "./reached.ts";
import type { Holds, SubjectsLookedAt } from "./subjects.contract.ts";

/** What subject-uses looks at in a repo, and what the lint finds there (slice-049c). */

/** What the lint can read; anything else in there is a part's too, and uses nothing. */
const CODE = /\.[cm]?[jt]sx?$/u;

export type Looked =
  | { readonly is: "read"; readonly looked: SubjectsLookedAt; readonly files: readonly RepoPath[] }
  | { readonly is: "not-read"; readonly report: CheckReport };
const notRead = (why: Parameters<typeof shownWords>[0]): Looked => ({
  is: "not-read",
  report: unable([shownWords(`✗ ${why}`)]),
});

export const lookedIn = async (
  { readText, listPaths }: Ports,
  lint: (files: readonly RepoPath[]) => ReturnType<LintAt>,
  holds: Holds,
): Promise<Looked> => {
  const paths = await listPaths();
  if (paths === null) return notRead("git couldn't list the root's files");
  const manifest = readJson(readText, MANIFEST, ownNamesSchema);
  if (manifest.kind === "unusable") return notRead(manifest.why);
  const files = paths.filter((path) => isSource(path));
  const code = files.filter((path) => CODE.test(path));
  const read = importsIn(lint(code), code, manifest.value.imports);
  return read.is === "read"
    ? { is: "read", looked: lookedAt(files, read.found, holds), files }
    : read;
};
