import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "dalbo-store-json";
import { STORE_FILES } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { ROOT, txWorld } from "#tests/helpers/across/txWorld.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { SET_UP } from "#tests/helpers/fakeLayout.ts";
import { workspaceConfigFrom } from "#src/workspace/configPlace.ts";
import { FEATURE_FLAGS } from "#src/workspace/sections/featureFlags.ts";
import { CONFIG_FILE } from "#src/workspace/config.contract.ts";

/** `dalbo config`, and what a command says of a file that isn't right (slice-043, CONFIG-01, 03 and 05). */

const FILE = jsonPathSchema.parse(`${ROOT}/${CONFIG_FILE}`);
const OFF = '{ "featureFlags": { "messagePages": false } }';
const SLIP = '{ "featureFlags": { "messagePages": false }\n "branchNaming": {} }';
const NONE = '{ "featureFlags": { "messagePages": 1 } , "nameRules": [] }';
const NEWER = '{ "clankerMonitor": {} }';
const REFUSED = "dalbo: CONFIG_INVALID: config.json is wrong, line 1: a comma is missing\n";

const holding = async (text: "" | typeof OFF | typeof NONE | typeof NEWER): Promise<Fake> => {
  const fake = await txWorld("trio");
  if (text !== "") fake.json.files.set(FILE, text);
  return fake;
};
const backupIn = ({ json }: Fake) =>
  [...json.files].find(([at]) => at.endsWith(STORE_FILES.configBackup));

describe("dalbo config", () => {
  it("lists every setting, its value now, what's shipped and where it's from", async () => {
    // Act
    const fake = await holding(OFF);
    const { code, printed } = await cli(fake, "config");

    // Assert
    expect(code).toBe(0);
    expect(printed.join("\n").split("\n")).toStrictEqual([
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
      expect.stringMatching(/^sliceStart\.install +null +null +shipped +what installs/u),
    ]);
  });

  it("gives a section's settings by its name, and one setting whole by its own", async () => {
    // Arrange
    const fake = await holding(OFF);

    // Act, Assert
    const told = await cli(fake, "config", "featureFlags");
    expect(told.printed.join("\n").split("\n")).toHaveLength(2);
    const flag = await cli(fake, "config", "featureFlags.messagePages");
    expect(flag.printed).toStrictEqual([
      [
        "featureFlags.messagePages",
        "  what it does: each message has a page of its own",
        "  what it may be: true or false",
        "  now: false, from the file",
        "  shipped: true",
      ].join("\n"),
    ]);
    const named = await cli(fake, "config", "branchNaming.nameRules");
    const rules = named.printed.join("\n");
    expect(rules).toContain(', as shipped\n  which comes to: 6 rules\n  shipped: [{"name":"main"');
  });
});

/** A store folder whose own config holds `text`, or that has none. */
const seen = (text: "{}" | null) => ({ ...SET_UP, config: readConfig(text) });

describe("dalbo config, asked for what isn't there", () => {
  it("refuses a name there isn't, with the nearest there is", async () => {
    // Arrange
    const fake = await holding("");

    // Act, Assert
    const { code, printed } = await cli(fake, "config", "featureFlags.messagePage");
    expect([code, printed[0]]).toStrictEqual([
      2,
      "dalbo: SETTING_NOT_FOUND: there's no setting or section featureFlags.messagePage: did you mean featureFlags.messagePages?",
    ]);
    const far = await cli(fake, "config", "q");
    expect(far.printed[0]).toMatch(/section q$/u);
  });

  it("has what's shipped where there's no JSON store, needing no author, and says there's nowhere to set one", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });

    // Act
    const { code, printed } = await cli(fake, "config");

    // Assert
    expect([code, printed[1]]).toStrictEqual([
      0,
      "there's no JSON store here, so there's nowhere to set one yet: init --root sets one up",
    ]);
  });
});

describe("dalbo config, where there's nothing to read it from", () => {
  it("is as shipped where no store's set up, and refused where the store's own config isn't right", async () => {
    // Act, Assert
    const none = await cli(
      fakeContext({ files: workspaceFiles("dalbo-mono-repo"), seen: seen(null) }),
      "config",
    );
    expect([none.code, none.printed.length]).toStrictEqual([0, 2]);
    const { code, printed } = await cli(
      fakeContext({ files: workspaceFiles("dalbo-mono-repo"), seen: seen("{}") }),
      "config",
    );
    expect([code, printed[0]?.startsWith("dalbo: STORE_CONFIG_INVALID: ")]).toStrictEqual([
      2,
      true,
    ]);
  });

  it("is refused outside a repo", async () => {
    // Act
    const { code, printed } = await cli(fakeContext({}), "config");

    // Assert
    expect([code, printed[0]?.startsWith("dalbo: ROOT_NOT_FOUND: ")]).toStrictEqual([2, true]);
  });
});

