import { formatMessage } from "@optique/core/message";
import { type FilePath, filePathSchema, storeFolderSchema } from "dalbo-facts";
import { jsonRootSchema } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import type { ConfigFileFound, ConfigShown } from "../../../src/workspace/config.contract.ts";
import type { ConfigJudged } from "../../../src/workspace/configPorts.ts";
import { faultsSaid, settingsTable, settingWhole } from "../../../src/workspace/configShown.ts";
import { agedSaid, usingBackup } from "../../../src/workspace/configWords.ts";
import { judge } from "../../../src/workspace/judge.ts";
import { configOver } from "../../../src/workspace/workspaceConfig.ts";
import { ABSENT, holding, NOT_READ, SECTIONS } from "./sections.ts";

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
      holding('{ "testWaiting": { "looks": 9 } }'),
      "config.json is wrong, testWaiting's settings don't go together: over 100 seconds in all.",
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

  it("give what a short value comes to beside it, and a long one only as whether it's shipped", () => {
    const wide = `"${"x".repeat(50)}"`;
    const lines = settingsTable(settingsOf(`{ "testWaiting": { "looks": 2, "note": ${wide} } }`));
    expect(lines).toMatch(/testWaiting\.looks +2 \(60 s\) +3 +file/u);
    expect(lines).toMatch(/testWaiting\.note +"x{38}… +null +file/u);
  });

  it("say a long value that isn't what's shipped is different, and give what's shipped when nobody can say", () => {
    const [long] = settingsOf("{}");
    const shipped = "y".repeat(50);
    const one = { ...(long ?? expect.fail("no setting")), comesTo: null };
    const parsed = Object.assign(one, { shipped });
    expect(settingsTable([parsed])).toContain("different");
    expect(settingsTable([{ ...parsed, now: null }])).toContain(`${"y".repeat(39)}…`);
    expect(settingWhole({ ...parsed, now: null })).toContain("now: nobody can say");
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
      "dalbo: config.json is right, and its copy can't be written: EACCES. A slip in it later has no right one to go back to",
    ]);
  });
});
