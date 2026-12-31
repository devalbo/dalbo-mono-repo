import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { freeText } from "dalbo-brands";
import { checkCommandSchema, checksOf } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { conventionsSchema } from "#src/convention/conventions.contract.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** This repo's own settings name every task it shares, and nothing of this repo's is in the check (slice-023f, Design 9; cl-rp1/591#4). */

const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const textOf = (path: Parameters<typeof join>[0]) => readFileSync(join(ROOT, path), "utf8");

const CONVENTIONS = conventionsSchema.parse(JSON.parse(textOf("config-conventions.json")));
const RUN_IN = new Map(
  Object.entries(
    z
      .record(freeText("a task"), z.array(freeText("a package that runs it")))
      .parse(JSON.parse(textOf("dev-checks.json"))),
  ),
);
const inMoreThanOne = (task: Words) => (RUN_IN.get(task)?.length ?? 0) > 1;
/** One part of a path, from 0. */
const partOf = (path: Words, at: Count) => path.split("/")[at] ?? "";

const COMMANDS: readonly ("check" | "check:all")[] = ["check", "check:all"];

describe("this repo's config-conventions.json", () => {
  it.each(COMMANDS)("lists each task that `%s` runs in more packages than one", (command) => {
    // Arrange
    const listed = new Set(CONVENTIONS.sharedTasks.map(({ task }) => String(task)));

    // Act
    const shared = checksOf(checkCommandSchema.parse(command))
      .map(String)
      .filter((task) => inMoreThanOne(task));

    // Assert
    expect(shared.length).toBeGreaterThan(3);
    expect(shared.filter((task) => !listed.has(task))).toStrictEqual([]);
  });

  it("has each folder of tests its packages have, but the helpers' and those with a runner of their own", () => {
    // Arrange
    const others = new Set<Words>(["e2e", "fixtures", "helpers", "stress", "tags"]);

    // Act
    const folders = new Set(
      globSync("packages/*/tests/*/", { cwd: ROOT }).map((path) => partOf(path, 3)),
    );

    // Assert
    expect([...folders].filter((folder) => !others.has(folder)).toSorted()).toStrictEqual(
      CONVENTIONS.tests.map(({ folder }) => folder.replace("tests/", "")).toSorted(),
    );
  });
});

/** What a name stands between where the code has it as a word or a path. */
const QUOTES = ['"', "'", "`", "/"];

describe("the check's own code", () => {
  it("has no package, folder or task of this repo's in it", () => {
    // Arrange
    const packages = globSync("packages/*/package.json", { cwd: ROOT }).map((path) =>
      partOf(path, 1),
    );
    const code = globSync("packages/lint/src/convention/*.ts", { cwd: ROOT })
      .map((path) => textOf(path))
      .join("\n")
      // The words a person reads in a comment, and what each file is made with.
      .replaceAll(/\/\*\*?[^]*?\*\/|^\s*\/\/.*$|\} from "[^"]+";|^\s*'usage: .*$/gmu, "");

    // Act
    const named = [...packages, ...RUN_IN.keys()].filter((name) =>
      QUOTES.some((before) => QUOTES.some((after) => code.includes(before + name + after))),
    );

    // Assert
    expect([packages.length > 5, code.length > 10_000]).toStrictEqual([true, true]);
    expect(named).toStrictEqual([]);
  });
});
