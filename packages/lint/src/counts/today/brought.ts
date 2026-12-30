import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type CheckReport,
  type FileText,
  fileTextSchema,
  type FolderPath,
  type RepoPath,
  unable,
} from "dalbo-limits";
import type { Approval, ApprovedList } from "#src/counts/held/listsHeld.contract.ts";

/** One approved list brought to what its check counts today (slice-047d, Design 7). */

export interface Bring {
  readonly root: FolderPath;
  /** What approves a rise in this list; null where none was given, and then nothing rises. */
  readonly approval: Approval | null;
  readonly write: (text: FileText) => void;
}
/** Exits: 0, brought or as it was; 1, as it was, since something would have to rise; 2, it couldn't look. */
export type ListBrought<Ports> = (bring: Bring, ports: Ports) => Promise<CheckReport>;

/** Why a list or what it's held to couldn't be read. */
export interface NotRead {
  readonly is: "not-read";
  readonly report: CheckReport;
}
export const notRead = (...lines: readonly ShownWords[]): NotRead => ({
  is: "not-read",
  report: unable(lines),
});

/** A list as it's written: the formatter has it after. */
export const jsonText = (list: Pick<ApprovedList, "approvedBy" | "rows">): FileText =>
  fileTextSchema.parse(`${JSON.stringify(list, null, 2)}\n`);

/** Why a list is as it was. */
export const notBrought = (file: RepoPath, isThere: boolean): ShownWords =>
  shownWords(
    isThere
      ? `✗ ${file} is as it was: something of it rises only by --raise, with who approved it, when, what they were asked and their words`
      : `✗ ${file} isn't there: --raise makes it, with who approved it, when, what they were asked and their words`,
  );
