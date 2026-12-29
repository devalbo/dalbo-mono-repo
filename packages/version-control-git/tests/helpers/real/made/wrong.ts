import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { chmod, rm } from "node:fs/promises";
import type { Commit } from "dalbo-facts";
import { ownFile, type Repo } from "#tests/helpers/real/repo.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** A repo that somebody else is writing to, or that something has gone wrong with (slice-066). */

const HELD = "held by somebody else";
/** git's hold for whoever writes to the folder's list. */
const holdOf = (repo: Repo) => ownFile(repo, "index.lock");
export const takesHold = async (repo: Repo): Promise<void> => {
  const at = await holdOf(repo);
  writeFileSync(at, HELD, { flag: "wx" });
};
export const isHeldStill = async (repo: Repo): Promise<ReturnType<typeof existsSync>> => {
  const at = await holdOf(repo);
  return existsSync(at) && readFileSync(at, "utf8") === HELD;
};

/** Its own list of what it keeps, overwritten. */
export const spoilsList = async (repo: Repo, text: StepWord): Promise<void> => {
  const at = await ownFile(repo, "index");
  writeFileSync(at, text);
};

const FOLDER_LETTERS = 2;
/** A commit taken out of its own files, though what names it still does. */
export const losesCommit = async (repo: Repo, commit: Commit): Promise<void> => {
  const [folder, name] = [commit.slice(0, FOLDER_LETTERS), commit.slice(FOLDER_LETTERS)];
  const at = await ownFile(repo, `objects/${folder}/${name}`);
  await rm(at);
};

const MAY_RUN = 0o755;
/** It refuses every new commit, saying so. */
export const refusesCommits = async (repo: Repo, says: StepWord): Promise<void> => {
  const at = await ownFile(repo, "hooks/pre-commit");
  writeFileSync(at, `#!/bin/sh\necho "${says}" >&2\nexit 1\n`);
  await chmod(at, MAY_RUN);
};
