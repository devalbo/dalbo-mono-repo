import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "dalbo-store-json";
import { formatMessage } from "@optique/core/message";
import { STORE_FILES } from "dalbo-facts";
import { cli } from "../../helpers/cli.ts";
import { type Fake, fakeContext, path, workspaceFiles } from "../../helpers/fakeContext.ts";
import { ROOT, txWorld } from "../../helpers/across/txWorld.ts";
import { readConfig } from "../../../src/facts/layout/configRead.ts";
import { SET_UP } from "../../helpers/fakeLayout.ts";
import { workspaceConfigFrom } from "../../../src/workspace/configPlace.ts";
import { FEATURE_FLAGS } from "../../../src/workspace/sections/featureFlags.ts";
import { CONFIG_FILE } from "../../../src/workspace/config.contract.ts";

/** `dalbo config`, and what a command says of a file that isn't right (slice-043, CONFIG-01, 03 and 05). */

const FILE = jsonPathSchema.parse(`${ROOT}/${CONFIG_FILE}`);
const OFF = '{ "featureFlags": { "messagePages": false } }';
const SLIP = '{ "featureFlags": { "messagePages": false }\n "branchNaming": {} }';
const NONE = '{ "featureFlags": { "messagePages": 1 } , "nameRules": [] }';
const NEWER = '{ "clankerMonitor": {} }';
const LINE =
  "dalbo: config.json is wrong, line 1: a comma is missing. Using the last right one, of Dec 23 18:20 UTC. See: dalbo config";

const UNMARKED = "no message is marked seen till config.json is right";

const holding = async (text: "" | typeof OFF | typeof NONE | typeof NEWER): Promise<Fake> => {
  const fake = await txWorld("trio");
  if (text !== "") fake.json.files.set(FILE, text);
  return fake;
};
const saidOf = ({ json }: Fake) =>
  json.said.map((words) => formatMessage(words, { quotes: false }));
const backupIn = ({ json }: Fake) =>
  [...json.files].find(([at]) => at.endsWith(STORE_FILES.configBackup))?.[1];

describe("dalbo config", () => {
  it("lists every setting, its value now, what's shipped and where it's from", async () => {
    const { code, printed } = await cli(await holding(OFF), "config");
    expect(code).toBe(0);
    expect(printed.join("\n").split("\n")).toEqual([
      expect.stringMatching(/^SETTING +NOW +SHIPPED +FROM +WHAT IT DOES$/u),
      expect.stringMatching(
        /^featureFlags\.messagePages +false +true +file +each message has a page of its own$/u,
      ),
      expect.stringMatching(
        /^branchNaming\.nameRules +6 rules +same +shipped +which branch names/u,
      ),
      expect.stringMatching(
        /^branchNaming\.branchKinds +main, slice, .*… +same +shipped +what each kind/u,
      ),
    ]);
  });

  it("gives a section's settings by its name, and one setting whole by its own", async () => {
    const fake = await holding(OFF);
    expect((await cli(fake, "config", "featureFlags")).printed.join("\n").split("\n")).toHaveLength(
      2,
    );
    expect((await cli(fake, "config", "featureFlags.messagePages")).printed).toEqual([
      [
        "featureFlags.messagePages",
        "  what it does: each message has a page of its own",
        "  what it may be: true or false",
        "  now: false, from the file",
        "  shipped: true",
      ].join("\n"),
    ]);
    const rules = (await cli(fake, "config", "branchNaming.nameRules")).printed.join("\n");
    expect(rules).toContain(', as shipped\n  which comes to: 6 rules\n  shipped: [{"name":"main"');
  });
});

/** A store folder whose own config holds `text`, or that has none. */
const seen = (text: "{}" | null) => ({ ...SET_UP, config: readConfig(text) });

describe("dalbo config, asked for what isn't there", () => {
  it("refuses a name there isn't, with the nearest there is", async () => {
    const fake = await holding("");
    const { code, printed } = await cli(fake, "config", "featureFlags.messagePage");
    expect([code, printed[0]]).toEqual([
      2,
      "dalbo: SETTING_NOT_FOUND: there's no setting or section featureFlags.messagePage: did you mean featureFlags.messagePages?",
    ]);
    const far = await cli(fake, "config", "q");
    expect(far.printed[0]).toMatch(/section q$/u);
  });

  it("has what's shipped where there's no JSON store, needing no author, and says there's nowhere to set one", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const { code, printed } = await cli(fake, "config");
    expect([code, printed[1]]).toEqual([
      0,
      "there's no JSON store here, so there's nowhere to set one yet: init --root sets one up",
    ]);
  });

  it("is as shipped where no store's set up, and refused where the store's own config isn't right", async () => {
    const none = await cli(fakeContext({ files: workspaceFiles(), seen: seen(null) }), "config");
    expect([none.code, none.printed.length]).toEqual([0, 2]);
    const { code, printed } = await cli(
      fakeContext({ files: workspaceFiles(), seen: seen("{}") }),
      "config",
    );
    expect([code, printed[0]?.startsWith("dalbo: STORE_CONFIG_INVALID: ")]).toEqual([2, true]);
  });

  it("is refused outside a repo", async () => {
    const { code, printed } = await cli(fakeContext(), "config");
    expect([code, printed[0]?.startsWith("dalbo: ROOT_NOT_FOUND: ")]).toEqual([2, true]);
  });
});

