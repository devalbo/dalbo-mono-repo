import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { Given, When } from "quickpickle";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { MAIN } from "#src/commands/sliceStart.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import type { FeatureWord } from "#tests/helpers/featureWords.ts";
import { withFolderMade } from "#tests/helpers/git/starts/folders.ts";
import { committedOn, OWN, THEIRS } from "#tests/helpers/git/starts/situations.ts";
import { byHand, byIn, stoppedAt } from "#tests/helpers/git/starts/starting.ts";
import type { StartRepo } from "#tests/helpers/git/starts/startRepo.ts";
import { passed, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { firstOf, folders, madeAs, stopNamed, tryEach, wordsOf } from "./startWorld.ts";

/** How a start's scenarios begin, and the starts they try (slice-044; slice-start-in.feature). */

Given(/^two repos alike, where (.+)$/u, async (world: Scenario, there: FeatureWord) => {
  await madeAs(world, there, 2);
});

const INSTALL = {
  sliceStart: {
    install: {
      program: "pnpm",
      words: ["install", "--offline", "--frozen-lockfile"],
      given: { CI: "true" },
    },
  },
};
Given(
  /^a repo( with an install set)?, where (.+)$/u,
  async (world: Scenario, set: FeatureWord | null, there: FeatureWord) => {
    const [repo] = await madeAs(world, there, 1);
    if (repo !== undefined && typeof set === "string")
      await writeFile(join(rootOf(repo.main), "config.json"), JSON.stringify(INSTALL));
  },
);
Given(/^a repo where (.+)$/u, async (world: Scenario, there: FeatureWord) => {
  await madeAs(world, there, 1);
});

const FIRST = wordsOf("slice-001");
/** slice-001's start, by the options a scenario gives it. */
const ofFirst = (options: FeatureWord) => wordsOf(`${FIRST} ${options}`);

Given(
  /^(?:in one of them )?a start by --in was stopped at (.+), with "(.+)"$/u,
  async (world: Scenario, at: FeatureWord, options: FeatureWord) => {
    await stoppedAt(firstOf(world), stopNamed(at), ofFirst(options));
  },
);
Given("main has moved on since", (world: Scenario) =>
  committedOn(firstOf(world), MAIN, filePathSchema.parse("moved.md"), THEIRS),
);
Given("the draft has been mended since", async (world: Scenario) => {
  const draft = join(firstOf(world).main, "draft.md");
  const contents = await readFile(draft, "utf8");
  await writeFile(draft, `${contents}\nMended.\n`);
});
Given("the folder has been removed since, git not told", (world: Scenario) =>
  rm(firstOf(world).folder, { recursive: true }),
);

const THERE = new Map([
  ["is the main checkout, on main", ({ main }: StartRepo) => Promise.resolve(main)],
  [
    `is the main checkout, on ${OWN}`,
    async (repo: StartRepo) => {
      await repo.typed(repo.main, wordsOf(`git switch -c ${OWN} main`));
      return repo.main;
    },
  ],
  [
    "was made by hand, at main's commit, with no mark",
    (repo: StartRepo) => withFolderMade(repo, null),
  ],
  [
    "has the mark of a start of slice-002",
    (repo: StartRepo) => withFolderMade(repo, wordsOf("dalbo slice start slice-002")),
  ],
  [
    "is somebody's, and git doesn't know it",
    async ({ folder }: StartRepo) => {
      await mkdir(folder, { recursive: true });
      await writeFile(join(folder, "theirs.md"), fileTextSchema.parse("somebody's own\n"));
      return folder;
    },
  ],
]);
Given(/^that folder (.+)$/u, async (world: Scenario, how: FeatureWord) => {
  const make = THERE.get(how);
  if (make === undefined) throw new Error(`no folder "${how}"`);
  const made = await make(firstOf(world));
  folders.set(world, made);
});

/** By `--in`, with the folder there from an earlier try where the options name something in it. */
const inOther = async (repo: StartRepo, words: ReturnType<typeof wordsOf>) => {
  if (words.includes("{{the new folder}}"))
    await stoppedAt(repo, "branch", wordsOf(words.replace("{{the new folder}}", "{{main}}")));
  return byIn(repo, words, repo.folder);
};
When(
  /^(\S+) is started by hand in one, and by --in in the other, with "(.*)"$/u,
  (world: Scenario, slice: FeatureWord, options: FeatureWord) => {
    const words = wordsOf(`${slice} ${options}`.trimEnd());
    return tryEach(world, (repo, first) =>
      first ? byHand(repo, words, {}) : inOther(repo, words),
    );
  },
);
When(
  /^slice-001 is started by hand in both, with "(.+)", one of them (never committing its plan|set as planned at the end)$/u,
  (world: Scenario, options: FeatureWord, how: FeatureWord) =>
    tryEach(world, (repo, first) => {
      if (first) return byHand(repo, ofFirst(options), {});
      return byHand(repo, ofFirst(options), {
        leaving: how.startsWith("never") ? "commit" : "building",
      });
    }),
);
When(
  /^slice-001 is started by --in in both, with "(.+)"$/u,
  (world: Scenario, options: FeatureWord) =>
    tryEach(world, (repo) => byIn(repo, ofFirst(options), repo.folder)),
);
When(
  /^slice-001 is started by --in(?: in that folder)?, with "([^"]+)"$/u,
  (world: Scenario, options: FeatureWord) =>
    tryEach(world, (repo) => byIn(repo, ofFirst(options), folders.get(world) ?? repo.folder)),
);
When(
  /^slice-001 is started by --in in another folder, with "(.+)"$/u,
  (world: Scenario, options: FeatureWord) =>
    tryEach(world, (repo) =>
      byIn(repo, ofFirst(options), filePathSchema.parse(join(repo.folder, "..", "another"))),
    ),
);
const without = (options: FeatureWord) =>
  wordsOf(`pnpm dalbo slice start ${FIRST} ${options} --author devalbo`);
