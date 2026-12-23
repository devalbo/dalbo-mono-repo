import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";

/** A small repo whose features are run for real, by our preset and the build's own hook, for QUAL-01 (slice-041). */

const HERE = realpathSync(import.meta.dirname);
const REPO = HERE.slice(0, HERE.indexOf("/packages/"));
const DALBO = join(REPO, "packages", "dalbo");
/** The build's: `lettingNotBuiltBy` and `expectFound`. */
const HOOK = join(DALBO, "tests", "helpers", "notBuilt.ts");

const words = (brand: string) => defaultBranded(brand, z.string()).schema();
const reportSchema = z.object({
  testResults: z.array(
    z.object({
      assertionResults: z.array(
        z.object({
          title: words("ReportedTitle"),
          status: words("ReportedStatus"),
          failureMessages: z.array(words("ReportedFailure")).nullish(),
        }),
      ),
    }),
  ),
});

/** Two projects, as a scenario runs on several store sets: the count is once a scenario. */
const CONFIG = `import { join } from "node:path";
import { featureTags, settingsOf, setupFilesWith, tagsOfFeatures } from "dalbo-vitest-preset";
import { parseGherkin, quickpickle } from "quickpickle";
const parse = (text) => parseGherkin(text, false);
const tags = tagsOfFeatures(join(import.meta.dirname, "features"), parse);
const project = (name) => ({
  plugins: [quickpickle({ stepTimeout: 1_500 }), featureTags(parse)],
  test: { name, tags, include: ["features/*.feature"], setupFiles: setupFilesWith(["steps.ts"]) },
});
export default settingsOf(import.meta.dirname, {
  reporters: ["default", "json"],
  outputFile: { json: "report.json" },
  projects: [project("one-store"), project("another-store")],
});
`;

/** `another hook` has the last place asked of quickpickle, and the build's still has to come after it. */
const STEPS = `import { After, Given, Then, When } from "quickpickle";
import { expectFound, lettingNotBuiltBy } from ${JSON.stringify(HOOK)};
const slice = (name) => ({ slice: name });
lettingNotBuiltBy([
  { is: "column", name: "WAITS FOR", broughtBy: slice("slice-020") },
  { is: "column", name: "APPROVED", broughtBy: slice("slice-002c") },
  { is: "column", name: "ORDER", broughtBy: { item: "item 101" } },
  { is: "command", name: "next", broughtBy: slice("slice-020") },
]);
const cell = (column, found, wanted) => expectFound({ is: "cell", column, found }, wanted);
Given("a start", () => {});
Given("a start that needs WAITS FOR", () => cell("WAITS FOR", "not built", "slice-001"));
Given("another hook will find a fault", (world) => { world.fault = true; });
Given("another hook will add to what the step says", (world) => { world.added = true; });
When(/^its ([A-Z ]+) says "(.*)"$/u, (world, column, says) => {
  world.cells = { ...world.cells, [column]: says };
});
When("the program answers:", (world, answer) => { world.answer = answer.toString(); });
When("the program crashes", () => cell("WAITS FOR", "not built", "slice-001"));
Then(/^its ([A-Z ]+) is "(.*)"$/u, (world, column, wanted) => {
  cell(column, world.cells[column], wanted);
});
Then("it answers {string}", (world, wanted) => {
  expectFound({ is: "answer", found: world.answer }, wanted);
});
Then("the row is read, and isn't there", (world) => { world.rows.get("slice-001").at(0); });
Then("an error only says so", () => {
  throw new Error("WAITS FOR: expected not built to be slice-001: slice-020");
});
Then("it waits for ever", () => new Promise(() => {}));
After((world) => { if (world.fault) throw new Error("the stores differ"); });
// As the comparing of the stores does where a step failed first (slice-031d): the step's error is kept, and added to.
After({ weight: 1, f: (world) => {
  const failed = world.info.errors.at(-1);
  if (world.added && failed) failed.message = failed.message + "\\n\\nand another store differs";
} });
`;

export interface Came {
  readonly title: string;
  /** `let by` is skipped to Vitest: never passed, and never failed. */
  readonly out: "passed" | "failed" | "let by";
  readonly said: string;
}

const outOf = (status: string): Came["out"] =>
  status === "passed" || status === "failed" ? status : "let by";

/** The feature's scenarios run whole: what came of each, on each project; the run's exit, and what it printed. */
export const runOf = (feature: string) => {
  // A folder deeper: Vitest lists the folder above its root, and the temp folder may hold very many (17 s, by 135,000).
  const root = join(realpathSync(tempFolder("dalbo-qualified-")), "repo");
  const files = {
    "package.json": `{ "name": "qualified", "type": "module", "coverageMinimum": 100 }`,
    "vitest.config.ts": CONFIG,
    "steps.ts": STEPS,
    "features/a.feature": feature,
  };
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  symlinkSync(join(DALBO, "node_modules"), join(root, "node_modules"));
  const { status, stdout, stderr } = spawnSync(
    join(REPO, "node_modules", ".bin", "vitest"),
    ["run"],
    { cwd: root, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } },
  );
  const came = reportSchema
    .parse(JSON.parse(readFileSync(join(root, "report.json"), "utf8")))
    .testResults.flatMap(({ assertionResults }) => assertionResults)
    .map(({ title, status: out, failureMessages }): Came => ({
      title,
      out: outOf(out),
      said: (failureMessages ?? []).join("\n"),
    }));
  return { exit: status, printed: `${stdout}${stderr}`, came };
};
