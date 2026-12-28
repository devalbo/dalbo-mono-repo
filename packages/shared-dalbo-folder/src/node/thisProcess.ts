import { randomUUID } from "node:crypto";
import type { ShownWords } from "dalbo-brands";
import { waitingLine } from "#src/say/waiting.ts";
import type { SharedFolderNeeds, Wait } from "#src/sharedDalboFolder.contract.ts";
import {
  checkRunIdSchema,
  checkRunSchema,
  momentSchema,
  suiteIdSchema,
} from "#src/sharedRecord.contract.ts";

/** What's this process's own (slice-031h2, Design 6): who runs it, its clock, its pauses, its end, and what it says. */

/** Which folder is checked, and at which commit: a suite by itself asks git nothing, and says null. */
export type Checked = Omit<ReturnType<SharedFolderNeeds["from"]>, "who">;

const A_SECOND_MS: Wait = 1000;
/** One cell to wait on, so a pause holds this process without a busy loop. */
const PAUSED = new Int32Array(new SharedArrayBuffer(4));

const pause: SharedFolderNeeds["pause"] = (wait) => {
  Atomics.wait(PAUSED, 0, 0, wait);
};
const now = () => momentSchema.parse(new Date().toISOString());
const line = (words: ShownWords) => {
  process.stderr.write(`dalbo workers: ${words}\n`);
};

/** Each line once: the settings are read again at each look. */
export const once = (say: SharedFolderNeeds["say"]["line"]): typeof say => {
  const said = new Set<ShownWords>();
  return (words) => {
    if (said.has(words)) return;
    said.add(words);
    say(words);
  };
};

export const thisProcess = (
  checked: Checked,
): Pick<
  SharedFolderNeeds,
  "newId" | "from" | "pid" | "now" | "pause" | "eachSecond" | "asItEnds" | "say"
> => {
  const pid = checkRunSchema.shape.pid.parse(process.pid);
  return {
    newId: {
      run: () => checkRunIdSchema.parse(randomUUID()),
      suite: () => suiteIdSchema.parse(randomUUID()),
    },
    from: () => ({
      who: checkRunSchema.shape.who.safeParse(process.env.DALBO_CLANKER).data ?? null,
      ...checked,
    }),
    pid: () => pid,
    now,
    pause,
    eachSecond: (tick) => {
      setInterval(tick, A_SECOND_MS).unref();
    },
    asItEnds: (work) => {
      process.once("exit", work);
    },
    say: { line, waiting: waitingLine },
  };
};
