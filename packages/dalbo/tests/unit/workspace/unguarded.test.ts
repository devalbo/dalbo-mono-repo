import { chmod, mkdir } from "node:fs/promises";
import { storeFolderSchema, jsonRootSchema } from "dalbo-facts";
import { jsonPathSchema } from "dalbo-store-json";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { nodeConfigFiles } from "#src/adapters/node/configFiles.ts";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import {
  CONFIG_FILE,
  configFileTextSchema,
  sectionNameSchema,
} from "#src/workspace/config.contract.ts";
import { settingsTable } from "#src/workspace/configShown.ts";
import { maybeOlder } from "#src/workspace/configWords.ts";
import { declared } from "#src/workspace/declared.ts";
import { judge } from "#src/workspace/judge.ts";
import { configFilesAt } from "#src/workspace/workspaceConfig.ts";
import { ROOT, txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";
import { ABSENT, holding, says, SECTIONS, written } from "./given.ts";

/** What a planted fault got past slice-043's other cases by, each held here (cl-vk7's review). */

const problemsOf = (file: ReturnType<typeof written>) =>
  judge(SECTIONS, file, ABSENT).shown.problems;

describe("a missing comma", () => {
  it.each([
    ["a negative number", "[\n1\n-2]"],
    ["a list", "[\n[1]\n[2]]"],
    ["a group", "[\n{}\n{}]"],
    ["true", "[\n1\ntrue]"],
  ])("is said on the line it should end, before %s", (_what, text) => {
    // Act, Assert
    expect(problemsOf(holding(text))).toStrictEqual([
      { is: "not-json", why: "line 2: a comma is missing" },
    ]);
  });

  it("isn't said of what no comma would mend, and the parser's words are on one line", () => {
    // Act
    const [problem] = problemsOf(holding('{\n"testPages": {\n"shown": ture\n}\n}'));

    // Assert
    expect(problem).toHaveProperty("why", expect.stringMatching(/^.*ture.*$/u));
  });
});

describe("what's wrong, all of it said", () => {
  it("has settings that don't go together beside a name there isn't", () => {
    // Arrange
    const file = written({ testWaiting: { looks: 21, lookz: 1 } });

    // Act, Assert
    expect(problemsOf(file).map(({ is }) => is)).toStrictEqual(["not-known", "not-together"]);
  });

  it("has each thing wrong in one setting", () => {
    // Arrange
    const shape = { pair: z.strictObject({ one: z.boolean(), two: z.boolean() }) };
    const pairs = declared({
      name: sectionNameSchema.parse("testPairs"),
      schema: z.strictObject(shape),
      shipped: () => ({ pair: { one: true, two: true } }),
      about: { pair: says },
    });

    // Act
    const { problems } = pairs.standing({ pair: { one: 1, two: 2 } });

    // Assert
    expect(problems).toHaveLength(1);
    expect(problems[0]).toHaveProperty("why", expect.stringMatching(/one: .*; two: /u));
  });

  it("isn't put down to an older dalbo when a value is wrong too", () => {
    // Act
    const both = problemsOf(written({ testPage: {}, testPages: { shown: 1 } }));

    // Assert
    expect([both.length, maybeOlder(both), maybeOlder(both.slice(0, 1))]).toStrictEqual([
      2,
      false,
      true,
    ]);
  });
});

describe("a value's place on its line", () => {
  it.each([
    [40, /^x{40}$/u],
    [41, /^x{39}…$/u],
  ])("%i long", (long, shown) => {
    // Arrange
    const [one] = judge(SECTIONS, ABSENT, ABSENT).shown.settings;
    const { shape } = z.object({ shipped: z.string().brand("SettingShown") });
    const shipped = shape.shipped.parse("x".repeat(long));

    // Act
    const table = settingsTable([{ ...(one ?? expect.fail("no setting")), now: null, shipped }]);

    // Assert
    expect(table.split("\n")[1]?.split(/ {2,}/u)[2]).toMatch(shown);
  });
});

/** A store whose `config.json` was right, and has been cut short. */
const world = async () => {
  const fake = await txWorld("trio");
  const file = jsonPathSchema.parse(`${ROOT}/${CONFIG_FILE}`);
  fake.json.files.set(file, "{}");
  await cli(fake, "config");
  fake.json.files.set(file, "{");
  return fake;
};

describe("dalbo config, of a file that isn't right", () => {
  it("says it in its own output, and not on stderr too", async () => {
    // Arrange
    const fake = await world();

    // Act, Assert
    const told = await cli(fake, "config");
    expect(told.code).toBe(1);
    expect(fake.json.said).toStrictEqual([]);
  });

  it("is kept as a run that was done, not refused", async () => {
    // Arrange
    const fake = await world();

    // Act
    await cli(fake, "config", "--author", "cl-vk7");

    // Assert
    const kept = [...fake.files].filter(([at]) => at.includes("pending")).map(([, text]) => text);
    const lines = kept.join("").trimEnd().split("\n");
    expect(lines.at(-1)).toContain('"commandOutcome":"done"');
  });

  it("suggests a name that's far from what was typed, but shares something with it", async () => {
    // Act
    const at = await world();
    const { printed } = await cli(at, "config", "featureFlag.pages");

    // Assert
    expect(printed[0]).toContain("did you mean featureFlags");
  });
});

const TEXT = configFileTextSchema.parse("{}");
const NEWER = configFileTextSchema.parse('{ "a": 1 }');
const placed = () => {
  const root = jsonRootSchema.parse(tempFolder("dalbo-config-unguarded-"));
  return { root, ...configFilesAt({ root, folder: storeFolderSchema.parse(root) }) };
};

describe("the copy, on Node's files", () => {
  it("is put in place whole, never written over where it is", async () => {
    // Arrange
    const { backup } = placed();
    await nodeConfigFiles.keep(backup, TEXT);
    await chmod(backup, 0o400);

    // Act
    await nodeConfigFiles.keep(backup, NEWER);

    // Assert
    await expect(nodeConfigFiles.found(backup)).resolves.toMatchObject({ text: NEWER });
  });

  it("leaves nothing behind when it's written and can't be put in place", async () => {
    // Arrange
    const { root, backup } = placed();
    await mkdir(`${backup}/inside`, { recursive: true });

    // Act, Assert
    await expect(nodeConfigFiles.keep(backup, TEXT)).rejects.toThrow(/EISDIR|ENOTEMPTY|EEXIST/u);
    await expect(nodeFileOps.list(jsonPathSchema.parse(root))).resolves.toStrictEqual([]);
  });

  it("is written under a name of this run's own, so another's half-written one is let be", async () => {
    // Arrange
    const { backup } = placed();
    await mkdir(`${backup}.writing`);

    // Act
    await nodeConfigFiles.keep(backup, TEXT);

    // Assert
    await expect(nodeConfigFiles.found(backup)).resolves.toMatchObject({ text: TEXT });
  });
});
