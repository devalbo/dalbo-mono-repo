import { formatMessage } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  storeFolderSchema,
  timestampSchema,
  jsonRootSchema,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import {
  type ConfigFileFound,
  type ConfigShown,
  settingShownSchema,
  type SettingStanding,
} from "#src/workspace/config.contract.ts";
import type { ConfigJudged } from "#src/workspace/configPorts.ts";
import { faultsSaid, settingsTable, settingWhole } from "#src/workspace/configShown.ts";
import { configInvalidError, copySaid } from "#src/workspace/configWords.ts";
import { judge } from "#src/workspace/judge.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { ConfigInvalid, configOver } from "#src/workspace/workspaceConfig.ts";
import { ABSENT, holding, NOT_READ, SECTIONS } from "./given.ts";
import { SECTIONS as DALBOS } from "#src/workspace/sections/every.ts";

/** What's said of a config, for each way it may be (slice-043), over sections of the tests' own. */

const judged = (file: ConfigFileFound, backup: ConfigFileFound): ConfigJudged => ({
  ...judge(SECTIONS, file, backup),
  file: filePathSchema.parse("/r/config.json"),
  copy: null,
});
/** The last right one, where it's kept. */
const COPY = {
  at: filePathSchema.parse("/s/dalbo-config.backup.json"),
  writtenAt: timestampSchema.parse("2026-12-23T18:20:00.000Z"),
};
const refusalOf = (file: ConfigFileFound, copy: ConfigJudged["copy"] = COPY) =>
  formatMessage(configInvalidError({ ...judged(file, holding("{}")), copy }).message, {
    quotes: false,
  }).split("\n");
const AT = "the last right one, of Dec 23 18:20 UTC, is at /s/dalbo-config.backup.json";
const NO_COPY = "there's no copy of a right one; {} has everything as shipped";
const settingsOf = (file: ConfigFileFound): ConfigShown["settings"] =>
  judged(file, ABSENT).shown.settings;

describe("where the last right one is", () => {
  it("is said for one that's there, and that there's none for one that isn't", () => {
    // Act, Assert
    expect([copySaid({ copy: COPY }), copySaid({ copy: null })]).toStrictEqual([AT, NO_COPY]);
  });
});

const THEN = "then: pnpm dalbo config";

describe("what a command refused by the file says", () => {
  it.each([
    [
      "a comma missing",
      holding('{\n"testPages": {"shown": true}\n"a": 1 }'),
      ["config.json is wrong, line 2: a comma is missing", `mend it, ${THEN}`],
    ],
    ["gone", ABSENT, ["config.json is gone, and there was one", `put it back, ${THEN}`]],
    ["not read", NOT_READ, ["config.json can't be read: EACCES", `mend it, ${THEN}`]],
    [
      "settings wrong together",
      holding('{ "testWaiting": { "looks": 21 } }'),
      [
        "config.json is wrong, testWaiting's settings don't go together: over ten minutes in all",
        `mend it, ${THEN}`,
      ],
    ],
    [
      "three names it doesn't know, each said",
      holding('{ "a": 1, "b": 2, "c": 3 }'),
      [
        "config.json is wrong, a isn't a section or a setting here",
        "and b isn't a section or a setting here",
        "and c isn't a section or a setting here",
        `this dalbo may be older than the file: use main's, or put the name right, ${THEN}`,
      ],
    ],
  ])("%s", (_case, file, lines) => {
    // Act, Assert
    expect(refusalOf(file)).toStrictEqual([...lines, AT]);
  });

  it("says so where there's no copy to put back", () => {
    // Act, Assert
    expect(refusalOf(NOT_READ, null).at(-1)).toBe(NO_COPY);
  });
});