describe("a command's own config", () => {
  it("reads a section from the folder the command runs in", async () => {
    const { ctx } = await holding(OFF);
    const config = workspaceConfigFrom(ctx, path("/repo/packages/p"));
    expect(await config.read(FEATURE_FLAGS)).toEqual({ messagePages: false });
  });
});

describe("a config that isn't right", () => {
  it("leaves its last right copy in force, each fault said by dalbo config, which exits 1", async () => {
    const fake = await holding(OFF);
    await cli(fake, "config");
    expect(backupIn(fake)).toBe(OFF);
    fake.json.files.set(FILE, SLIP);
    const { code, printed } = await cli(fake, "config", "featureFlags");
    expect(code).toBe(1);
    expect(printed[0]).toMatch(/messagePages +false +true +backup /u);
    expect(printed[1]).toBe(
      `\n${FILE} isn't right, and what's in force is the last right one, of Dec 23 18:20 UTC:\n  line 1: a comma is missing`,
    );
    expect(backupIn(fake)).toBe(OFF);
    fake.json.files.delete(FILE);
    expect((await cli(fake, "config")).printed[1]).toContain("  it's gone, and there was one");
  });

  it("is said on stderr by a command that reads a setting, which does as before", async () => {
    const fake = await holding(OFF);
    await cli(fake, "config");
    fake.json.files.set(FILE, SLIP);
    const { code, printed } = await cli(fake, "pages", "render", "--check");
    expect([code, printed.at(-2)?.includes("the slik pages are off")]).toEqual([0, true]);
    expect(saidOf(fake)).toEqual([LINE]);
  });

  it("is said by poll at the top of its own output", async () => {
    const fake = await holding(OFF);
    await cli(fake, "config");
    fake.json.files.set(FILE, SLIP);
    const { code, printed } = await cli(fake, "poll", "cl-vk7", "--check");
    expect([code, printed[0]]).toEqual([0, LINE]);
    fake.json.files.set(FILE, OFF);
    expect((await cli(fake, "poll", "cl-vk7", "--check")).printed.join("\n")).not.toContain(
      "config.json",
    );
  });
});

describe("a config that isn't right, with no right copy", () => {
  it("has nobody say what's in force, and poll says so too", async () => {
    const fake = await holding(NONE);
    const { code, printed } = await cli(fake, "config");
    expect(code).toBe(1);
    expect(printed[0]).toMatch(/messagePages +nobody can say +true +- /u);
    expect(printed[1]).toContain("there's no right copy of it to go by, so a command that reads");
    expect(printed[1]).toContain("  nameRules isn't a section or a setting here");
    expect(printed[1]).toContain("  featureFlags.messagePages is 1: ");
    expect((await cli(fake, "config", "featureFlags.messagePages")).printed[0]).toContain(
      "  now: nobody can say",
    );
    expect((await cli(fake, "poll", "cl-vk7", "--check")).printed[0]).toMatch(
      /^dalbo: config\.json is wrong, nameRules isn't .*, and 1 more, and there's no right copy/u,
    );
  });

  it("has poll show a new message all the same, mark none seen, and say so", async () => {
    const fake = await holding("");
    await cli(fake, "sliks", "tx", "is it right?", "--to", "cl-vk7", "--author", "cl-rv1");
    fake.json.files.set(FILE, NONE);
    const checked = await cli(fake, "poll", "cl-vk7", "--check");
    expect(checked.printed.join("\n")).not.toContain(UNMARKED);
    const { code, printed } = await cli(fake, "poll", "cl-vk7");
    expect([code, printed[1]]).toEqual([0, expect.stringContaining(UNMARKED)]);
    expect(printed.join("\n")).toContain("is it right?");
    fake.json.files.set(FILE, OFF);
    expect((await cli(fake, "poll", "cl-vk7")).printed.join("\n")).not.toContain("nothing new");
    expect((await cli(fake, "poll", "cl-vk7")).printed.join("\n")).toContain("nothing new");
  });

  it("of names alone it doesn't know, says this dalbo may be older, in the refusal too", async () => {
    const fake = await holding(NEWER);
    const older = "this dalbo may be older than the file: use main's";
    expect((await cli(fake, "config")).printed[1]).toContain(older);
    const { code, printed } = await cli(fake, "pages", "render", "--check");
    expect(code).toBe(2);
    expect(printed[0]).toMatch(/^dalbo: CONFIG_INVALID: config\.json is wrong, clankerMonitor/u);
    expect(printed[0]).toContain(older);
  });
});
