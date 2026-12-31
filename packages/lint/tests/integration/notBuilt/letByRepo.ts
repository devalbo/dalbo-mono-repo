import { mkdirSync, readFileSync, realpathSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import { ranOver, REPO, write } from "#tests/helpers/repos/smallRepo.ts";

/** A small repo whose feature is run for real, by the preset's settings and an `After` of the few lines each package has (slice-041). By cl-rv1, who doesn't build it. */

type Text = Parameters<typeof shownWords>[0];
const reportedSchema = defaultBranded("ReportedOfARow", z.string()).schema();
const reportSchema = z.object({
  testResults: z.array(
    z.object({
      assertionResults: z.array(
        z.object({
          title: reportedSchema,
          status: reportedSchema,
          failureMessages: z.array(reportedSchema).nullish(),
        }),
      ),
    }),
  ),
});

/** `projects` are the names of those the feature is run in. */
const configFor = (projects: Text): Text => `import { join } from "node:path";
import { featureTags, settingsOf, setupFilesWith, tagsOfFeatures } from "dalbo-vitest-preset";
import { parseGherkin, quickpickle } from "quickpickle";
const parse = (text) => parseGherkin(text, false);
const tags = tagsOfFeatures(join(import.meta.dirname, "features"), parse);
const project = (name) => ({
  plugins: [quickpickle({ stepTimeout: 800 }), featureTags(parse)],
  test: { name, tags, include: ["features/*.feature"], setupFiles: setupFilesWith(["steps.ts"]) },
});
export default settingsOf(import.meta.dirname, {
  reporters: ["default", "json"],
  outputFile: { json: "report.json" },
  projects: ${projects}.map(project),
});
`;

/** Two hooks of others', one registered before the judge's and one after it, each of which can throw or add to the error. */
const STEPS = `import { After, Given, Then } from "quickpickle";
import { endOf, letBy, NothingBuiltError } from "dalbo-vitest-preset";
const SYSTEMS = { git: null, jujutsu: "item-404", fossil: "item-405" };
const ask = (name) => {
  if (!(name in SYSTEMS)) throw new Error("no such system: " + name);
  if (SYSTEMS[name] !== null) throw new NothingBuiltError({ what: name + "'s package", broughtBy: SYSTEMS[name] });
};
const other = (when) => (world) => {
  if (world.throws === when) throw new Error("the stores differ");
  const failed = world.info.errors.at(-1);
  if (world.adds === when && failed) failed.message += "\\n\\nand another store differs";
};
Given("a {word} repo", (world, name) => ask(name));
Given("nothing yet", () => {});
Given("a hook {word} the judge's will throw", (world, when) => { world.throws = when; });
Given("a hook {word} the judge's will add to the error", (world, when) => { world.adds = when; });
Given("the row skips itself", (world) => { world.context.skip("for its own reason"); });
Then("{word} answers", (world, name) => ask(name));
Then("it's wrong", () => { throw new Error("expected 1 to be 2"); });
Then("it crashes", (world) => { world.rows.get("a"); });
Then("it waits for ever", () => new Promise(() => {}));
Then("an error only says so", () => { throw new Error("not built yet: jujutsu's package, item-404"); });
After({ weight: 1, f: other("before") });
After({ weight: 2, f: other("after") });
`;

/** The few lines each package has. */
const JUDGE = `After({ weight: 1_000, f: (world) => {
  const tag = world.info.tags.find((one) => one.startsWith("@not-built:"))?.slice("@not-built:".length);
  if (tag === undefined) return;
  const answer = letBy(tag, endOf(world.info.errors));
  if (answer.is === "passes-now") throw new Error(answer.note);
  if (answer.is !== "let-by") return;
  world.context.task.meta.letBy = tag;
  world.context.skip(answer.note);
} });
`;

/** A row, as it came: `let by` is skipped to Vitest, so it neither passed nor failed. */
export interface Came {
  readonly title: Inferred<typeof reportedSchema>;
  readonly out: "passed" | "failed" | "let by";
  readonly said: Text;
}
const outOf = (status: Text): Came["out"] =>
  status === "passed" || status === "failed" ? status : "let by";
const cameIn = (root: Text): readonly Came[] => {
  const text = readFileSync(join(root, "report.json"), "utf8");
  return reportSchema
    .parse(JSON.parse(text))
    .testResults.flatMap(({ assertionResults }) => assertionResults)
    .map(({ title, status, failureMessages }) => ({
      title,
      out: outOf(status),
      said: (failureMessages ?? []).join("\n"),
    }));
};

/** What's other than usual in a run. */
interface Asked {
  readonly judge?: "none";
  readonly projects?: readonly ("one" | "another")[];
  /** The one row that's asked for, by its title: Vitest leaves out the rest. */
  readonly only?: Text;
}
interface Ran {
  readonly exit: Text;
  readonly printed: Text;
  /** What it wrote beside its report: why a run is refused, and never a list of its rows. */
  readonly refused: Text;
  readonly came: readonly Came[];
}
const VITEST: Parameters<typeof ranOver>[1] = {
  program: repoPathSchema.parse("node_modules/vitest/vitest.mjs"),
  args: [],
  root: "cwd",
};

/** The feature's rows run whole: what came of each, the run's exit, and all it printed. */
export const runWith = async (feature: Text, asked: Asked): Promise<Ran> => {
  // A folder deeper: a run looks beside its package for others.
  const top = realpathSync(tempFolder("let-by-"));
  const root = join(top, "repo");
  mkdirSync(root);
  const files = {
    "package.json": `{ "name": "let-by", "type": "module", "coverageMinimum": 100 }`,
    "vitest.config.ts": configFor(JSON.stringify(asked.projects ?? ["one"])),
    "steps.ts": asked.judge === "none" ? STEPS : `${STEPS}${JUDGE}`,
    "features/a.feature": feature,
  };
  for (const [path, text] of Object.entries(files)) write(join(root, path), shownWords(text));
  symlinkSync(join(REPO, "packages", "lint", "node_modules"), join(root, "node_modules"));
  const only = asked.only === undefined ? [] : ["-t", asked.only];
  const { exit, stdout, stderr } = await ranOver(
    { root, git: top, from: root },
    VITEST,
    "run",
    ...only,
  );
  return { exit, printed: `${stdout}${stderr}`, refused: stderr, came: cameIn(root) };
};
/** As usual: one project, every row, and the judge there. */
export const runOf = (feature: Text): Promise<Ran> => runWith(feature, {});
