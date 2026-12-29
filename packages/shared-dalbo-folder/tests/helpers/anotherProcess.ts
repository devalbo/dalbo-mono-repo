import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { endsWithSuite } from "dalbo-vitest-preset";
import { onTestFinished } from "vitest";
import { type FolderPath, folderPathSchema } from "#src/node/places.ts";
import type { LivingId } from "#src/sharedRecord.contract.ts";

/** Real processes beside a test's own (slice-031h2): each is killed as its test ends, and with its suite. */

/** A program that does nothing, till it's killed. */
const IDLES = "setInterval(() => {}, 1000)";

/** What a program does once it has the record. */
type Then = "stays" | "ends" | "waits-to-start" | "has-a-moment";

const started = (
  args: readonly (FolderPath | LivingId | "--expose-gc" | Then | "-e" | typeof IDLES)[],
  home?: FolderPath,
) => {
  const env = home === undefined ? process.env : { ...process.env, HOME: home };
  const child = endsWithSuite(
    spawn(process.execPath, args, { stdio: ["ignore", "pipe", "inherit"], env }),
  );
  onTestFinished(() => void child.kill("SIGKILL"));
  return child;
};
const programAt = (name: "asksForWorkers.ts" | "holdsItsFile.ts") =>
  folderPathSchema.parse(join(import.meta.dirname, "programs", name));

export interface Another {
  readonly child: ReturnType<typeof started>;
  /** Once it has gone, whenever that is. */
  readonly closed: Promise<void>;
}
/** One of the programs, once it has said it's ready. */
const ready = async (args: Parameters<typeof started>[0]): Promise<Another> => {
  const child = started(args);
  const closed = once(child, "close").then(() => {});
  await once(child.stdout, "data");
  return { child, closed };
};

/** One whose suite has its workers under `home`. */
export const askingUnder = (home: FolderPath, then: "stays" | "ends"): Promise<Another> =>
  ready([programAt("asksForWorkers.ts"), home, then]);

/** One that holds the file of `id`. */
export const holdingUnder = (home: FolderPath, id: LivingId): Promise<Another> =>
  ready(["--expose-gc", programAt("holdsItsFile.ts"), home, id]);

/** One that has the record open and nothing else, till `SIGUSR2` tells it to start its suite. */
export const openUnder = (home: FolderPath): Promise<Another> =>
  ready([programAt("asksForWorkers.ts"), home, "waits-to-start"]);

/** What a program that ends by itself said, and how it ended. */
export interface Ended {
  readonly said: ShownWords;
  readonly exit: Another["child"]["exitCode"];
}
const untilEnded = async (
  args: Parameters<typeof started>[0],
  home?: FolderPath,
): Promise<Ended> => {
  const child = started(args, home);
  const said: ShownWords[] = [];
  child.stdout.setEncoding("utf8").on("data", (words: ShownWords) => {
    said.push(words);
  });
  await once(child, "close");
  return { said: shownWords(said.join("")), exit: child.exitCode };
};
/** A suite that has its workers for a moment, and says which and from when till when. */
export const momentUnder = (home: FolderPath): Promise<Ended> =>
  untilEnded([programAt("asksForWorkers.ts"), home, "has-a-moment"]);

const COMMAND = folderPathSchema.parse(join(import.meta.dirname, "../../bin/workersReset.ts"));
/** `pnpm workers:reset`, the real one, with `home` as its home and never this person's (slice-031h6). */
export const resettingUnder = (home: FolderPath): Another["child"] => started([COMMAND], home);
export const resetUnderHome = (home: FolderPath): Promise<Ended> => untilEnded([COMMAND], home);

/** One that has nothing to do with any of this, and does nothing. */
export const idling = (): Another["child"] => started(["-e", IDLES]);
