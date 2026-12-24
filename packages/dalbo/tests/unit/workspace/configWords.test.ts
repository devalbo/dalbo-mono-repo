import { formatMessage } from "@optique/core/message";
import { type FilePath, filePathSchema, storeFolderSchema } from "dalbo-facts";
import { jsonRootSchema } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import {
  type ConfigFileFound,
  type ConfigShown,
  settingShownSchema,
} from "../../../src/workspace/config.contract.ts";
import type { ConfigJudged } from "../../../src/workspace/configPorts.ts";
import { faultsSaid, settingsTable, settingWhole } from "../../../src/workspace/configShown.ts";
import { agedSaid, usingBackup } from "../../../src/workspace/configWords.ts";
import { judge } from "../../../src/workspace/judge.ts";
import { configOver } from "../../../src/workspace/workspaceConfig.ts";
import { ABSENT, holding, NOT_READ, SECTIONS } from "./given.ts";
import { SECTIONS as DALBOS } from "../../../src/workspace/sections/every.ts";

/** What's said of a config, for each way it may be (slice-043), over sections of the tests' own. */

const judged = (file: ConfigFileFound, backup: ConfigFileFound): ConfigJudged => ({
  ...judge(SECTIONS, file, backup),
  file: filePathSchema.parse("/r/config.json"),
  backup,
});
const lineOf = (file: ConfigFileFound) =>
  formatMessage(usingBackup(judged(file, holding("{}"))), { quotes: false });
const settingsOf = (text: unknown): ConfigShown["settings"] =>
  judged(holding(text), ABSENT).shown.settings;

describe("how old the copy is", () => {
  it("is said for one that's there, and nothing for one that isn't", () => {
    expect([agedSaid(holding("{}")), agedSaid(ABSENT)]).toEqual([", of Dec 23 18:20 UTC", ""]);
  });
});

describe("the line a command says of a file that isn't right", () => {
  it.each([
    ["gone", ABSENT, "config.json is gone."],
    ["not read", NOT_READ, "config.json can't be read: EACCES."],
    [
      "settings wrong together",
      holding('{ "testWaiting": { "looks": 21 } }'),
      "config.json is wrong, testWaiting's settings don't go together: over ten minutes in all.",
    ],
    [
      "two wrong",
      holding('{ "a": 1, "b": 2 }'),
      "a isn't a section or a setting here, and 1 more.",
    ],
  ])("%s", (_case, file, words) => {
    expect(lineOf(file)).toContain(words);
  });
});

describe("dalbo config's words", () => {
  it("say one that can't be read", () => {
    expect(faultsSaid(judged(NOT_READ, ABSENT))).toContain("  it can't be read: EACCES");
  });

  it("give what a short value comes to beside it, and say a value that isn't as shipped", () => {
    const table = settingsTable(settingsOf('{ "testWaiting": { "looks": 2 } }'));
    expect(table).toMatch(/testWaiting\.looks +2 \(60 s\) +3 +file/u);
    expect(table).toMatch(/testWaiting\.everySeconds +30 +30 +shipped/u);
  });

  it("cut a long value, never inside an emoji, and say only whether it's as shipped", () => {
    const one = { ...(settingsOf("{}")[2] ?? expect.fail("no setting")), comesTo: null };
    const now = { shown: settingShownSchema.parse("x".repeat(50)), from: "file" as const };
    const shipped = settingShownSchema.parse(`${"y".repeat(38)}🐙${"y".repeat(20)}`);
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
    expect(faultsSaid(judged(holding(text), ABSENT))).toContain(`  ${why}`);
  });
});

describe("what the branches' kinds come to", () => {
  it("is their names, or none", () => {
    const naming = DALBOS.find((each) => each.name === "branchNaming");
    expect(naming?.standing({}).settings.at(-1)?.comesTo).toBe(
      "main, slice, candidate, records, squashed, unclassified",
    );
    expect(naming?.standing({ branchKinds: {} }).settings.at(-1)?.comesTo).toBe("none");
  });
});

describe("a right file whose copy can't be written", () => {
  it("is in force, and that's said", async () => {
    const said: unknown[] = [];
    const files = {
      found: (path: FilePath) =>
        Promise.resolve(path.endsWith("/config.json") ? holding("{}") : ABSENT),
      keep: () => Promise.reject(new Error("EACCES")),
    };
    const config = configOver(files, (words) => {
      said.push(formatMessage(words, { quotes: false }));
    })({ root: jsonRootSchema.parse("/r"), folder: storeFolderSchema.parse("/s") });
    expect((await config.judged()).inForce).toBe("file");
    expect(said).toEqual([
      "dalbo: config.json is right, and its copy, dalbo-config.backup.json, can't be written: EACCES. A slip in it later has no right one to go back to",
    ]);
  });
});
