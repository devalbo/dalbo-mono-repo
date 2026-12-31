import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { delimiter, dirname, join } from "node:path";
import {
  durationMsSchema,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import { programWordSchema } from "dalbo-version-control";
import { startsPrograms, type Variables } from "dalbo-version-control-git/node";
import { tempFolder } from "dalbo-vitest-preset";
import type { Copied } from "./page.ts";

/**
 * A computer somebody installs dalbo on (slice-078): a home with nothing in it but who git says they are, and Node, pnpm and git to run.
 * **Nothing of whoever runs the test is passed on:** no variable of dalbo's, which could name another store or hide an author that the page forgot
 * to ask for, and no key, sign-in or setting of git's.
 */

/** How what was typed ended, and all that it said, in the order it was said. */
export interface Ended {
  readonly code: Awaited<ReturnType<ReturnType<typeof startsPrograms>>>["code"];
  readonly said: FileText;
}
/** Called each time that what's been typed has said more, looked for as often as this. */
export type SaysMore = () => void;
const LOOKS_EVERY_MS = durationMsSchema.parse(5000);

/** `reads` run, `saysMore` told whenever `file` has grown: an install that's getting on is told from one that hangs, by the suite's own two minutes. */
const listenedTo = async <T>(
  file: FilePath,
  saysMore: SaysMore,
  reads: () => Promise<T>,
): Promise<T> => {
  const sizes = [0];
  const looks = setInterval(() => {
    const { size } = statSync(file);
    if (size > Math.max(...sizes)) saysMore();
    sizes.push(size);
  }, LOOKS_EVERY_MS);
  try {
    return await reads();
  } finally {
    clearInterval(looks);
  }
};
export interface Computer {
  readonly folder: FilePath;
  /** Lines typed in a folder, one shell for them all. They stop at the first that fails. */
  readonly types: (lines: Copied, where: FilePath) => Promise<Ended>;
  /** Whether a key or a password has been asked for. */
  readonly wasAsked: () => ReturnType<typeof existsSync>;
}

const PERSON = `[user]
	name = Somebody Else
	email = somebody@example.invalid
[init]
	defaultBranch = main
`;
/** Stands in for `ssh`, and for what git asks a password by: it writes down that it was called, and fails. */
const refuses = (asked: FilePath) => `#!/bin/sh\necho "$0 $*" >> "${asked}"\nexit 1\n`;

/** pnpm's own store of packages, where it isn't to be an empty one: the one this computer has, so that nothing is downloaded again. */
export type PnpmStore = FilePath | null;

/** Where this computer's own `pnpm` is, by its `PATH`: moon starts tests with a Node that has none beside it. */
const pnpmFolder = (): FilePath => {
  const { PATH = "" } = process.env;
  const found = PATH.split(delimiter).find((one) => existsSync(join(one, "pnpm")));
  if (found === undefined) throw new Error("there's no pnpm on this computer's PATH");
  return filePathSchema.parse(found);
};

const variablesOf = (folder: FilePath, store: PnpmStore): Variables => {
  const bin = join(folder, "bin");
  const path = [bin, dirname(process.execPath), pnpmFolder(), "/usr/bin", "/bin", "/usr/sbin"];
  return {
    HOME: join(folder, "home"),
    PATH: path.join(delimiter),
    LANG: "en_US.UTF-8",
    TERM: "dumb",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_TERMINAL_PROMPT: "0",
    GIT_ASKPASS: join(bin, "asks"),
    ...(store === null ? {} : { pnpm_config_store_dir: store }),
  };
};

export const newComputer = (store: PnpmStore, saysMore: SaysMore): Computer => {
  const folder = filePathSchema.parse(realpathSync(tempFolder("dalbo-e2e-")));
  const asked = filePathSchema.parse(join(folder, "asked"));
  const said = filePathSchema.parse(join(folder, "said.txt"));
  mkdirSync(join(folder, "home"));
  mkdirSync(join(folder, "bin"));
  writeFileSync(join(folder, "home", ".gitconfig"), PERSON);
  for (const name of ["ssh", "asks"])
    writeFileSync(join(folder, "bin", name), refuses(asked), { mode: 0o755 });
  const starts = startsPrograms(variablesOf(folder, store));
  return {
    folder,
    types: async (lines, where) => {
      writeFileSync(said, "");
      const shell = ["/bin/sh", "-e", "-c", `exec > "${said}" 2>&1\n${lines}`];
      const { code } = await listenedTo(said, saysMore, () =>
        starts(
          shell.map((word) => programWordSchema.parse(word)),
          where,
          null,
        ),
      );
      return { code, said: fileTextSchema.parse(readFileSync(said, "utf8")) };
    },
    wasAsked: () => existsSync(asked),
  };
};

/** Lines added at the end of a file of theirs, which is made where there's none. */
export const addedTo = (file: FilePath, lines: Copied): void => {
  appendFileSync(file, `${lines}\n`);
};
