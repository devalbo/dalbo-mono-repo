import { existsSync } from "node:fs";
import { chmod, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { commandSchema, type FeatureCommand } from "#tests/helpers/featureWords.ts";
import { logsOf, passed } from "#tests/helpers/jsonStoreHeld.ts";
import { type RealRun, storeOf } from "#tests/helpers/realDalbo.ts";
import type { Stop } from "./repoState.ts";
import type { StartRepo } from "./startRepo.ts";

/** A start, both ways (slice-044): as a person does it today, line by line, and by `--in`. */

/** The options, their folders put in: the main checkout, and the folder the start is to be in. */
const filled = ({ main, folder }: StartRepo, words: FeatureCommand, at: FilePath | undefined) =>
  words
    .replaceAll("{{main}}", main)
    .replaceAll("{{the new folder}}", at ?? folder)
    .replaceAll("{{outside}}", join(folder, ".."));

const asked = (
  repo: StartRepo,
  words: FeatureCommand,
  more: FeatureCommand | null,
  at?: FilePath,
) =>
  commandSchema.parse(
    `pnpm dalbo slice start ${filled(repo, words, at)}${more === null ? "" : ` ${filled(repo, more, at)}`} --author devalbo`,
  );

/** Git's lines, as `slice start` printed them for the maintainer. */
export const linesOf = ({ stdout }: RealRun): readonly FeatureCommand[] =>
  [...stdout.matchAll(/^ {2}(?<line>git .+)$/gmu)].map((match) =>
    commandSchema.parse(match.groups?.["line"]),
  );

const slice = (words: FeatureCommand) => words.split(" ")[0] ?? words;

/** What a person leaves out, for the comparison to be seen to find it. */
export type LeftOut = "commit" | "building" | null;

interface HowByHand {
  readonly at?: FilePath;
  readonly leaving?: LeftOut;
}

/** Today's nine lines: the folder, `slice start` in it, each line it printed, then `slice set`. A refused start stops there. */
export const byHand = async (
  repo: StartRepo,
  words: FeatureCommand,
  { at = repo.folder, leaving = null }: HowByHand,
): Promise<RealRun> => {
  await repo.typed(repo.main, commandSchema.parse(`git worktree add --detach '${at}' main`));
  const run = await repo.dalbo(at, asked(repo, words, null, at));
  if (run.code !== 0) return run;
  for (const line of linesOf(run))
    if (leaving !== "commit" || !line.startsWith("git commit")) await repo.typed(at, line);
  const state = leaving === "building" ? "planned" : "building";
  const ran = await repo.dalbo(
    at,
    commandSchema.parse(`pnpm dalbo slice set ${slice(words)} --state ${state} --author devalbo`),
  );
  passed(ran);
  return run;
};

const IN = commandSchema.parse("--in {{the new folder}}");
export const byIn = (repo: StartRepo, words: FeatureCommand, at: FilePath): Promise<RealRun> =>
  repo.dalbo(repo.main, asked(repo, words, IN, at));

/** What's told apart as a stop: a git step or the install, by the stand-ins; the plan's file and the start's row, by what's read-only. */
export type StoppedAt = Stop | "plan" | "row";

/** The paths a write after a step needs: the plans folder made with the start's folder; every file and folder of the store. */
const neededBy = async (
  { main, folder }: StartRepo,
  at: StoppedAt,
): Promise<readonly FilePath[]> => {
  if (at === "plan") return [filePathSchema.parse(join(folder, "docs", "dalbo", "plans"))];
  const tops = [storeOf(main), logsOf(main)].filter((top) => existsSync(top));
  const under = await Promise.all(
    tops.map(async (top) => {
      const names = await readdir(top, { recursive: true });
      return names.map((name) => filePathSchema.parse(join(top, name)));
    }),
  );
  return [...tops, ...under.flat()];
};

/** A start by `--in` that has to stop at `at`, and what stopped it then put right. */
export const stoppedAt = async (
  repo: StartRepo,
  at: StoppedAt,
  words: FeatureCommand,
): Promise<RealRun> => {
  const run = await (at === "plan" || at === "row"
    ? heldReadOnly(repo, at, words)
    : failedOnce(repo, at, words));
  if (run.code === 0) throw new Error(`the start wasn't stopped at ${at}: ${run.stdout}`);
  return run;
};

const failedOnce = async (repo: StartRepo, stop: Stop, words: FeatureCommand): Promise<RealRun> => {
  repo.change((state) => ({ ...state, stop }));
  const run = await byIn(repo, words, repo.folder);
  if (repo.state().stop !== null)
    throw new Error(`the start never came to ${stop}: ${run.stdout}${run.stderr}`);
  return run;
};

const heldReadOnly = async (
  repo: StartRepo,
  at: "plan" | "row",
  words: FeatureCommand,
): Promise<RealRun> => {
  const paths = await neededBy(repo, at);
  const list = join(repo.kept, `read-only-after-${at === "plan" ? "folder" : "unmark"}`);
  await writeFile(list, paths.join("\n"));
  const run = await byIn(repo, words, repo.folder);
  await writeFile(list, "");
  for (const path of paths) await chmod(path, 0o755).catch(() => null);
  return run;
};
