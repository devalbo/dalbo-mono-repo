import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { z } from "zod";
import { toolArgSchema, type ToolOutput, toolOutputSchema } from "#src/adapters/ports.ts";

/** Vitest, quickpickle and the preset, run for real on a few small files (slice-031f, TAG-06 and TAG-07). */

const DALBO = join(import.meta.dirname, "..", "..", "..", "..");
const ROOT = join(DALBO, "..", "..");

/** The preset's settings over a package's tests and its features, as dalbo's own configs have them. */
const CONFIG = `
import { parseGherkin, quickpickle } from "quickpickle";
import { featureTags, settingsOf, tagsOfFeatures } from "${DALBO}/node_modules/dalbo-vitest-preset/src/index.ts";
const parse = (text) => parseGherkin(text, false);
export default settingsOf(import.meta.dirname, {
  projects: [
    settingsOf(import.meta.dirname, { name: "typescript", include: ["tests/**/*.test.ts"] }),
    {
      plugins: [quickpickle({ stepTimeout: 5000 }), featureTags(parse)],
      test: {
        name: "features",
        include: ["features/*.feature"],
        setupFiles: ["./steps.ts"],
        tags: tagsOfFeatures(import.meta.dirname + "/features", parse),
      },
    },
  ],
});
`;
const STEPS = `
import { Given } from "quickpickle";
Given(/^it (passes|fails)$/, (_world, how) => { if (how === "fails") throw new Error("it was to fail"); });
Given(/^it passes with:$/, () => {});
Given(/^(\\d+) passes$/, () => {});
`;

/** What a run says of each test. */
const reportSchema = z.object({
  testResults: z.array(
    z.object({
      assertionResults: z.array(
        z.object({ title: z.string(), status: z.string(), tags: z.array(z.string()) }),
      ),
    }),
  ),
});
export type SmallTest = z.infer<
  typeof reportSchema
>["testResults"][number]["assertionResults"][number];
const listSchema = z.array(z.object({ name: z.string() }));

type TestRun = "check" | "daily";
/** A word given to vitest, before it's read. */
type Arg = z.input<typeof toolArgSchema>;
/** Files by their paths, as a test writes them, before they're read. */
type Files = Readonly<Record<z.input<typeof filePathSchema>, z.input<typeof fileTextSchema>>>;
/** What a run printed. */
interface Printed {
  readonly out: ToolOutput;
  readonly err: ToolOutput;
}
/** Vitest run in `root`, whatever its exit. */
const vitestIn = (root: FilePath, args: readonly Arg[], run: TestRun) => {
  const env = { ...process.env, DALBO_TEST_RUN: run, NO_COLOR: "1", VITEST: "" };
  const { promise, resolve } = Promise.withResolvers<Printed>();
  execFile(
    join(ROOT, "node_modules", ".bin", "vitest"),
    args.map((arg) => toolArgSchema.parse(arg)),
    { cwd: root, env },
    (_, out, err) => {
      resolve({ out: toolOutputSchema.parse(out), err: toolOutputSchema.parse(err) });
    },
  );
  return promise;
};

/** A test's title, with no list of tags after it. */
type Title = SmallTest["title"];
const titleOf = (name: Title): Title => name.replace(/^.* > /u, "").replace(/ \(@.*\)$/u, "");
const inOrder = (names: readonly Title[]): readonly Title[] =>
  names.map((name) => titleOf(name)).toSorted((one, other) => (one < other ? -1 : 1));

/** `files`, by their paths, and what a run of the package `a` needs beside them. */
const written = (files: Files): FilePath => {
  const packages = join(realpathSync(tempFolder("tagged-")), "packages");
  const all = { "a/vitest.config.ts": CONFIG, "a/steps.ts": STEPS, ...files };
  for (const [path, text] of Object.entries(all)) {
    const at = filePathSchema.parse(join(packages, path));
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, fileTextSchema.parse(text));
  }
  const modules = join(packages, "node_modules");
  mkdirSync(modules);
  symlinkSync(join(DALBO, "node_modules", "quickpickle"), join(modules, "quickpickle"));
  symlinkSync(join(ROOT, "node_modules", "vitest"), join(modules, "vitest"));
  return filePathSchema.parse(join(packages, "a"));
};

/** A package `a`, beside any others, of `files` by their paths from the folder both are in. */
export const smallPackage = (files: Files) => {
  const root = written(files);
  let runs = 0;
  return {
    /** Every test of a run and what became of it. */
    ran: async (args: readonly Arg[] = [], run: TestRun = "check") => {
      runs += 1;
      const report = join(root, `report-${runs}.json`);
      const reporting = ["--reporter=json", `--outputFile=${report}`];
      const { out, err } = await vitestIn(root, ["run", ...args, ...reporting], run);
      const read = reportSchema.safeParse(JSON.parse(readFileSync(report, "utf8")));
      if (!read.success) throw new Error(`${out}${err}`);
      return read.data.testResults.flatMap(({ assertionResults }) => assertionResults);
    },
    /**
     * The tests a filter finds, those skipped too. Vitest reads the files as text for it, so a test an imported
     * `shared-test/` declares isn't there; told to run them instead, it leaves out all that's skipped.
     */
    listed: async (filter: Arg) => {
      const args = ["list", "--json", `--tagsFilter=${filter}`];
      const { out } = await vitestIn(root, args, "check");
      return inOrder(listSchema.parse(JSON.parse(out)).map(({ name }) => name));
    },
  };
};

/** Those of a run that weren't skipped, by title. */
export const passedIn = (tests: readonly SmallTest[]): readonly Title[] =>
  inOrder(tests.filter(({ status }) => status === "passed").map(({ title }) => title));
