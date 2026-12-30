import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { gitAsked } from "#src/adapters/git/git.ts";
import { nodeContext } from "#src/adapters/node.ts";
import {
  type ProcessOutput,
  type Processes,
  type ToolArg,
  type ToolInput,
  toolOutputSchema,
} from "#src/adapters/ports.ts";
import {
  type Blob,
  blobSchema,
  type Commit,
  commitSchema,
  exitCodeSchema,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import { versionsOver } from "#tests/helpers/fakeCode.ts";
import { noProcesses } from "#tests/helpers/git/scriptedGit.ts";
import { CommitUnknownError } from "dalbo-version-control";

/**
 * slice-012f's S1 (its contract, answers 8 and 14): `History.filesAt`, one set of cases held by each way it's served:
 * git, through the injected process runner, so no git runs; and the `.code` folder `nodeContext` serves under
 * `TEST_DALBO_STORE_DIR`. Every file under the folder at the commit, by its repo path in byte order, nothing checked
 * out; a folder with none, empty; a commit not known, `COMMIT_UNKNOWN`. And the fake, `fakeCode`'s `committed`
 * (cl-vk7 msg 255), held to the same cases.
 */

const KNOWN = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");
const UNKNOWN = commitSchema.parse("1111111111111111111111111111111111111111");
const BOXES = filePathSchema.parse("docs/dalbo/system-of-record/sliks/messages");

/** The repo at `KNOWN`: three files in the folder, out of byte order as written; one outside it. */
const TREE = new Map<FilePath, FileText>(
  Object.entries({
    [`${BOXES}/by-cl-vk7/msg-1.md`]: "cl-vk7 → cl-rv1 @ Dec 13 06:10:00 UTC [msg 1]: é and 😀\n",
    [`${BOXES}/by-cl-rv1/msg-2.md`]: "cl-rv1 → cl-vk7 @ Dec 13 06:32:24 UTC [msg 2]: two\n",
    [`${BOXES}/by-cl-rv1/msg-10.md`]: "cl-rv1 → cl-vk7 @ Dec 13 06:40:00 UTC [msg 10]: ten\n",
    "docs/dalbo/system-of-record/other.md": "not in the folder\n",
  }).map(([path, text]) => [filePathSchema.parse(path), fileTextSchema.parse(text)]),
);

/** Byte order, as git's paths are compared (answer 13): not the locale's. */
const byteOrdered = (paths: readonly FilePath[]): readonly FilePath[] =>
  paths.toSorted((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));

type FilesAt = (
  commit: Commit,
  folder: FilePath,
) => ReturnType<ReturnType<typeof versionsOver>["history"]["filesAt"]>;

/** An object's name for a path: made up, the same each time, as git's would be. */
const blobOf = (path: FilePath): Blob =>
  blobSchema.parse(Buffer.from(path).toString("hex").padEnd(40, "0").slice(0, 40));

const ok = (stdout: z.input<typeof toolOutputSchema>): ProcessOutput => ({
  code: exitCodeSchema.parse(0),
  stdout: toolOutputSchema.parse(stdout),
  stderr: toolOutputSchema.parse(""),
});

const FAILED: ProcessOutput = {
  code: exitCodeSchema.parse(128),
  stdout: toolOutputSchema.parse(""),
  stderr: toolOutputSchema.parse("fatal: bad object\n"),
};

/** Its end for a commit it hasn't, asked for with `--quiet`. */
const NOT_THERE: ProcessOutput = {
  code: exitCodeSchema.parse(1),
  stdout: toolOutputSchema.parse(""),
  stderr: toolOutputSchema.parse(""),
};

const knows = (args: readonly ToolArg[]): boolean => args.some((arg) => arg.startsWith(KNOWN));

/** `ls-tree` of the folder its last word names: `-z`, `--name-only` or not, in byte order. */
const listed = (args: readonly ToolArg[]): ProcessOutput => {
  if (!knows(args)) return FAILED;
  const under = (args.at(-1) ?? "").replace(/\/$/u, "");
  const end = args.map(String).includes("-z") ? "\0" : "\n";
  const paths = byteOrdered([...TREE.keys()].filter((path) => path.startsWith(`${under}/`)));
  const line = (path: FilePath) =>
    args.map(String).includes("--name-only") ? path : `100644 blob ${blobOf(path)}\t${path}`;
  return ok(paths.map((path) => `${line(path)}${end}`).join(""));
};

/** `cat-file --batch` over its stdin, `<commit>:<path>` or an object's name, each ended by a line end or, with `-z`, a NUL, as git answers each. */
const batch = (input: ToolInput | null): ProcessOutput => {
  const asked = String(input ?? "")
    .split(/[\0\n]/u)
    .filter((line) => line !== "");
  const answer = asked.map((name) => {
    const path = name.startsWith(`${KNOWN}:`)
      ? filePathSchema.parse(name.slice(name.indexOf(":") + 1))
      : [...TREE.keys()].find((each) => blobOf(each) === name);
    const text = path === undefined ? undefined : TREE.get(path);
    if (path === undefined || text === undefined) return `${name} missing\n`;
    return `${blobOf(path)} blob ${String(Buffer.byteLength(text))}\n${text}\n`;
  });
  return ok(answer.join(""));
};

const answered = (args: readonly ToolArg[], input: ToolInput | null): ProcessOutput => {
  const words = args.map(String);
  if (words.includes("rev-parse")) return knows(args) ? ok(`${KNOWN}\n`) : NOT_THERE;
  if (words.includes("cat-file") && words.some((word) => word.startsWith("--batch"))) {
    return batch(input);
  }
  if (words.includes("cat-file")) return knows(args) ? ok("commit\n") : FAILED;
  if (words.includes("ls-tree")) return listed(args);
  throw new Error(`the stand-in has no answer for: git ${words.join(" ")}`);
};

/**
 * A stand-in for git over `TREE`, answering what a reader of a commit's files asks, whatever its flags: a commit
 * resolved, a tree listed, and `cat-file --batch` over its stdin. Anything else fails, as an unscripted command does.
 */
const gitStandIn = (): Processes => ({
  ...noProcesses([]),
  run: (_tool, args, _cwd, input) => Promise.resolve(answered(args, input ?? null)),
});

/** `TREE` written under `<TEST_DALBO_STORE_DIR>.code/<commit>/`, as the scenarios serve it (answer 8). */
const codeFolderContext = async (): Promise<FilesAt> => {
  const store = join(tempFolder("dalbo-seams-"), "store");
  for (const [path, text] of TREE) {
    const file = join(`${store}.code`, KNOWN, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, text);
  }
  const { history } = nodeContext({
    HOME: tempFolder("dalbo-seams-home-"),
    TEST_DALBO_STORE_DIR: store,
  });
  return (commit, folder) => history.filesAt(filePathSchema.parse("/r"), commit, folder);
};

type Way =
  | "git, through the process runner"
  | "the .code folder, under TEST_DALBO_STORE_DIR"
  | "the fake, fakeCode's committed";
const WAYS: readonly (readonly [Way, () => Promise<FilesAt>])[] = [
  [
    "git, through the process runner",
    () => {
      const { history } = gitAsked(gitStandIn());
      return Promise.resolve((commit, folder) =>
        history.filesAt(filePathSchema.parse("/r"), commit, folder),
      );
    },
  ],
  ["the .code folder, under TEST_DALBO_STORE_DIR", codeFolderContext],
  [
    "the fake, fakeCode's committed",
    () => {
      const { history } = versionsOver({ committed: { [KNOWN]: Object.fromEntries(TREE) } }, []);
      return Promise.resolve((commit, folder) =>
        history.filesAt(filePathSchema.parse("/r"), commit, folder),
      );
    },
  ],
];

describe.each(WAYS)("Code.filesAt, by %s", { tags: ["joins:code+its-fake"] }, (_way, make) => {
  it("gives every file under the folder at the commit, by its repo path in byte order, its text whole", async () => {
    // Act
    const made = await make();
    const files = await made(KNOWN, BOXES);

    // Assert
    const inFolder = byteOrdered([...TREE.keys()].filter((path) => path.startsWith(`${BOXES}/`)));
    expect(files).toStrictEqual(inFolder.map((path) => ({ path, text: TREE.get(path) })));
  });

  it("gives a folder with no files none", async () => {
    // Act, Assert
    const made = await make();
    await expect(made(KNOWN, filePathSchema.parse("docs/none-here"))).resolves.toStrictEqual([]);
  });

  it("refuses a commit it doesn't know: COMMIT_UNKNOWN", async () => {
    // Act, Assert
    const made = await make();
    await expect(made(UNKNOWN, BOXES)).rejects.toBeInstanceOf(CommitUnknownError);
  });
});
