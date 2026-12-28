import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * The plan check: what a new plan passes before it goes to its readers (the guide's planning, section 1). Run from the main checkout:
 *
 *   node ../dalbo-mono-repo-records/docs/dalbo/system-of-record/plan-check/check-plan.ts <plan> …
 *
 * It asks two things. That `slice start` would take the plan, by dalbo's own reader. And that it says what it rests on: a table of what it relies on,
 * the source's own words, where, and what's done by it; or the one line that nothing outside our own code is relied on. It can't tell whether a quote is
 * right, or a row missing: that's its readers'. It writes nothing. By cl-albo1, until dalbo has it.
 */

const main = process.cwd();
const given = process.argv.slice(2);
if (given.length === 0) {
  console.error("plan-check: name a plan, from the main checkout");
  process.exit(2);
}
const { planTextSchema, readPlan } = await import(
  pathToFileURL(join(main, "packages/dalbo/src/commands/planFile.ts")).href
);
const template = planTextSchema.parse(
  readFileSync(join(main, "docs/dalbo/plans/TEMPLATE.md"), "utf8"),
);

const HEADING = /^#{2,3} What it rests on$/mu;
const NOTHING = /^Nothing outside our own code\.$/mu;
const cellsOf = (line = "") =>
  line
    .split(/(?<!\\)\|/u)
    .slice(1, -1)
    .map((cell) => cell.trim());

const restsOn = (plan = "") => {
  const at = HEADING.exec(plan);
  if (at === null) return ['it has no "What it rests on" (templates/design.md)'];
  const after = plan.slice(at.index + at[0].length);
  const section = after.slice(0, /^#{1,3} /mu.exec(after)?.index ?? after.length);
  const rows = section
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(2);
  if (rows.length === 0)
    return NOTHING.test(section)
      ? []
      : ['"What it rests on" has no row, and doesn\'t say "Nothing outside our own code."'];
  return rows.flatMap((row) => {
    const cells = cellsOf(row);
    const [relies = "", says = "", , so = ""] = cells;
    const named = `"${relies.slice(0, 50)}"`;
    if (cells.length !== 4 || cells.some((cell) => cell === "" || /^<.*>$/u.test(cell)))
      return [`the row ${named} hasn't all four: relies on, the source says, where, so`];
    if (/\bonly tried\b/iu.test(says))
      return /\btest/iu.test(so) ? [] : [`${named} was only tried, and its row names no test`];
    return /["“][^"”]{8,}["”]/u.test(says) ? [] : [`${named} has no words of its source, quoted`];
  });
};

const faults = given.flatMap((path) => {
  const text = readFileSync(resolve(path), "utf8");
  const read = readPlan(template, planTextSchema.parse(text));
  const refused = read.success
    ? []
    : [`slice start would refuse it: ${JSON.stringify(read).slice(0, 400)}`];
  return [...refused, ...restsOn(text)].map((fault) => `  ✗ ${path}: ${fault}`);
});
console.log(faults.length === 0 ? `plan-check: passed, ${given.length} read` : faults.join("\n"));
process.exitCode = faults.length === 0 ? 0 : 1;
