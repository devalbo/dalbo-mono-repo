import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { endsWithSuite } from "dalbo-vitest-preset";
import { onTestFinished } from "vitest";
import { type FolderPath, folderPathSchema } from "#src/node/places.ts";
import type { LivingId } from "#src/sharedRecord.contract.ts";

/** Real processes beside a test's own (slice-031h2): each is killed as its test ends, and with its suite. */

/** A program that does nothing, till it's killed. */
const IDLES = "setInterval(() => {}, 1000)";

const started = (
  args: readonly (FolderPath | LivingId | "--expose-gc" | "stays" | "ends" | "-e" | typeof IDLES)[],
) => {
  const child = endsWithSuite(
    spawn(process.execPath, args, { stdio: ["ignore", "pipe", "inherit"] }),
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

/** One that has nothing to do with any of this, and does nothing. */
export const idling = (): Another["child"] => started(["-e", IDLES]);
