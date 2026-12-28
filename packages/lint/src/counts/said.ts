import {
  type CheckResult,
  type CountMoved,
  type CountTrend,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { countsBetween, countsTrend, lastTwo, oldestFirst } from "#src/counts/trend.ts";

/** What `pnpm counts:trend` says (slice-023h; its words are counts-trend.feature's). */

type Many = CountMoved["was"];
const manySaid = (many: Many) => (many === 0 ? "none" : String(many));
const wayOf = (was: Many, now: Many) => {
  if (was === now) return "the same";
  return now > was ? `up ${String(now - was)}` : `down ${String(was - now)}`;
};

const movedSaid = ({ of, in: where, was, now }: CountMoved) =>
  `${wayOf(was, now)}: ${of} in ${where}, ${manySaid(was)} to ${manySaid(now)}`;

/** The tools that differ, first as they were and then as they are; none where they're the same. */
const measuredSaid = (was: CheckResult, now: CheckResult) => {
  const before = was.measuredBy.filter((tool) => !now.measuredBy.includes(tool));
  const after = now.measuredBy.filter((tool) => !was.measuredBy.includes(tool));
  const said = (tools: typeof before) => (tools.length === 0 ? "nothing named" : tools.join(", "));
  return before.length + after.length === 0
    ? []
    : [`measured differently: ${said(before)}, then ${said(after)}`];
};

/** What moved between two commits' results, each checker's under its name, and any that wasn't run at one of them. */
export const betweenSaid = (
  was: readonly CheckResult[],
  now: readonly CheckResult[],
): readonly ShownWords[] => {
  const checkers = [...new Set([...was, ...now].map(({ checker }) => checker))].toSorted();
  const each = checkers.map((checker) => {
    const before = was.find((result) => result.checker === checker);
    const after = now.find((result) => result.checker === checker);
    if (before === undefined || after === undefined) {
      const which = before === undefined ? "first" : "second";
      const said = `${checker} wasn't counted at the ${which}, which isn't the same as 0`;
      return { said: [said], moved: false, compared: false };
    }
    const moved = countsBetween(before, after).map((one) => movedSaid(one));
    const lines = [...measuredSaid(before, after), ...moved];
    return {
      said: lines.length === 0 ? [] : [`${checker}:`, ...lines],
      moved: moved.length > 0,
      compared: true,
    };
  });
  const still = each.some(({ compared }) => compared) && !each.some(({ moved }) => moved);
  return [...each.flatMap(({ said }) => said), ...(still ? ["nothing moved"] : [])].map((line) =>
    shownWords(line),
  );
};

/** Each commit there's anything kept for, by when it was first counted. */
const commitsIn = (kept: readonly CheckResult[]) => [
  ...new Set(oldestFirst(kept).map(({ commit }) => commit)),
];

const trendLine = (trend: CountTrend, commits: ReturnType<typeof commitsIn>) => {
  const { was, now } = lastTwo(trend);
  const over = commits.map((commit) => {
    const at = trend.at.find((one) => one.commit === commit);
    return at === undefined ? "not counted" : manySaid(at.many);
  });
  return `${wayOf(was, now)}: ${trend.checker} ${trend.of}: ${over.join(", ")}`;
};

/** Where one checker's tool changed on the way, its results oldest first. */
const changesSaid = ([checker, results]: readonly [
  CheckResult["checker"],
  readonly CheckResult[],
]) =>
  results.slice(1).flatMap((now, at) => {
    const before = results.slice(at, at + 1).flatMap((was) => measuredSaid(was, now));
    return before.map((said) => `${checker} at ${now.commit}, ${said}`);
  });

/** Each count over the commits, then where a checker's tool changed on the way. */
export const trendSaid = (kept: readonly CheckResult[]): readonly ShownWords[] => {
  const commits = commitsIn(kept);
  const byChecker = Map.groupBy(oldestFirst(kept), ({ checker }) => checker);
  const changed = [...byChecker].flatMap((one) => changesSaid(one));
  return [...countsTrend(kept).map((trend) => trendLine(trend, commits)), ...changed].map((line) =>
    shownWords(line),
  );
};
