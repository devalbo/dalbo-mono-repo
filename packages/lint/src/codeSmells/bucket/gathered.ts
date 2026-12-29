import type { FolderPath, ReadText, RepoPath } from "dalbo-limits";
import { readJson } from "dalbo-limits";
import { type ShownWords, shownWords } from "dalbo-brands";
import { LIST_FILE } from "#src/codeSmells/check.ts";
import { codeSmellsListSchema, type SmellSite } from "#src/codeSmells/codeSmells.contract.ts";
import { type SmellsPorts, smellsRead } from "#src/codeSmells/command.ts";
import type { LintSite } from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import { looked, type LookPorts } from "#src/codeSmells/lintRatchet/looked.ts";
import type { LintBucketed, SmellBucketed } from "./bucket.contract.ts";
import { smellsParted } from "./parted.ts";

/** Everything for later at a root, the lint's and the smells', and what says each is (slice-023k). */

/** How the smells are looked for, and the lint. */
export interface GatherPorts {
  readonly smells: Omit<SmellsPorts, "writeList">;
  readonly lint: LookPorts;
}

export type Gathered =
  | {
      readonly is: "gathered";
      readonly later: readonly (LintSite | SmellSite)[];
      readonly bucketed: readonly (LintBucketed | SmellBucketed)[];
    }
  | { readonly is: "not-gathered"; readonly why: readonly ShownWords[] };

const notGathered = (...why: readonly ShownWords[]): Gathered => ({ is: "not-gathered", why });

/** A root's files: each one's text, and every one git lists. */
interface Root {
  readonly readText: ReadText;
  readonly paths: readonly RepoPath[];
}

/** The lint for the smells is run where their list has any for later alone. */
const smellsLater = (
  ports: GatherPorts["smells"],
  root: FolderPath,
  { readText, paths }: Root,
): Gathered => {
  const list = readJson(readText, LIST_FILE, codeSmellsListSchema);
  if (list.kind === "unusable") return notGathered(shownWords(list.why));
  const { forLater: bucketed } = list.value;
  if (bucketed.length === 0) return { is: "gathered", later: [], bucketed };
  const read = smellsRead(ports, root, paths);
  return read.is === "read"
    ? { is: "gathered", later: smellsParted(read.sites, bucketed).later, bucketed }
    : notGathered(...read.lines);
};

export const gathered = async (
  { smells, lint }: GatherPorts,
  root: FolderPath,
): Promise<Gathered> => {
  const { readText, listPaths } = smells.portsAt(root);
  const paths = await listPaths();
  if (paths === null) return notGathered(shownWords("git couldn't list the root's files"));
  const ofSmells = smellsLater(smells, root, { readText, paths });
  if (ofSmells.is === "not-gathered") return ofSmells;
  const { later, now } = looked(lint, root, paths);
  return {
    is: "gathered",
    later: [...later, ...ofSmells.later],
    bucketed: [...now.measured.forLater, ...ofSmells.bucketed],
  };
};
