import { jsonPathSchema } from "dalbo-store-json";
import { describe, expect, it } from "vitest";
import { CONFIG_FILE } from "../../../src/workspace/config.contract.ts";
import { judge } from "../../../src/workspace/judge.ts";
import { ROOT, txWorld } from "../../helpers/across/txWorld.ts";
import { cli } from "../../helpers/cli.ts";
import { ABSENT, holding, SECTIONS } from "./given.ts";

/** What a planted fault got past slice-043's second round by, each held here (cl-vk7's review). */

const FILE = jsonPathSchema.parse(`${ROOT}/${CONFIG_FILE}`);
const UNMARKED = "no message is marked seen";

describe("poll, of a config that isn't right", () => {
  it("marks what it shows as it always does, where the last right copy is in force", async () => {
    const fake = await txWorld("trio");
    fake.json.files.set(FILE, "{}");
    await cli(fake, "config");
    await cli(fake, "sliks", "tx", "is it right?", "--to", "cl-vk7", "--author", "cl-rv1");
    fake.json.files.set(FILE, "{");
    const first = (await cli(fake, "poll", "cl-vk7")).printed.join("\n");
    expect(first).toContain("is it right?");
    expect(first).not.toContain(UNMARKED);
    expect((await cli(fake, "poll", "cl-vk7")).printed.join("\n")).toContain("nothing new");
  });

  it("says none is marked only where it shows one", async () => {
    const fake = await txWorld("trio");
    fake.json.files.set(FILE, "{");
    const { printed } = await cli(fake, "poll", "cl-vk7");
    expect(printed.join("\n")).toContain("there's no right copy");
    expect(printed.join("\n")).not.toContain(UNMARKED);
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
