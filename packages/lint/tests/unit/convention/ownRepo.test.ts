import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { conventionsSchema } from "#src/convention/conventions.contract.ts";

/** This repo's own settings name every task it shares, and nothing of this repo's is in the check (slice-023f, Design 9; cl-rp1/591#4). */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const textOf = (path: Parameters<typeof join>[0]) => readFileSync(join(ROOT, path), "utf8");

const CONVENTIONS = conventionsSchema.parse(JSON.parse(textOf("config-conventions.json")));
const RUN_IN = z
  .record(z.string(), z.array(z.string()))
  .parse(JSON.parse(textOf("dev-checks.json")));
const { scripts } = z
  .looseObject({ scripts: z.looseObject({ check: z.string(), "check:all": z.string() }) })
  .parse(JSON.parse(textOf("package.json")));

const SCRIPTS: readonly ("check" | "check:all")[] = ["check", "check:all"];
const namedBy = (script: keyof typeof scripts) =>
  [
    ...z
      .string()
      .parse(scripts[script])
      .matchAll(/ :(?<task>\S+)/gu),
  ].map(([, task]) => task ?? "");

describe("this repo's config-conventions.json", () => {
  it.each(SCRIPTS)("lists each task that `%s` runs in more packages than one", (script) => {
    // Arrange
    const listed = CONVENTIONS.sharedTasks.map(({ task }) => z.string().parse(task));

    // Act
    const shared = namedBy(script).filter((task) => (RUN_IN[task] ?? []).length > 1);

    // Assert
    expect(shared.length).toBeGreaterThan(3);
    expect(shared.filter((task) => !listed.includes(task))).toStrictEqual([]);
  });

  it("has each folder of tests its packages have, but the helpers' and those with a runner of their own", () => {
    // Arrange
    const others = ["fixtures", "helpers", "stress", "tags"];

    // Act
    const folders = new Set(
      globSync("packages/*/tests/*/", { cwd: ROOT }).map((path) => path.split("/")[3] ?? ""),
    );

    // Assert
    expect([...folders].filter((folder) => !others.includes(folder)).toSorted()).toStrictEqual(
      CONVENTIONS.tests.map(({ folder }) => folder.replace("tests/", "")).toSorted(),
    );
  });
});

/** What a name stands between where the code has it as a word or a path. */
const QUOTES = ['"', "'", "`", "/"];

describe("the check's own code", () => {
  it("has no package, folder or task of this repo's in it", () => {
    // Arrange
    const packages = globSync("packages/*/package.json", { cwd: ROOT }).map(
      (path) => path.split("/")[1] ?? "",
    );
    const code = globSync("packages/lint/src/convention/*.ts", { cwd: ROOT })
      .map((path) => textOf(path))
      .join("\n")
      // The words a person reads in a comment, and what each file is made with.
      .replaceAll(/\/\*\*?[^]*?\*\/|^\s*\/\/.*$|\} from "[^"]+";|^\s*'usage: .*$/gmu, "");

    // Act
    const named = [...packages, ...Object.keys(RUN_IN)].filter((name) =>
      QUOTES.some((before) => QUOTES.some((after) => code.includes(before + name + after))),
    );

    // Assert
    expect([packages.length > 5, code.length > 10_000]).toStrictEqual([true, true]);
    expect(named).toStrictEqual([]);
  });
});
