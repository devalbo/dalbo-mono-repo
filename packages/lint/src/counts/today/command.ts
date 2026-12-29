import { type ShownWords, shownWords } from "dalbo-brands";
import type { CheckReport, FileText, RepoPath } from "dalbo-limits";
import type { Argv } from "#src/codeSmells/asked.ts";
import { BY_HAND, pathOf } from "#src/counts/held/reading.ts";
import { AS_ONE_TEXT } from "#src/counts/held/said.ts";
import type { Answer } from "#src/counts/trendCommand.ts";
import { type Asked, TODAY_USAGE, todayAsked } from "./asked.ts";
import type { Bring } from "./brought.ts";
import { byItsCounts, type Listed, LISTED, type TodayPorts } from "./listed.ts";
import { isSame, movedIn } from "./moved.ts";

/**
 * `pnpm lists:today` (slice-047d, Design 7): every approved list brought to what its check counts today, rows lowered and those at none taken
 * out. Nothing rises but in the one list `--raise` names, with the approval it's given.
 */

/** What became of one list: `text` as it's to be written, null where it's as it was. */
interface Became {
  readonly file: RepoPath;
  readonly exit: CheckReport["exit"];
  readonly lines: readonly ShownWords[];
  readonly text: FileText | null;
  readonly moved: ShownWords | null;
}

const broughtOne = async (
  listed: Listed,
  { values, root }: Asked,
  ports: TodayPorts,
): Promise<Became> => {
  const { list } = listed.one;
  const written: FileText[] = [];
  const bring: Bring = {
    root,
    approval: values?.list === list ? values.approval : null,
    write: (text) => {
      written.push(text);
    },
  };
  const own = ports.own.get(list);
  const brought = own === undefined ? byItsCounts(listed, bring, ports) : own(bring);
  const { exit, lines } = await brought;
  const was = ports.readText(pathOf(list));
  const text = written.find((next) => !isSame(was, next)) ?? null;
  return {
    file: pathOf(list),
    exit,
    lines: lines.filter((line) => line.startsWith("✗") || exit !== 0),
    text,
    moved: text === null ? null : movedIn(listed.one, was, text),
  };
};

/** The worst of them: 2, then 1, then 0. */
const worstOf = (each: readonly Became[]): Answer["exit"] => {
  if (each.some(({ exit }) => exit === 2)) return 2;
  return each.some(({ exit }) => exit === 1) ? 1 : 0;
};

/** Why the list that's to be raised can't be: nothing's brought then, so it's never said to be as it was. Null where it can, or none is. */
const notRaised = ({ values, root }: Asked, here: readonly Listed[]): ShownWords | null => {
  if (values === null || here.some(({ one }) => one.list === values.list)) return null;
  if (values.list === BY_HAND)
    return shownWords(
      `✗ ${BY_HAND} is written by hand: its new row's \`approved\` begins with ${AS_ONE_TEXT}`,
    );
  const counts = LISTED.find(({ one }) => one.list === values.list)?.one.checker;
  return shownWords(`✗ ${values.list} isn't raised: ${root} has no ${counts} to count for it`);
};

export const listsTodayRun = async (argv: Argv, ports: TodayPorts): Promise<Answer> => {
  const asked = todayAsked(argv);
  if (asked === null) return { exit: 2, lines: [TODAY_USAGE] };
  const here = LISTED.filter(({ checker }) => ports.isHere(checker));
  // A root that's another folder, most likely: nothing was looked at, so nothing's said to be as it was.
  if (here.length === 0)
    return {
      exit: 2,
      lines: [shownWords(`✗ ${asked.root} has none of the checks that have a list`)],
    };
  const cant = notRaised(asked, here);
  if (cant !== null) return { exit: 2, lines: [cant] };
  const each = await Promise.all(here.map((listed) => broughtOne(listed, asked, ports)));
  // Written once every check has looked, so none reads a list half brought.
  for (const { file, text } of each) if (text !== null) ports.write(file, text);
  const moved = each.flatMap((one) => (one.moved === null ? [] : [one.moved]));
  return {
    exit: worstOf(each),
    lines: [
      ...each.flatMap(({ lines }) => lines),
      shownWords(
        moved.length === 0
          ? "every list is as it was"
          : [...moved, "the rest as they were"].join("; "),
      ),
    ],
  };
};
