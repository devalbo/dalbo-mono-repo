import { jsonPathSchema } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import { CONFIG_FILE } from "../../../src/workspace/config.contract.ts";
import { judge } from "../../../src/workspace/judge.ts";
import { ROOT, txWorld } from "../../helpers/across/txWorld.ts";
import { cli } from "../../helpers/cli.ts";
import { ABSENT, holding, SECTIONS } from "./given.ts";

/** What a planted fault got past slice-043's second round by, each held here (cl-vk7's review). */

const FILE = jsonPathSchema.parse(`${ROOT}/${CONFIG_FILE}`);
const SEEN = /"slikSeen"/u;

describe("poll, of a config that isn't right", () => {
  it.each([
    ["with something new", true, []],
    ["with something new, --check", true, ["--check"]],
    ["with nothing new", false, []],
    ["with nothing new, --check", false, ["--check"]],
  ])("is refused %s: nothing shown, and nothing marked", async (_case, sent, check) => {
    const fake = await txWorld("trio");
    if (sent) {
      await cli(fake, "sliks", "tx", "is it right?", "--to", "cl-vk7", "--author", "cl-rv1");
    }
    fake.json.files.set(FILE, "{");
    const { code, printed } = await cli(fake, "poll", "cl-vk7", ...check);
    expect([code, printed]).toEqual([2, [expect.stringContaining("CONFIG_INVALID")]]);
    expect([...fake.json.files.values()].join("\n")).not.toMatch(SEEN);
  });

  it("shows a message not yet seen, once it's mended", async () => {
    const fake = await txWorld("trio");
    await cli(fake, "sliks", "tx", "is it right?", "--to", "cl-vk7", "--author", "cl-rv1");
    fake.json.files.set(FILE, "{");
    await cli(fake, "poll", "cl-vk7");
    fake.json.files.set(FILE, "{}");
    expect((await cli(fake, "poll", "cl-vk7")).printed.join("\n")).toContain("is it right?");
    expect([...fake.json.files.values()].join("\n")).toMatch(SEEN);
    expect((await cli(fake, "poll", "cl-vk7")).printed.join("\n")).toContain("nothing new");
  });
});

describe("sliks rx, of a config that isn't right", () => {
  it("is refused before a message is shown, and marks none", async () => {
    const fake = await txWorld("trio");
    await cli(fake, "sliks", "tx", "is it right?", "--to", "cl-vk7", "--author", "cl-rv1");
    fake.json.files.set(FILE, "{");
    const { code, printed } = await cli(fake, "sliks", "rx", "cl-vk7");
    expect([code, printed]).toEqual([2, [expect.stringContaining("CONFIG_INVALID")]]);
    expect([...fake.json.files.values()].join("\n")).not.toMatch(SEEN);
  });
});

describe("a slip's line", () => {
  it("is said once, the parser's own place left out", () => {
    const { problems } = judge(SECTIONS, holding('{\n  "a": 1,\n}'), ABSENT).shown;
    expect(problems).toEqual([
      { is: "not-json", why: "line 3: Expected double-quoted property name in JSON" },
    ]);
  });
});
