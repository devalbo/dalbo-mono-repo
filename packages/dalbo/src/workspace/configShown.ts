import type { ConfigShown, SettingStanding } from "./config.contract.ts";
import type { ConfigJudged } from "./configPorts.ts";
import { agedSaid, maybeOlder, problemSaid } from "./configWords.ts";

/** What `dalbo config` prints (slice-043): plain lines, as every view. */

/** The most a value is given on its line: a longer one is said by what it comes to. */
const LONGEST = 40;

const HEADED = {
  name: "SETTING",
  now: "NOW",
  shipped: "SHIPPED",
  from: "FROM",
  does: "WHAT IT DOES",
} as const;

/** A value as it fits its line: half an emoji, where the cut falls inside one, dropped. */
const short = (words: SettingStanding["shipped"]) => {
  const cut = words.slice(0, LONGEST - 1).replace(/[\uD800-\uDBFF]$/u, "");
  return words.length > LONGEST ? `${cut}…` : words;
};

/** A setting's value now, on a line: with what it comes to, or that alone where the value's too long. */
const nowSaid = ({ now, comesTo }: SettingStanding) => {
  if (now === null) return "nobody can say";
  if (comesTo === null) return short(now.shown);
  return now.shown.length > LONGEST ? short(comesTo) : `${now.shown} (${short(comesTo)})`;
};

/** What's shipped, on a line: a long one only as whether it's the same. */
const shippedSaid = ({ now, shipped }: SettingStanding) => {
  if (shipped.length <= LONGEST) return shipped;
  if (now === null) return short(shipped);
  return now.shown === shipped ? "same" : "different";
};

const rowOf = (standing: SettingStanding) => ({
  name: standing.name,
  now: nowSaid(standing),
  shipped: shippedSaid(standing),
  from: standing.now?.from ?? "-",
  does: standing.about.does,
});

/** The settings, a line each, their columns as wide as their widest. */
export const settingsTable = (settings: readonly SettingStanding[]) => {
  const rows = [HEADED, ...settings.map((each) => rowOf(each))];
  const wide = (column: "name" | "now" | "shipped" | "from") =>
    Math.max(...rows.map((row) => row[column].length));
  const [name, now, shipped, from] = [wide("name"), wide("now"), wide("shipped"), wide("from")];
  return rows
    .map((row) =>
      [
        row.name.padEnd(name),
        row.now.padEnd(now),
        row.shipped.padEnd(shipped),
        row.from.padEnd(from),
        row.does,
      ].join("  "),
    )
    .join("\n");
};

/** One setting whole: what it does and may be, and its values however long. */
export const settingWhole = ({ name, about, now, shipped, comesTo }: SettingStanding) =>
  [
    name,
    `  what it does: ${about.does}`,
    `  what it may be: ${about.mayBe}`,
    now === null
      ? "  now: nobody can say, as the file can't be gone by"
      : `  now: ${now.shown}${now.from === "shipped" ? ", as shipped" : `, from the ${now.from}`}`,
    ...(comesTo === null ? [] : [`  which comes to: ${comesTo}`]),
    `  shipped: ${shipped}`,
  ].join("\n");

/** What's in force in place of a file that isn't right. */
const goingBy = ({ inForce, backup }: ConfigJudged) =>
  inForce === "backup"
    ? `what's in force is the last right one${agedSaid(backup)}`
    : "there's no right copy of it to go by, so a command that reads a setting is refused";

/** All that's wrong with the file, a line each, or null when nothing is. */
export const faultsSaid = (judged: ConfigJudged) => {
  const problems: ConfigShown["problems"] = judged.shown.problems;
  if (judged.file === null || problems.length === 0) return null;
  return [
    `${judged.file} isn't right, and ${goingBy(judged)}:`,
    ...problems.map((problem) => `  ${problemSaid(problem)}`),
    ...(maybeOlder(problems)
      ? ["this dalbo may be older than the file: use main's, or put the name right"]
      : []),
  ].join("\n");
};
