import { merge, multiple, object, optional } from "@optique/core";
import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { timestampSchema } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { argumentOf, flagAsOf, nameOf } from "#src/catalog/parsers.ts";
import { suggested } from "#src/catalog/said.ts";
import { PASSED, settle } from "#src/cli/args.ts";
import { author, relay } from "#src/cli/sliceCli.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { type ChecksOf, checksOfSchema, type ChecksSeen } from "./checks.contract.ts";
import { checksNamed, isTyped, neverRun } from "./checksNamed.ts";
import { checksPrinted, type ChecksToPrint, workersOf } from "./checksPrinted.ts";

/** `dalbo view checks` (slice-046f1): who has this computer's workers now, and who's waiting. It opens no store, and changes nothing. */

const VIEW = "view checks";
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

const checksAsked = async (
  ctx: Pick<Context, "checksNow">,
  typed: readonly ChecksOf[],
): Promise<CommandResult<ChecksToPrint>> => {
  const seen = await seenBy(ctx);
  if (!seen.success) return seen;
  const { branchNow } = ctx.checksNow;
  const never = await neverRun(typed, seen.data, branchNow);
  if (never !== null)
    return failed(
      "CHECK_NOT_KNOWN",
      message`no check of ${value(never)} has been run on this computer${lineBreak()}name a slice or a folder as the SLICE column shows it: ${commandLine(suggested(VIEW))}`,
    );
  const named = async (checks: ChecksSeen["there"]) =>
    (await checksNamed(checks, branchNow)).filter(
      (check) => typed.length === 0 || isTyped(typed, check),
    );
  const inUse = seen.data.there.flatMap(({ suites }) => suites);
  const there = await named(seen.data.there);
  const gone = await named(seen.data.gone);
  const isThere = ({ folder, since }: ChecksSeen["gone"][number]) =>
    there.some((check) => check.folder === folder && check.since === since);
  return succeeded({
    there,
    gone: gone.filter((check) => !isThere(check)),
    lost: gone.filter((check) => isThere(check)).flatMap(({ suites }) => suites),
    workersInUse: workersOf(inUse),
    workersInAll: seen.data.workersInAll,
    typed,
  });
};

export const VIEW_CHECKS = recorded(
  nameOf(VIEW),
  merge(
    object({
      typed: multiple(argumentOf(VIEW, "check", checksOfSchema, checksOfSchema.parse("slice-001"))),
      exitCode: optional(flagAsOf(VIEW, "exit-code")),
      author,
      relay,
    }),
    WHY,
  ),
  async (ctx, asked) => {
    const checks = await checksAsked(ctx, asked.typed);
    return settle(ctx, checks, (found) => {
      const now = timestampSchema.parse(new Date(ctx.now()).toISOString());
      ctx.print(shownWords(checksPrinted(found, now)));
      if (asked.exitCode !== true || found.there.length === 0) return PASSED;
      ctx.recording?.found();
      return 1;
    });
  },
);
