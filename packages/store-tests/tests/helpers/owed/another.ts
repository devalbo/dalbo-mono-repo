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
  readonly soFar: () => Many;
  readonly isOver: () => boolean;
  /** Ended as it was told to, or thrown where it was refused. */
  readonly ended: () => Promise<void>;
}
export interface Another extends AsyncDisposable {
  /** Told, and begun, by its own word. */
  readonly begins: (told: Told) => Promise<Begun>;
  readonly does: (told: Told) => Promise<void>;
}

/** What it has said so far, in order, and a wait for more of it. */
interface Listening {
  readonly said: () => readonly Said[];
  readonly hears: (one: Said) => void;
  /** It's gone, and will say no more: whoever waits is told why. */
  readonly ends: (why: Error) => void;
  readonly until: (isSo: () => boolean) => Promise<void>;
}
const listening = (): Listening => {
  const said: Said[] = [];
  const over: Error[] = [];
  const waiting = new Set<() => void>();
  const wake = () => {
    const all = [...waiting];
    waiting.clear();
    for (const each of all) each();
  };
  return {
    said: () => said,
    hears: (one) => {
      said.push(one);
      wake();
    },
    ends: (why) => {
      over.push(why);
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

/** In this process, over a store opened for it. */
export const anotherHere = (store: Opened): Another => {
  const heard = listening();
  const does = doingOver(store, (said) => {
    heard.hears(said);
    return Promise.resolve();
  });
  return {
    ...heardAs(heard, (told) => {
      void does(told);
    }),
    [Symbol.asyncDispose]: () => store[Symbol.asyncDispose](),
  };
};

const MAIN = filePathSchema.parse(join(import.meta.dirname, "anotherMain.ts"));

/** A process of its own, on the store in `top`, open and ready. */
export const anotherRunning = async (
  top: FilePath,
  kind: RealStore,
  author: Agent,
): Promise<Another> => {
  const child = forked(MAIN, top, kind)(author, TEN_SECONDS);
  const heard = listening();
  const words: Buffer[] = [];
  child.stderr?.on("data", (chunk: Buffer) => {
    words.push(chunk);
  });
  child.on("message", (raw) => {
    heard.hears(saidFrom(shownWordsSchema.parse(raw)));
  });
  const gone = once(child, "exit");
  child.once("exit", () => {
    if (heard.said().length === 0 || child.exitCode !== 0)
      heard.ends(new Error(`the other dalbo ended by itself: ${Buffer.concat(words).toString()}`));
  });
  await heard.until(() => heard.said().some(({ is }) => is === "ready"));
  return {
    ...heardAs(heard, (told) => {
      child.send(toldInWords(told));
    }),
    [Symbol.asyncDispose]: async () => {
      if (child.connected) child.disconnect();
      await gone;
    },
  };
};
