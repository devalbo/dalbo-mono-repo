import { mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { freshFolder } from "../../../helpers/realDalbo.ts";
import { Before, type DataTable, type DocString, Given, When } from "quickpickle";
import { expect } from "vitest";
import { type Scenario, setStore } from "../../../helpers/featureWorld.ts";
import { EVERY_SECRET, fileBytes, filled, hashOf, matchesIn, sha256 } from "./secretsScanNames.ts";
import { APPROVED, LIST, repoOf, runCheck, WHY, writeList } from "./secretsScanRepo.ts";
import { hexOf } from "../standInGit.ts";

/**
 * The secrets scan's steps (slice-024, A2 1: "Scenarios, runner widened"): files and git's list put in
 * place, the allow list written, `bin/scrubCheck.ts` run in the scenario's folder with a stand-in git
 * first on its PATH, and what it said read. Its scenarios open no store, so they run once, in the
 * SQLite set (`@store-setup:none`), as every scenario that opens none does.
 */

Before((world: Scenario) => {
  if (world.tagsMatch(["@store-setup:none"]) !== null && setStore() !== "sqlite")
    world.context.skip();
  return Promise.resolve();
});

/** A file put in the scenario's folder, as git sees it. */
const put = async (world: Scenario, file: string, holds: string, as: string): Promise<void> => {
  const repo = repoOf(world);
  const where = world.path(file);
  if (as === "tracked, and gone") {
    repo.git.tracked.push(hexOf(file));
    return;
  }
  await mkdir(as === "tracked, and a folder" ? where : dirname(where), { recursive: true });
  if (as !== "tracked, and a folder") {
    const bytes = fileBytes(holds);
    await writeFile(where, bytes);
    repo.texts.set(file, Buffer.from(bytes).toString("latin1"));
  }
  const kind = as === "not yet added" ? "added" : as === "ignored by git" ? "ignored" : "tracked";
  repo.git[kind].push(hexOf(file));
};

Given("the repo holds:", async (world: Scenario, table: DataTable) => {
  for (const { file = "", holds = "", as = "tracked" } of table.hashes()) {
    await put(world, file, holds, as === "" ? "tracked" : as);
  }
});

/** A4: a link git tracks, made in the scenario's folder pointing at `target`. */
const linked = async (world: Scenario, file: string, target: string): Promise<void> => {
  await symlink(target, world.path(file));
  repoOf(world).git.tracked.push(hexOf(file));
};

Given(
  /^the repo tracks (\S+), a link to a folder in it$/u,
  async (world: Scenario, file: string) => {
    await mkdir(world.path("docs/guide"), { recursive: true });
    await writeFile(world.path("docs/guide/a.md"), "nothing secret\n");
    await linked(world, file, "docs");
  },
);

Given(
  /^the repo tracks (\S+), a link to a file outside it holding (.+)$/u,
  async (world: Scenario, file: string, holds: string) => {
    const target = join(await freshFolder(), "held.md");
    await writeFile(target, `${filled(holds)}\n`);
    await linked(world, file, target);
  },
);

Given(
  /^the repo tracks (\S+), a link to the path (.+)$/u,
  async (world: Scenario, file: string, path: string) => {
    await linked(world, file, filled(path));
  },
);

Given("the repo holds every secret on the list, a file each", async (world: Scenario) => {
  for (const [file, text] of Object.entries(EVERY_SECRET)) {
    await writeFile(world.path(file), text);
    repoOf(world).texts.set(file, text);
    repoOf(world).git.tracked.push(hexOf(file));
  }
});

Given("git's list holds a name that isn't UTF-8", (world: Scenario) => {
  repoOf(world).git.tracked.push(hexOf(Buffer.from([0x6e, 0xff, 0x2e, 0x6d, 0x64])));
});

Given("git can't list the files", (world: Scenario) => {
  repoOf(world).git.lists = false;
});

Given("the allow list holds:", async (world: Scenario, table: DataTable) => {
  const repo = repoOf(world);
  repo.rows = table.hashes().map(({ file = "", secret = "", why = WHY, approved = APPROVED }) => ({
    file,
    sha256: hashOf(secret),
    why,
    approved,
  }));
  await writeList(world);
});

Given("the allow list holds no row", async (world: Scenario) => {
  await writeList(world);
});

Given("there's no allow list", async (world: Scenario) => {
  await rm(world.path(LIST));
});

Given("the allow list's text is:", async (world: Scenario, text: DocString) => {
  await writeFile(world.path(LIST), filled(text.toString()));
});

Given("the allow list holds a row for each, but a private key's", async (world: Scenario) => {
  const repo = repoOf(world);
  repo.rows = [...repo.texts].flatMap(([file, text]) =>
    text.includes("PRIVATE")
      ? []
      : matchesIn(text.trimEnd()).map((match) => ({
          file,
          sha256: sha256(match),
          why: WHY,
          approved: APPROVED,
        })),
  );
  await writeList(world);
});

// Driven through its own command, as a person accepting a line would (the Gherkin guide's rule 12):
// `--row` at the place, its row's blanks filled with devalbo's words, the row put in the list.
Given(
  /^the allow list holds the row --row prints for (\S+), filled in$/u,
  async (world: Scenario, at: string) => {
    await writeList(world);
    const { code, stdout, stderr } = await runCheck(world, ["--row", at, "--allowed", LIST]);
    expect({ code, stdout, stderr }).toMatchObject({ code: 0 });
    const printed = stdout.split("\n").filter((line) => line !== "");
    for (const line of printed) {
      repoOf(world).rows.push({ ...JSON.parse(line), why: WHY, approved: APPROVED });
    }
    await writeList(world);
  },
);

Given(/^the secret has been taken out of (\S+)$/u, async (world: Scenario, file: string) => {
  const text = await readFile(world.path(file), "utf8");
  const kept = text.split("\n").map((line) => (matchesIn(line).length > 0 ? "taken out" : line));
  await writeFile(world.path(file), kept.join("\n"));
  repoOf(world).texts.set(file, kept.join("\n"));
});

When(/^scrubCheck runs with (.+)$/u, async (world: Scenario, args: string) => {
  world.ranAlready(
    await runCheck(
      world,
      args.split(" ").filter((arg) => arg !== ""),
    ),
  );
});