When(/^slice-001 is started without --in, with "(.+)"$/u, (world: Scenario, options: FeatureWord) =>
  tryEach(world, (repo) => repo.dalbo(repo.main, without(options))),
);
Given(
  /^slice-001 was started without --in, with "(.+)", and its branch never made$/u,
  async (world: Scenario, options: FeatureWord) => {
    const repo = firstOf(world);
    const ran = await repo.dalbo(repo.main, without(options));
    passed(ran);
  },
);
When("slices are listed there", (world: Scenario) =>
  tryEach(world, (repo) => repo.dalbo(repo.main, wordsOf("pnpm dalbo slices --author devalbo"))),
);

/** What another does while the install is held: it has to be done before the install is let go on. */
const MEANWHILE = new Map([
  [
    "by hand by cl-vk7",
    (repo: StartRepo, options: FeatureWord) =>
      repo.dalbo(repo.main, wordsOf(`pnpm dalbo slice start ${FIRST} ${options} --author cl-vk7`)),
  ],
  [
    "cl-vk7 adds a slice",
    (repo: StartRepo) =>
      repo.dalbo(repo.main, wordsOf('pnpm dalbo slice add --name "theirs" --author cl-vk7')),
  ],
]);
When(
  /^slice-001 is started by --in, with "([^"]+)", and (.+) while it installs$/u,
  (world: Scenario, options: FeatureWord, what: FeatureWord) =>
    tryEach(world, async (repo) => {
      const meanwhile = MEANWHILE.get(what);
      if (meanwhile === undefined) throw new Error(`nothing to do called "${what}"`);
      await writeFile(join(repo.kept, "hold"), "");
      const ended = { yet: false };
      const starting = byIn(repo, ofFirst(options), repo.folder).finally(() => {
        ended.yet = true;
      });
      while (!existsSync(join(repo.kept, "installing"))) {
        if (ended.yet) return starting;
        await sleep(10);
      }
      const ran = await meanwhile(repo, options);
      passed(ran);
      await writeFile(join(repo.kept, "go-on"), "");
      return starting;
    }),
);
