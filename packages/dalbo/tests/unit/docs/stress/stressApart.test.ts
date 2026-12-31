import { globSync, readFileSync } from "node:fs";
import { dirname, join, matchesGlob } from "node:path";
import { describe, expect, it } from "vitest";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { checkCommandSchema, checksOf } from "dalbo-vitest-preset";
import { z } from "zod";

/**
 * DAILY-04b (slice-031e): no task `pnpm check` runs reaches a stress case, nor one of `e2e/`'s, which installs dalbo in
 * another repo (slice-078). Each Vitest config a task of it names is loaded, and asked whether it would take a file in those folders.
 */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..", "..");
const FEATURES = join(ROOT, "docs", "dalbo", "features");
const CASE = filePathSchema.parse(join(FEATURES, "stress", "planted.feature"));
const INSTALLED = filePathSchema.parse(join(FEATURES, "e2e", "planted.feature"));
const ORDINARY = filePathSchema.parse(join(FEATURES, "slices.feature"));

const globsSchema = z.object({
  include: z.array(z.string()).optional(),
  exclude: z.array(z.string()).optional(),
});
const configSchema = z.object({
  default: z.object({
    test: globsSchema.extend({
      projects: z.array(z.object({ test: globsSchema })).optional(),
    }),
  }),
});

const textOf = (file: FilePath) => fileTextSchema.parse(readFileSync(join(ROOT, file), "utf8"));
/** The tasks `pnpm check` runs, by the one list of the checks (slice-047a). */
const CHECKED = new Set(checksOf(checkCommandSchema.parse("check")).map(String));

/** Each task in a file that runs Vitest and `pnpm check` runs, by the config it names. */
const configsIn = (text: FileText) =>
  (text.split(/^tasks:$/mu)[1] ?? "")
    .split(/^ {2}(?=[\w-]+:$)/mu)
    .filter(
      (body) => CHECKED.has(body.slice(0, body.indexOf(":"))) && /command: "vitest"/u.test(body),
    )
    .map(
      (body) =>
        /"--config", "(?<config>[^"]+)"/u.exec(body)?.groups?.["config"] ?? "vitest.config.ts",
    );

const TASK_FILES = globSync([".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT });
const NAMED = new Set(TASK_FILES.flatMap((file) => configsIn(textOf(filePathSchema.parse(file)))));
const CONFIGS = globSync("packages/*/vitest*.config.ts", { cwd: ROOT }).filter((file) =>
  NAMED.has(file.split(/[\\/]/u).at(-1) ?? ""),
);

/** Whether a config takes a file: one of its own, or its projects', `include` and no `exclude` does. */
const takes = (config: z.output<typeof configSchema>, folder: FilePath, file: FilePath) => {
  const { projects, ...own } = config.default.test;
  const matches = (globs: z.output<typeof globsSchema>["include"]) =>
    globs?.some((glob) => matchesGlob(file, join(folder, glob))) === true;
  return (projects?.map(({ test }) => test) ?? [own]).some(
    ({ include, exclude }) => matches(include) && !matches(exclude),
  );
};
const taking = async (file: FilePath) => {
  const loaded = await Promise.all(
    CONFIGS.map(async (config) => {
      const module: unknown = await import(join(ROOT, config));
      return { config, read: configSchema.parse(module) };
    }),
  );
  return loaded.flatMap(({ config, read }) => {
    const folder = filePathSchema.parse(join(ROOT, dirname(config)));
    return takes(read, folder, file) ? [config] : [];
  });
};

describe.each([
  ["e2e", "end-to-end", INSTALLED],
  ["stress", "stress", CASE],
])("a case of %s", (kind, itsCheck, itsCase) => {
  // Every real config loaded, Vite with it: 1.5 s alone, and past 15 s once, as a whole check began (slice-031e).
  it(
    "is taken by no config of pnpm check's, which take the other features",
    { timeout: 60_000 },
    async () => {
      // Act, Assert
      const taken = await taking(ORDINARY);
      expect(taken).toStrictEqual([join("packages", "dalbo", "vitest.scenarios.config.ts")]);
      await expect(taking(itsCase)).resolves.toStrictEqual([]);
    },
  );

  it("is run by no task of pnpm check's", () => {
    // Assert
    expect(CHECKED).toContain("scenarios");
    expect([...CHECKED].filter((name) => name.startsWith(itsCheck))).toStrictEqual([]);
    expect([...NAMED].filter((name) => name.includes(kind))).toStrictEqual([]);
  });
});
