import { shownWords } from "dalbo-brands";
import type { AskGit, Ports } from "dalbo-limits";
import { type Cant, cant, type ComparedWith, filesAt, textAt } from "./history.ts";
import type { Approvers, ListCompared } from "./listsHeld.contract.ts";
import { inTheOneForm } from "./oldForms.ts";
import {
  APPROVERS,
  approversIn,
  HELD,
  type HeldList,
  pathOf,
  type Read,
  rowsIn,
} from "./reading.ts";

/** The lists, and who may approve a raise, as they were at the commit they're held to (slice-047d, Design 2 and 3). */

export interface Before {
  readonly is: "before";
  /** A list's rows then, null where it wasn't there. */
  readonly rowsOf: (one: HeldList) => Read<ListCompared["before"]>;
  /** Null where the file wasn't there, or can't be read, and then nobody may. */
  readonly mayApprove: Approvers | null;
  readonly approversChanged: boolean;
}

/** One a repo may be without allows nothing where it isn't there, so its first row is a raise as any is. */
const notThere = ({ mayBeGone }: HeldList): ListCompared["before"] =>
  mayBeGone === true ? [] : null;

export const beforeAt = (
  git: AskGit,
  commit: ComparedWith,
  readText: Ports["readText"],
): Before | Cant => {
  const there = filesAt(git, commit, [...HELD.map(({ list }) => pathOf(list)), APPROVERS]);
  if (there === null)
    return cant("LIST_UNREADABLE", shownWords(`git couldn't list the files at ${commit}`));
  const approvers = there.includes(APPROVERS) ? textAt(git, commit, APPROVERS) : null;
  const read = approvers === null ? null : approversIn(approvers);
  return {
    is: "before",
    rowsOf: (one) => {
      if (!there.includes(pathOf(one.list))) return { is: "read", value: notThere(one) };
      const text = textAt(git, commit, pathOf(one.list));
      return text === null
        ? cant("LIST_UNREADABLE", shownWords(`git couldn't show ${one.list} at ${commit}`))
        : rowsIn(one, text, { where: shownWords(`at ${commit}`), form: inTheOneForm });
    },
    mayApprove: read?.is === "read" ? read.value : null,
    approversChanged: approvers !== readText(APPROVERS),
  };
};