describe("a command's own config", () => {
  it("reads a section from the folder the command runs in", async () => {
    // Arrange
    const { ctx } = await holding(OFF);
    const config = workspaceConfigFrom(ctx, path("/repo/packages/p"));

    // Act, Assert
    await expect(config.read(FEATURE_FLAGS)).resolves.toStrictEqual({ messagePages: false });
  });
});

describe("a config that isn't right", () => {
  it("is in force in no part, each fault said by dalbo config, and where the last right one is", async () => {
    // Arrange
    const fake = await holding(OFF);
    await cli(fake, "config");
    const [at, text] = backupIn(fake) ?? expect.fail("no copy kept");

    // Act, Assert
    expect(text).toBe(OFF);
    fake.json.files.set(FILE, SLIP);
    const { code, printed } = await cli(fake, "config", "featureFlags");
    expect(code).toBe(1);
    expect(printed[0]).toMatch(/messagePages +nobody can say +true +- /u);
    expect(printed[1]).toBe(
      `\n${FILE} isn't right, and a command that needs a setting is refused till it is:\n  line 1: a comma is missing\nthe last right one, of Dec 23 18:20 UTC, is at ${at}`,
    );
    expect(backupIn(fake)).toStrictEqual([at, OFF]);
    fake.json.files.delete(FILE);
    const told = await cli(fake, "config");
    expect(told.printed[1]).toContain("  it's gone, and there was one");
  });

  it("refuses a command that needs a setting, saying it nowhere else, and one that needs none goes on", async () => {
    // Arrange
    const fake = await holding(OFF);
    await cli(fake, "config");
    fake.json.files.set(FILE, SLIP);

    // Act, Assert
    const { code, printed } = await cli(fake, "pages", "render", "--check");
    expect([code, printed[0]?.startsWith(REFUSED), fake.json.said]).toStrictEqual([2, true, []]);
    const told = await cli(fake, "slices", "--author", "cl-vk7");
    expect(told.code).toBe(0);
  });
});

describe("a config put right", () => {
  it("put back by hand from its copy, is as it was", async () => {
    // Arrange
    const fake = await holding(OFF);
    await cli(fake, "config");
    fake.json.files.delete(FILE);

    // Act, Assert
    const told = await cli(fake, "pages", "render", "--check");
    expect(told.code).toBe(2);
    fake.json.files.set(FILE, (backupIn(fake) ?? expect.fail("no copy kept"))[1]);
    const { code, printed } = await cli(fake, "pages", "render", "--check");
    expect([code, printed.at(-2)?.includes("the slik pages are off")]).toStrictEqual([0, true]);
  });
});

describe("a config that isn't right, with no copy", () => {
  it("has nobody say what's in force, each fault said, and that there's no copy", async () => {
    // Arrange
    const fake = await holding(NONE);

    // Act
    const { code, printed } = await cli(fake, "config");

    // Assert
    expect(code).toBe(1);
    expect(printed[0]).toMatch(/messagePages +nobody can say +true +- /u);
    expect(printed[1]).toContain("  nameRules isn't a section or a setting here");
    expect(printed[1]).toContain("  featureFlags.messagePages is 1: ");
    expect(printed[1]).toContain("\nthere's no copy of a right one; {} has everything as shipped");
    const told = await cli(fake, "config", "featureFlags.messagePages");
    expect(told.printed[0]).toContain("  now: nobody can say");
  });

  it("of names alone it doesn't know, says this dalbo may be older, in the refusal too", async () => {
    // Arrange
    const fake = await holding(NEWER);
    const older = "this dalbo may be older than the file: use main's";

    // Act, Assert
    const told = await cli(fake, "config");
    expect(told.printed[1]).toContain(older);
    const { code, printed } = await cli(fake, "pages", "render", "--check");
    expect(code).toBe(2);
    expect(printed[0]).toMatch(/^dalbo: CONFIG_INVALID: config\.json is wrong, clankerMonitor/u);
    expect(printed[0]).toContain(older);
  });
});
