import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { folderPathSchema, type RepoPath, repoPathSchema } from "dalbo-limits";
import { answers } from "dalbo-version-control/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import type {
  CodemodAround,
  CodemodAsked,
  CodemodRefused,
  CodemodReport,
  codemodsFileSchema,
  Saving,
} from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";

/** A codemod run on a small workspace of a test's own (slice-064a). Git and the formatter are given, never run. */

/** TypeScript as a test writes it. */
const sourceSchema = defaultBranded("CodemodSource", z.string()).schema();
export type Source = z.input<typeof sourceSchema>;
type Read = Inferred<typeof sourceSchema>;
/** Files by their paths from the root. */
export type Files = Readonly<Record<z.input<typeof repoPathSchema>, Source>>;

/** The one file most cases have. */
export const ONE = "packages/a/tests/one.test.ts";

/** What of Vitest the cases use, as a package installed at the root. */
const VITEST = `
export interface Matchers<R> {
  toBe(expected: unknown): R; toEqual(expected: unknown): R; toStrictEqual(expected: unknown): R;
  toHaveLength(expected: number): R; readonly not: Matchers<R>;
}
export interface Expected extends Matchers<void> { readonly resolves: Matchers<Promise<void>>; readonly rejects: Matchers<Promise<void>> }
export interface Expect { (value: unknown, message?: string): Expected; poll(value: () => unknown): Matchers<Promise<void>> }
export const expect: Expect;
export const it: (name: string, body: () => unknown) => void;
`;
/** A package whose one function only works a value out. */
const TIDY = "export declare const tidy: (text: string) => string;\n";
const CONFIG = JSON.stringify({
  compilerOptions: { strict: true, module: "nodenext", target: "esnext", noEmit: true },
  include: ["**/*.ts"],
});

const packageOf = (name: Source): Source => JSON.stringify({ name, type: "module" });
const AROUND: Files = {
  "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "package.json": packageOf("root"),
  "packages/a/package.json": packageOf("a"),
  "packages/a/tsconfig.json": CONFIG,
  "packages/b/package.json": packageOf("b"),
  "packages/b/tsconfig.json": CONFIG,
  "node_modules/vitest/package.json": JSON.stringify({ name: "vitest", types: "index.d.ts" }),
  "node_modules/vitest/index.d.ts": VITEST,
  "node_modules/tidy/package.json": JSON.stringify({ name: "tidy", types: "index.d.ts" }),
  "node_modules/tidy/index.d.ts": TIDY,
};

type FileWritten = z.input<typeof codemodsFileSchema>;
type PureWritten = Readonly<FileWritten["pure"][number]>;
/** `codemods.json` as a case writes it. */
export interface Given {
  readonly names: readonly Readonly<FileWritten["names"][number]>[];
  readonly pure: readonly (Omit<PureWritten, "definedIn"> & {
    readonly definedIn: Readonly<PureWritten["definedIn"]>;
  })[];
}

export interface Asked {
  readonly files: Files;
  readonly asked: CodemodAsked;
  readonly saving?: Saving;
  /** `codemods.json`; left out, there's none. */
  readonly given?: Given;
  readonly notCommitted?: readonly RepoPath[];
}
export interface Ran {
  readonly answer: CodemodReport | CodemodRefused;
  /** Each file asked with, as it is after. */
  readonly after: ReadonlyMap<RepoPath, Read>;
  /** The files git was asked about, a list each time it was. */
  readonly askedOfGit: readonly (readonly RepoPath[])[];
  /** The files the formatter was given, a list each time it was, each with what was in it then. */
  readonly formatted: readonly Ran["after"][];
}
export interface Workspace {
  readonly root: CodemodAround["root"];
  readonly run: (asked: Omit<Asked, "files">) => Promise<Ran>;
  /** Each of its files, as it is now. */
  readonly asItIs: () => Promise<Ran["after"]>;
}

const writeAll = async (root: CodemodAround["root"], files: Files): Promise<void> => {
  for (const [path, text] of Object.entries(files)) {
    const at = join(root, path);
    await mkdir(dirname(at), { recursive: true });
    await writeFile(at, text);
  }
};

const readAt = async (
  root: CodemodAround["root"],
  path: RepoPath,
): Promise<readonly [RepoPath, Read]> => {
  const text = await readFile(join(root, path), "utf8");
  return [path, sourceSchema.parse(text)];
};

const allAt = async (
  root: CodemodAround["root"],
  paths: readonly RepoPath[],
): Promise<ReadonlyMap<RepoPath, Read>> => {
  const read = await Promise.all(paths.map((path) => readAt(root, path)));
  return new Map(read);
};

/** A workspace of `files`, on which a codemod can be run more than once. */
export const workspaceOf = async (files: Files): Promise<Workspace> => {
  const root = folderPathSchema.parse(tempFolder("codemods-"));
  await writeAll(root, { ...AROUND, ...files });
  const paths = Object.keys(files).map((path) => repoPathSchema.parse(path));
  return {
    root,
    asItIs: () => allAt(root, paths),
    run: async ({ asked, saving, given, notCommitted }) => {
      if (given !== undefined) {
        await writeAll(root, { "codemods.json": JSON.stringify(given) });
      }
      const askedOfGit: (readonly RepoPath[])[] = [];
      const formatted: Ran["after"][] = [];
      const answer = await runCodemod(asked, saving ?? "writes", {
        root,
        notCommitted: (changing) => {
          askedOfGit.push(changing);
          return answers(changing.filter((file) => notCommitted?.includes(file) ?? false));
        },
        format: async (saved) => {
          const asSaved = await allAt(root, saved);
          formatted.push(asSaved);
        },
      });
      const after = await allAt(root, paths);
      return { answer, after, askedOfGit, formatted };
    },
  };
};

/** One run, on a workspace of its own. */
export const ranOn = async ({ files, ...asked }: Asked): Promise<Ran> => {
  const { run } = await workspaceOf(files);
  return run(asked);
};

/** A source's words with its spaces, line ends and last commas as one: how it's laid out is the formatter's. */
export const laidOut = (source: Source): Read =>
  sourceSchema.parse(
    source
      .replaceAll(/\s+/gu, " ")
      .replaceAll(/\s?(?<mark>[()[\]{};,.])\s?/gu, "$<mark>")
      .replaceAll(/,(?<close>[)\]}])/gu, "$<close>")
      .trim(),
  );
