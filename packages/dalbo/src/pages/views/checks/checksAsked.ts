import { commandLine, lineBreak, message, value } from "@optique/core/message";
import type { Context } from "#src/adapters/ports.ts";
import { suggested } from "#src/catalog/said.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import type { CheckOpen, ChecksOf, ChecksSeen } from "./checks.contract.ts";
import { type CheckNamed, checksNamed, isTyped, neverRun } from "./checksNamed.ts";
import { type ChecksToPrint, workersOf } from "./checksPrinted.ts";

/** Which checks are there and which have gone, of those asked for, or why that can't be said (slice-046f1). */

const NONE_SEEN: Omit<ChecksSeen, "is"> = { there: [], gone: [], workersInAll: 0, everIn: [] };

/** What's open now, or why that can't be said. */
const seenBy = async ({
  checksNow,
}: Pick<Context, "checksNow">): Promise<CommandResult<Omit<ChecksSeen, "is">>> => {
  const looked = await checksNow.look();
  switch (looked.is) {
    case "seen":
      return succeeded(looked);
    case "no-record":
      return succeeded(NONE_SEEN);
    case "needs-newer":
      return failed(
        "CHECKS_NEED_NEWER",
        message`${value(looked.file)} needs a dalbo that knows format ${value(String(looked.needs))}, and this one knows ${value(String(looked.knows))}${lineBreak()}merge main here, and run it again`,
      );
    case "unreadable":
      return failed(
        "CHECKS_UNREADABLE",
        message`${value(looked.file)}: ${value(looked.why)}${lineBreak()}so whether a check is running can't be said`,
      );
  }
};

const isSame = (one: CheckOpen, other: CheckOpen) =>
  one.folder === other.folder && one.since === other.since;

/** A whole check that has gone, apart from suites that have of one that's there. */
const goneParted = (
  there: readonly CheckNamed[],
  gone: readonly CheckNamed[],
): Pick<ChecksToPrint, "gone" | "lost"> => {
  const isThere = (one: CheckNamed) => there.some((other) => isSame(one, other));
  return {
    gone: gone.filter((check) => !isThere(check)),
    lost: gone.filter((check) => isThere(check)).flatMap(({ suites }) => suites),
  };
};

export const checksAsked = async (
  ctx: Pick<Context, "checksNow">,
  typed: readonly ChecksOf[],
): Promise<CommandResult<ChecksToPrint>> => {
  const seen = await seenBy(ctx);
  if (!seen.success) return seen;
  const { there, gone, workersInAll } = seen.data;
  const { branchNow } = ctx.checksNow;
  const never = await neverRun(typed, seen.data, branchNow);
  if (never !== null)
    return failed(
      "CHECK_NOT_KNOWN",
      message`no check of ${value(never)} has been run on this computer${lineBreak()}name a slice or a folder as the SLICE column shows it: ${commandLine(suggested("view checks", [], ""))}`,
    );
  const isAsked = (check: CheckNamed) => typed.length === 0 || isTyped(typed, check);
  const thereNamed = await checksNamed(there, branchNow);
  const goneNamed = await checksNamed(gone, branchNow);
  const asked = thereNamed.filter((check) => isAsked(check));
  return succeeded({
    there: asked,
    ...goneParted(
      asked,
      goneNamed.filter((check) => isAsked(check)),
    ),
    workersInUse: workersOf(there.flatMap(({ suites }) => suites)),
    workersInAll,
    typed,
  });
};
