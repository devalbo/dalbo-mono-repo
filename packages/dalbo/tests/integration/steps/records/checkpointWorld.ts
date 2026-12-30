import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { expect } from "vitest";
import type { CHECKPOINT_SENTENCES } from "#tests/helpers/across/checkpointSentences.ts";
import { textAt } from "#tests/helpers/git/standIn/state.ts";
import { type StandInRepo, standInRepo } from "#tests/helpers/git/standIn/standInRepo.ts";
import { MAINTAINER, type Scenario } from "#tests/helpers/featureWorld.ts";
import { filesUnder, journalOf, logsOf, rootOf, saidBy } from "#tests/helpers/jsonStoreHeld.ts";
import type { ChangedFile } from "dalbo-version-control";

/** A scenario's repo, its git the stand-in, and what's been committed in it (slice-033b). */

const repos = new WeakMap<Scenario, StandInRepo>();
type Commits = Awaited<ReturnType<StandInRepo["git"]["commits"]>>;
/** The commits there were before the scenario's last command. */
const before = new WeakMap<Scenario, Commits>();

/** The scenario's folder made a repo, the stand-in first on the `PATH` of every command it runs. */
export const madeARepo = async (world: Scenario): Promise<void> => {
  const repo = await standInRepo(world.folder);
  repos.set(world, repo);
  world.setForCommands("PATH", `${repo.path}${delimiter}${process.env["PATH"] ?? ""}`);
};

export const repoOf = (world: Scenario): StandInRepo => {
  const repo = repos.get(world);
  if (repo === undefined) throw new Error("the scenario runs no checkpoint, so it has no repo");
  return repo;
};

/** The commits kept, where the scenario has a repo: just before each command. */
export const countCommits = async (world: Scenario): Promise<void> => {
  const repo = repos.get(world);
  if (repo === undefined) return;
  const commits = await repo.git.commits();
  before.set(world, commits);
};

/** Those its last command made. */
export const madeByLast = async (world: Scenario): Promise<Commits> => {
  const all = await repoOf(world).git.commits();
  return all.slice(before.get(world)?.length ?? 0);
};

/** The last commit there is. */
export const lastCommit = async (world: Scenario): Promise<Commits[number]> => {
  const commits = await repoOf(world).git.commits();
  const made = commits.at(-1);
  if (made === undefined) throw new Error(`nothing has been committed\n${saidBy(world.ran)}`);
  return made;
};

/** A file's text in the last commit, and in the folder now; null where it isn't. */
export const inBoth = async (world: Scenario, path: ChangedFile) => {
  const { files } = await lastCommit(world);
  const committed = files.get(path) ?? null;
  return { committed, now: textAt(world.folder, path) };
};

/** Every log, and every page dalbo rendered, as the folder has them now, by path from the top. */
export const logsAndPages = async (world: Scenario): ReturnType<typeof filesUnder> => {
  const root = await filesUnder(rootOf(world.folder));
  return Object.fromEntries(
    Object.entries(root)
      .filter(([path, text]) =>
        path.startsWith("store/")
          ? path.endsWith(".log.jsonl")
          : path.endsWith(".md") && text.includes("Rendered by dalbo"),
      )
      .map(([path, text]) => [`records/${path}`, text]),
  );
};

type Slice = ReturnType<typeof CHECKPOINT_SENTENCES.holds.captured>["slice"];

/** The files of the last commit under the root that name `slice`: its logs, and its pages. */
export const naming = async (world: Scenario, slice: Slice) => {
  const { files } = await lastCommit(world);
  const named = [...files]
    .filter(([path, text]) => path.startsWith("records/") && `${path}\n${text}`.includes(slice))
    .map(([path]) => path);
  return {
    logs: named.filter((path) => path.startsWith("records/store/")),
    pages: named.filter((path) => !path.startsWith("records/store/")),
  };
};

const HOLD = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "helpers",
  "git",
  "partway",
  "holdJournal.ts",
);
const READY_MS = 30_000;

type Typed = ReturnType<typeof CHECKPOINT_SENTENCES.heldPartway.captured>["command"];

/** `command` run once a real `slice add` has written its journal and holds the lock; both ended. */
export const runWhileHeld = async (world: Scenario, command: Typed): Promise<void> => {
  const journal = journalOf(world.folder);
  expect(existsSync(logsOf(world.folder)), "the store has its logs").toBe(true);
  const writer = { ended: false };
  const writing = world
    .run(`NODE_OPTIONS=--import=${HOLD} pnpm dalbo slice add --name held --author ${MAINTAINER}`)
    .finally(() => {
      writer.ended = true;
    });
  const until = Date.now() + READY_MS;
  while (!existsSync(journal)) {
    if (writer.ended || Date.now() > until) {
      const ended = await writing;
      throw new Error(`the write was never seen partway\n${saidBy(ended)}`);
    }
    await sleep(5);
  }
  await world.runAsAsked(command);
  const wrote = await writing;
  expect(wrote.code, saidBy(wrote, world.ran)).toBe(0);
};
