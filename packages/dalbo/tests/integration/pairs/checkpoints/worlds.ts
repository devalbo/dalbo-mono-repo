import { delimiter } from "node:path";
import { expect, onTestFinished, vi } from "vitest";
import type { z } from "zod";
import { tempFolder } from "dalbo-vitest-preset";
import { nodeProcesses } from "#src/adapters/node.ts";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { gitAsked } from "#src/adapters/git/git.ts";
import { memoryCheckpoints } from "#tests/helpers/git/memoryCheckpoints.ts";
import { standInRepo } from "#tests/helpers/git/standIn/standInRepo.ts";
import {
  type ChangedFile,
  changedFileSchema,
  checkpointPathSchema,
  checkpointSubjectSchema,
  type MayStage,
  type StagedTree,
  type SystemWords,
  systemWordsSchema,
} from "dalbo-version-control";

/** Git's adapter over the stand-in, and the fake in memory, for G-SAME (`checkpoints.test.ts`): each made afresh, with what a case writes, stages and reads. */

type GitByHand = ReturnType<typeof memoryCheckpoints>["git"];
type Checkpoints = ReturnType<typeof memoryCheckpoints>["checkpoints"];
interface World {
  readonly top: FilePath;
  readonly git: GitByHand;
  readonly checkpoints: Checkpoints;
}

const overTheStandIn = async (): Promise<World> => {
  const { top, path, git } = await standInRepo(filePathSchema.parse(tempFolder("dalbo-test-")));
  onTestFinished(() => {
    vi.unstubAllEnvs();
  });
  vi.stubEnv("PATH", `${path}${delimiter}${process.env["PATH"] ?? ""}`);
  return { top, git, checkpoints: gitAsked(nodeProcesses).checkpoints };
};
const inMemory = (): Promise<World> =>
  Promise.resolve().then(() => ({
    top: filePathSchema.parse("/records"),
    ...memoryCheckpoints(() => new Map()),
  }));

type Raw = z.input<typeof changedFileSchema>;
const name = (raw: Raw): ChangedFile => changedFileSchema.parse(raw);
const names = (...raw: readonly Raw[]): readonly ChangedFile[] => raw.map((each) => name(each));
type Paths = Parameters<Checkpoints["stage"]>[1];
const paths = (...raw: readonly Raw[]): Paths =>
  raw.map((each) => checkpointPathSchema.parse(each));
const text = (raw: z.input<typeof fileTextSchema>): FileText => fileTextSchema.parse(raw);
const subject = (): Parameters<Checkpoints["commit"]>[1] =>
  checkpointSubjectSchema.parse("slice-001 records: one");
const BEFORE = checkpointSubjectSchema.parse("before");
const anyFile: MayStage = () => true;
const notTheJournal: MayStage = (file) => file !== "store/journal.jsonl";

const written = async (git: GitByHand, ...files: readonly Raw[]): Promise<void> => {
  for (const file of files) await git.file(name(file), text(`${file}, as first written\n`));
};

type Checkpointed<K extends keyof Checkpoints> = Awaited<ReturnType<Checkpoints[K]>>;
/** What was staged, by its tree; anything else fails, saying what came back. */
const treeOf = (staging: Checkpointed<"stage">): StagedTree => {
  if (staging.is !== "staged") throw new Error(`not staged: ${JSON.stringify(staging)}`);
  return staging.tree;
};
const treeOfWhat = async (
  { checkpoints, top }: World,
  asked: Paths,
  may: MayStage,
): Promise<StagedTree> => {
  const staging = await checkpoints.stage(top, asked, may);
  return treeOf(staging);
};
const stagedTree = (world: World, asked: Paths): Promise<StagedTree> =>
  treeOfWhat(world, asked, anyFile);
type Made = Checkpointed<"commit">;
type CommitMade = Extract<Made, Readonly<Record<"is", "committed">>>["commit"];
const commitOf = (made: Made): CommitMade | null => (made.is === "committed" ? made.commit : null);
const refusalOf = (made: Made): SystemWords | null =>
  made.is === "refused" ? systemWordsSchema.parse(made.words.trim()) : null;

/** `files` written and committed, so what comes after is a change to them. */
const committed = async (world: World, ...files: readonly Raw[]): Promise<void> => {
  await written(world.git, ...files);
  const tree = await stagedTree(world, paths(...files));
  await expect(world.checkpoints.commit(world.top, BEFORE, tree)).resolves.toMatchObject({
    is: "committed",
  });
};

const lastFiles = async (git: GitByHand): Promise<readonly ChangedFile[]> => {
  const commits = await git.commits();
  return [...(commits.at(-1)?.files.keys() ?? [])];
};

type Over = "git's adapter, over the stand-in" | "the fake in memory";
const WORLDS: readonly [over: Over, make: () => Promise<World>][] = [
  ["git's adapter, over the stand-in", overTheStandIn],
  ["the fake in memory", inMemory],
];

export {
  anyFile,
  commitOf,
  committed,
  lastFiles,
  name,
  names,
  notTheJournal,
  paths,
  refusalOf,
  stagedTree,
  subject,
  text,
  treeOf,
  treeOfWhat,
  WORLDS,
  written,
};
