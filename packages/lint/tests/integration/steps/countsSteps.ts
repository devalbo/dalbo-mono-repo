import { join } from "node:path";
import { Given, setWorldConstructor, Then, When } from "quickpickle";
import { expect } from "vitest";
import {
  COMMITS,
  type Counted,
  CountsWorld,
  keepResult,
  resultOf,
  RUNS,
  type StepWord,
  type Told,
} from "#tests/helpers/repos/countsScene.ts";
import { HEAD, REPO } from "#tests/helpers/repos/smallRepo.ts";

/**
 * counts-trend.feature's steps (slice-023h, Design 10): what's kept is written through the contract's own shape, and each command is the
 * root's own script, run for real in a scenario's folder.
 */

setWorldConstructor(CountsWorld);

const [OF, CLI, LINT] = ["eslint/max-params", "packages/dalbo/src/cli", "lint-dailies"];
/** So many of the lint's rule that the feature speaks of, where it says no other. */
const some = (many: Counted["many"]): Counted => ({ of: OF, in: CLI, many });

Given(
  /^the (?<landing>first|second) landing's folder has lint-dailies' result, counting (?<many>\S+) (?:there|of "eslint\/max-params" in "packages\/dalbo\/src\/cli")$/u,
  (told: Told, landing: "first" | "second", many: StepWord) => {
    keepResult(told, landing, { checker: LINT, counts: [some(many)] });
  },
);
Given(
  /^the first landing counted (?<a>\d+) of "(?<of>.+)" in "(?<inA>.+)" and (?<b>\d+) in "(?<inB>.+)"$/u,
  (told: Told, a: StepWord, of: StepWord, inA: StepWord, b: StepWord, inB: StepWord) => {
    const counts = [
      { of, in: inA, many: a },
      { of, in: inB, many: b },
    ];
    // Read back by the second's step, which names no rule.
    told.scene.write("of.txt", of);
    keepResult(told, "first", { checker: LINT, counts });
  },
);
Given(
  /^the second landing counted (?<a>\d+) in "(?<inA>.+)" and (?<b>\d+) in "(?<inB>.+)"$/u,
  (told: Told, a: StepWord, inA: StepWord, b: StepWord, inB: StepWord) => {
    const of = told.scene.read("of.txt");
    const counts = [
      { of, in: inA, many: a },
      { of, in: inB, many: b },
    ];
    keepResult(told, "second", { checker: LINT, counts });
  },
);

Given("the first landing's folder has lint-dailies' result", (told: Told) => {
  keepResult(told, "first", { checker: LINT, counts: [some("41")] });
});
Given("for the second landing there's no folder at all", ({ scene }: Told) => {
  expect(scene.isThere(join(RUNS, COMMITS.second))).toBe(false);
});
Given(
  /^for the second landing there's a lint-dailies.json (?<how>with its commit missing|that says format 2)$/u,
  ({ scene }: Told, how: "with its commit missing" | "that says format 2") => {
    const { commit, ...rest } = resultOf("second", { checker: LINT, counts: [some("41")] });
    const written = how === "that says format 2" ? { commit, ...rest, format: 2 } : rest;
    scene.write(join(RUNS, commit, "lint-dailies.json"), JSON.stringify(written));
  },
);
Given("for the second landing there's a folder with naked-types.json alone", (told: Told) => {
  keepResult(told, "second", { checker: "naked-types", counts: [some("9")] });
});
Given("for the second landing there's one measured by another version of oxlint", (told: Told) => {
  keepResult(told, "second", { checker: LINT, counts: [some("41")], oxlint: "1.99.0" });
});

Given(
  /^three landings, whose lint-dailies counted (?<first>\d+), then nothing kept by it, then (?<third>\d+) of "(?<of>.+)"$/u,
  (told: Told, first: StepWord, third: StepWord, of: StepWord) => {
    keepResult(told, "first", { checker: LINT, counts: [{ ...some(first), of }] });
    keepResult(told, "third", { checker: LINT, counts: [{ ...some(third), of }] });
  },
);
Given(
  /^in the same three naked-types counted (?<first>\d+), then (?<second>\d+), then (?<third>\d+) of "(?<of>.+)"$/u,
  (told: Told, first: StepWord, second: StepWord, third: StepWord, of: StepWord) => {
    const checker = "naked-types";
    keepResult(told, "first", { checker, counts: [{ ...some(first), of }] });
    keepResult(told, "second", { checker, counts: [{ ...some(second), of }] });
    keepResult(told, "third", { checker, counts: [{ ...some(third), of }] });
  },
);

/** naked-types, this repo's own, in a project with one plain `string` that its list lets by. */
const project = ({ scene }: Told) => {
  const program = "packages/limits/bin/nakedTypes.ts";
  const file = "packages/limits/src/one.ts";
  const list = { approvedBy: [], rows: [{ file, most: 1 }], forGood: [] };
  scene.write(program, `import ${JSON.stringify(join(REPO, program))};\n`);
  scene.write("package.json", '{ "name": "small", "type": "module" }');
  scene.write("packages/limits/package.json", '{ "name": "limits" }');
  scene.write(file, "export type One = string;\n");
  scene.write("naked-types.approved.json", JSON.stringify(list));
};
const WHERE = "a small project with one checker, where";
Given(`${WHERE} everything is committed`, project);
Given(`${WHERE} its counts are kept at this commit`, async (told: Told) => {
  project(told);
  await told.scene.run(`pnpm counts:keep ${RUNS}`);
  expect(told.scene.exit(), told.scene.lines().join("\n")).toBe("0");
});
Given(`${WHERE} a file is changed and not committed`, (told: Told) => {
  project(told);
  told.scene.gitSays("changed");
});
Given(`${WHERE} the checker can't list the files`, (told: Told) => {
  project(told);
  told.scene.gitSays("can't list");
});

When(
  /^I (?:ask what moved|ask for the trend|keep its counts), by running:$/u,
  async ({ scene }: Told, command: StepWord) => {
    // A step's text comes as an object with its words.
    await scene.run(String(command));
  },
);
When("I ask what moved between them, as above", async ({ scene }: Told) => {
  await scene.run(`pnpm counts:trend ${RUNS} --between <first commit> <second commit>`);
});

Then(/^it says "(?<words>.*)"$/u, ({ scene }: Told, words: StepWord) => {
  const said = words.replace("<second commit>", COMMITS.second).replace("<commit>", HEAD);
  // A file is named with its commit's folder before it.
  const line = scene.lines().find((each) => each === said || each.endsWith(`/${said}`));
  expect(line, scene.lines().join("\n")).toBeDefined();
});
Then(/^it doesn't say "(?<words>.*)"$/u, ({ scene }: Told, words: StepWord) => {
  expect(scene.lines()).not.toContain(words);
});
Then(/^the first line is "(?<words>.*)"$/u, ({ scene }: Told, words: StepWord) => {
  expect(scene.lines()[0]).toBe(words);
});
Then(/^a line after it is "(?<words>.*)"$/u, ({ scene }: Told, words: StepWord) => {
  expect(scene.lines().slice(1)).toContain(words);
});
Then(/^it ends with exit code (?<code>\d)$/u, ({ scene }: Told, code: StepWord) => {
  expect(scene.exit(), scene.lines().join("\n")).toBe(String(code));
});
