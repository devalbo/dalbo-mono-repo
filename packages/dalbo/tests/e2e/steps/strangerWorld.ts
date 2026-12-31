import { join } from "node:path";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { QuickPickleWorld } from "quickpickle";
import { addedTo, type Computer, newComputer, type SaysMore } from "#tests/e2e/running/computer.ts";
import {
  type Commit,
  FROM_VARIABLE,
  type InstalledFrom,
  installedFromSchema,
  type Origin,
  originOf,
} from "#tests/e2e/running/from.ts";
import {
  blocksIn,
  type Copied,
  copiedSchema,
  type Heading,
  pageText,
} from "#tests/e2e/running/page.ts";

/** What a scenario of somebody installing dalbo has come to (slice-078): their computers, their project on each, and what was last said. */

/** Whoever a scenario's told by, or Bob. */
export type Person = "I" | "Bob";
/** One person at their computer, in their project. */
export interface Desk {
  readonly computer: Computer;
  readonly project: FilePath;
  /** Typed in the project, or in a folder beside it. One that fails fails the step, with all it said. */
  readonly types: (lines: Copied, where?: FilePath) => Promise<void>;
  /** Added to the end of their pnpm-workspace.yaml. */
  readonly adds: (lines: Copied) => void;
  /** Every block the page has under a heading, each done in turn. */
  readonly follows: (under: Heading) => Promise<void>;
}
export interface Story {
  /** My own computer, with dalbo to be had from it, or from GitHub. */
  readonly begins: () => Promise<void>;
  readonly sitsDown: (person: Person) => Desk;
  readonly deskOf: (person: Person) => Desk;
  /** All that was said since it was last forgotten. */
  readonly said: () => FileText;
  readonly forgets: () => void;
  readonly mainGoesOn: () => Promise<void>;
  /** My project's dalbo, as GitHub would send it. */
  readonly isSent: () => Promise<void>;
  /** The newest commit of main, and the one that was as I installed dalbo. */
  readonly newest: () => Commit;
  readonly installed: () => Commit;
}

/** One thing that a step gives and a later one reads. */
interface Once<T> {
  readonly set: (it: T) => void;
  readonly get: () => T;
}
const once = <T>(missing: Copied): Once<T> => {
  const had = new Map<"it", { readonly it: T }>();
  return {
    set: (it) => {
      had.set("it", { it });
    },
    get: () => {
      const has = had.get("it");
      if (has === undefined) throw new Error(missing);
      return has.it;
    },
  };
};

/** Where dalbo comes from is `e2e.ts`' to find out; without it nothing says which commit there should be. */
const installedFrom = (): InstalledFrom => {
  const { [FROM_VARIABLE]: from } = process.env;
  if (from === undefined) throw new Error("run these by `pnpm e2e`: it says where dalbo is from");
  return installedFromSchema.parse(JSON.parse(from));
};

/** What the shell remembers till it's closed. */
const EXPORTS = /^export .+$/gmu;
const WELL = 0;

/** A desk with nothing on it but the computer; `says` hears all that's said there. */
const newDesk = (
  computer: Computer,
  origin: () => Origin,
  says: (said: FileText) => void,
): Desk => {
  const project = filePathSchema.parse(join(computer.folder, "theirs"));
  const exported = new Set<Copied>();
  const types: Desk["types"] = async (lines, where) => {
    const typed = origin().addressed(lines);
    const whole = copiedSchema.parse([...exported, typed].join("\n"));
    const { code, said } = await computer.types(whole, where ?? project);
    if (Number(code) !== WELL) throw new Error(`it ended ${code}:\n${typed}\n\n${said}`);
    for (const [line] of typed.matchAll(EXPORTS)) exported.add(copiedSchema.parse(line));
    says(said);
  };
  const adds: Desk["adds"] = (lines) => {
    const file = filePathSchema.parse(join(project, "pnpm-workspace.yaml"));
    addedTo(file, origin().addressed(lines));
  };
  const follows: Desk["follows"] = async (under) => {
    const blocks = blocksIn(pageText()).filter((block) => block.under === under);
    if (blocks.length === 0) throw new Error(`the page has nothing to copy under "${under}"`);
    for (const { language, lines } of blocks) {
      if (language === "yaml") adds(lines);
      else await types(lines);
    }
  };
  return { computer, project, types, adds, follows };
};

/** pnpm's store is this computer's, but from GitHub, where a stranger has none. */
const storeOf = (from: InstalledFrom) => (from.is === "here" ? from.store : null);

export const newStory = (saysMore: SaysMore): Story => {
  const from = installedFrom();
  const origin = once<Origin>(copiedSchema.parse("there's no computer yet"));
  const installed = once<Commit>(copiedSchema.parse("main has had no other commit"));
  const desks = new Map<Person, Desk>();
  const heard = new Set<{ readonly said: FileText }>();
  const newest = () => origin.get().newest();
  const sitsDown: Story["sitsDown"] = (person) => {
    const desk = newDesk(newComputer(storeOf(from), saysMore), origin.get, (said) => {
      heard.add({ said });
    });
    desks.set(person, desk);
    return desk;
  };
  return {
    begins: async () => {
      const { computer } = sitsDown("I");
      const found = await originOf(from, computer);
      origin.set(found);
    },
    sitsDown,
    deskOf: (person) => {
      const desk = desks.get(person);
      if (desk === undefined) throw new Error(`${person} has no computer yet`);
      return desk;
    },
    said: () => fileTextSchema.parse([...heard].map(({ said }) => said).join("")),
    forgets: () => {
      heard.clear();
    },
    mainGoesOn: () => {
      installed.set(newest());
      return origin.get().goesOn();
    },
    isSent: () => {
      const desk = desks.get("I");
      if (desk === undefined) throw new Error("I have no computer yet");
      return origin.get().isSentTo(desk.project);
    },
    newest,
    installed: installed.get,
  };
};

/** As much of the world as a step is given. */
export interface Told {
  readonly story: Story;
}
export class Stranger extends QuickPickleWorld {
  readonly story: Story = newStory(() => {
    void this.context.annotate("it has said more");
  });
}