describe("dalbo config's words", () => {
  it("say one that can't be read", () => {
    // Act, Assert
    expect(faultsSaid(judged(NOT_READ, ABSENT))).toContain("  it can't be read: EACCES");
  });

  it("give what a short value comes to beside it, and say a value that isn't as shipped", () => {
    // Act
    const table = settingsTable(settingsOf(holding('{ "testWaiting": { "looks": 2 } }')));

    // Assert
    expect(table).toMatch(/testWaiting\.looks +2 \(60 s\) +3 +file/u);
    expect(table).toMatch(/testWaiting\.everySeconds +30 +30 +shipped/u);
  });

  it("cut a long value, never inside an emoji, and say only whether it's as shipped", () => {
    // Arrange
    const one = { ...(settingsOf(holding("{}"))[2] ?? expect.fail("no setting")), comesTo: null };
    const now: SettingStanding["now"] = {
      shown: settingShownSchema.parse("x".repeat(50)),
      from: "file",
    };
    const shipped = settingShownSchema.parse(`${"y".repeat(38)}🐙${"y".repeat(20)}`);

    // Act, Assert
    expect(settingsTable([{ ...one, now, shipped }])).toMatch(/ x{39}… +different +file/u);
    expect(settingsTable([{ ...one, now: null, shipped }])).toMatch(/ y{38}… +- /u);
    expect(settingWhole({ ...one, now: null })).toContain("now: nobody can say");
  });
});

describe("what's said of a file that isn't JSON", () => {
  it.each([
    ['{\n  "a": {\n    "b": 1\n    "c": 2\n  }\n}', "line 3: a comma is missing"],
    ['{\n  "a": [1 2]\n}', "line 2: a comma is missing"],
    ['{ "a": 1; }', "line 1: Expected ',' or '}' after property value in JSON"],
    ["{\n  a: 1 }", "line 2: Expected property name or '}' in JSON"],
    ["{\n\n", "line 1: Expected property name or '}' in JSON"],
    ["not JSON", "Unexpected token 'o', \"not JSON\" is not valid JSON"],
    ["[]", "it isn't sections by name, in { }"],
    ['{ "testPages": null }', "testPages isn't settings by name"],
    ['{ "": 1 }', '"" isn\'t a section or a setting here'],
    ['{ "testKinds": { "known": { "main": 1 } } }', 'testKinds.known is {"main":1}: main: '],
  ])("%j: %s", (text, why) => {
    // Act, Assert
    expect(faultsSaid(judged(holding(text), ABSENT))).toContain(`  ${why}`);
  });
});

describe("what the branches' kinds come to", () => {
  it("is their names, or none", () => {
    // Arrange
    const naming = DALBOS.find((each) => each.name === "branchNaming");

    // Act, Assert
    expect(naming?.standing({}).settings.at(-1)?.comesTo).toBe(
      "main, slice, candidate, records, squashed, unclassified",
    );
    expect(naming?.standing({ branchKinds: {} }).settings.at(-1)?.comesTo).toBe("none");
  });
});

/** The config over a `config.json` and a copy, its writes refused, and what it says. */
const over = (file: ConfigFileFound, copy: ConfigFileFound) => {
  const said: ShownWords[] = [];
  const files = {
    found: (path: FilePath) => Promise.resolve(path.endsWith("/config.json") ? file : copy),
    keep: () => Promise.reject(new Error("EACCES")),
  };
  const config = configOver(files, (words) => {
    said.push(shownWords(formatMessage(words, { quotes: false })));
  })({ root: jsonRootSchema.parse("/r"), folder: storeFolderSchema.parse("/s") });
  return { config, said };
};

describe("a right file whose copy can't be written", () => {
  it("is in force, and that's said", async () => {
    // Arrange
    const { config, said } = over(holding("{}"), ABSENT);

    // Act, Assert
    const read = await config.judged();
    expect(read.inForce).toBe("file");
    expect(said).toStrictEqual([
      "dalbo: config.json is right, and its copy, dalbo-config.backup.json, can't be written: EACCES. After a slip in it there'd be no right one to put back",
    ]);
  });
});

describe("a setting read from a file that's there and can't be read", () => {
  it.each([
    ["no copy", ABSENT],
    ["a right copy", holding("{}")],
  ])("is refused, with %s: never what's shipped", async (_case, copy) => {
    // Arrange
    const read = over(NOT_READ, copy).config.read(FEATURE_FLAGS);

    // Act, Assert
    await expect(read).rejects.toBeInstanceOf(ConfigInvalid);
  });
});

describe("the copy a refusal points to", () => {
  it.each([
    ["one that's there", holding("{}"), COPY],
    ["one this dalbo doesn't know all of", holding('{ "a": 1 }'), COPY],
    ["none", ABSENT, null],
    ["one that can't be read", NOT_READ, null],
    ["one cut short", holding("{"), null],
  ])("%s", async (_case, copy, pointed) => {
    // Act, Assert
    const read = await over(holding("{"), copy).config.judged();
    expect(read.copy).toStrictEqual(pointed);
  });
});
