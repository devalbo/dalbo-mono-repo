import { once } from "node:events";
import { join } from "node:path";
import { shownWordsSchema } from "dalbo-brands";
import { type Agent, type FilePath, filePathSchema, TEN_SECONDS } from "dalbo-facts";
import { forked, type RealStore } from "dalbo-facts/shared-test";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import { doingOver } from "./doing.ts";
import { type Many, manyOf, type Said, saidFrom, type Told, toldInWords } from "./told.ts";

/** Another dalbo: a process of its own on a store that's on disk, and in this one on a store in memory (slice-062d). */

/** What a scenario begins, and how it's waited for. */
export interface Begun {
  /** So many of its writes are done, or it has ended. */
  readonly wrote: (many: Many) => Promise<void>;
  /** It has the store, as a write has it. */
  readonly holding: () => Promise<void>;
  readonly soFar: () => Many;
  readonly isOver: () => boolean;
  /** Ended as it was told to, or thrown where it was refused. */
  readonly ended: () => Promise<void>;
}
export interface Another extends AsyncDisposable {
  /** Told, and begun, by its own word. */
  readonly begins: (told: Told) => Promise<Begun>;
  readonly does: (told: Told) => Promise<void>;
  /** Ended at once by the system, whatever it was doing: only one that's a process can be. */
  readonly killed: () => Promise<void>;
  /** Told, and killed the moment `isTime`; whether it had said by then that it was over, or that what it was making was made. */
  readonly killedOnce: (told: Told, isTime: () => boolean) => Promise<Over>;
}
export type Over = "said over" | "cut short";

/** What it has said so far, in order, and a wait for more of it. */
interface Listening {
  readonly said: () => readonly Said[];
  readonly hears: (one: Said) => void;
  /** It's gone, and will say no more: whoever waits is told why. */
  readonly ends: (why: Error) => void;
  readonly until: (isSo: () => boolean) => Promise<void>;
}
const listening = (): Listening => {
  const said = new Set<Said>();
  const over = new Set<Error>();
  const waiting = new Set<() => void>();
  const wake = () => {
    const all = [...waiting];
    waiting.clear();
    for (const each of all) each();
  };
  return {
    said: () => [...said],
    hears: (one) => {
      said.add(one);
      wake();
    },
    ends: (why) => {
      over.add(why);
      wake();
    },
    until: async (isSo) => {
      while (!isSo()) {
        const [why] = over;
        if (why !== undefined) throw why;
        await new Promise<void>((resolve) => {
          waiting.add(resolve);
        });
      }
    },
  };
};

/** Another dalbo by how it's told things, and what's heard of it. */
const heardAs = (
  { said, until }: Pick<Listening, "said" | "until">,
  tell: (told: Told) => void,
): Pick<Another, "begins" | "does"> => {
  const begins: Another["begins"] = async (told) => {
    const from = said().length;
    const since = () => said().slice(from);
    const wrote = () => manyOf(since().filter(({ is }) => is === "wrote"));
    const isOver = () =>
      since().some(({ is, does }) => (is === "ended" || is === "refused") && does === told.does);
    tell(told);
    await until(() => since().some(({ is, does }) => is === "begun" && does === told.does));
    return {
      soFar: wrote,
      isOver,
      holding: async () => {
        await until(() => isOver() || since().some(({ is }) => is === "holding"));
        if (isOver()) throw new Error("the other dalbo never had the store");
      },
      wrote: (many) => until(() => wrote() >= many || isOver()),
      ended: async () => {
        await until(isOver);
        const refused = since().find((one) => one.is === "refused");
        if (refused !== undefined) throw new Error(`the other dalbo was refused: ${refused.why}`);
      },
    };
  };
  return {
    begins,
    does: async (told) => {
      const { ended } = await begins(told);
      await ended();
    },
  };
};

const notHere = () => Promise.reject(new Error("one in this process can't be killed by itself"));

/** In this process, over a store opened for it. */
export const anotherHere = (store: Opened): Another => {
  const heard = listening();
  const does = doingOver(
    () => Promise.resolve(store),
    (said) => {
      heard.hears(said);
      return Promise.resolve();
    },
  );
  return {
    ...heardAs(heard, (told) => {
      void does(told);
    }),
    killed: notHere,
    killedOnce: notHere,
    [Symbol.asyncDispose]: () => store[Symbol.asyncDispose](),
  };
};

/** One that has opened the store as it says it's ready, and two that open it once they're told to do something: one makes it first, and one writes its old rows again. */
const MAINS = {
  opened: filePathSchema.parse(join(import.meta.dirname, "anotherMain.ts")),
  rewriting: filePathSchema.parse(join(import.meta.dirname, "rewriterMain.ts")),
  making: filePathSchema.parse(join(import.meta.dirname, "makerMain.ts")),
};

/** What a process is started with: its program, its store, and whose it is. */
type Starts = readonly [keyof typeof MAINS, FilePath, RealStore, Agent];
/** One started, and what it says over its channel, with its last words where it ended by itself. */
const started = (...[has, top, kind, author]: Starts) => {
  const child = forked(MAINS[has], top, kind)(author, TEN_SECONDS);
  const heard = listening();
  const words = new Set<Buffer>();
  child.stderr?.on("data", (chunk: Buffer) => {
    words.add(chunk);
  });
  child.on("message", (raw) => {
    heard.hears(saidFrom(shownWordsSchema.parse(raw)));
  });
  child.once("exit", () => {
    if (heard.said().length === 0 || child.exitCode !== 0)
      heard.ends(
        new Error(`the other dalbo ended by itself: ${Buffer.concat([...words]).toString()}`),
      );
  });
  return { child, heard };
};

/** A process of its own, on the store in `top`, ready. */
export const anotherRunning = async (...starts: Starts): Promise<Another> => {
  const { child, heard } = started(...starts);
  // Both: what it had said may still be on its way as it exits.
  const gone = Promise.all([once(child, "exit"), once(child, "disconnect")]);
  await heard.until(() => heard.said().some(({ is }) => is === "ready"));
  const killed = async () => {
    child.kill("SIGKILL");
    await gone;
  };
  return {
    ...heardAs(heard, (told) => {
      child.send(toldInWords(told));
    }),
    killed,
    killedOnce: async (told, isTime) => {
      child.send(toldInWords(told));
      const until = performance.now() + TEN_SECONDS.ms();
      // Looked at without a pause: a write is over in a few ms, and a turn given up here would miss it.
      while (!isTime() && performance.now() < until);
      await killed();
      return heard.said().some(({ is }) => is === "made" || is === "ended" || is === "refused")
        ? "said over"
        : "cut short";
    },
    [Symbol.asyncDispose]: async () => {
      if (child.connected) child.disconnect();
      await gone;
    },
  };
};
