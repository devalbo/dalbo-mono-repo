import { spawn } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { endsWithSuite, tempFolder } from "dalbo-vitest-preset";
import type { z } from "zod";
import type { ToolArg } from "#src/adapters/ports.ts";

/** A small repo, and a stand-in git for it, that `pnpm tests:kept` is run on for real (slice-047f, Design 5). */

const HERE = realpathSync(import.meta.dirname);
const REPO = HERE.slice(0, HERE.indexOf("/packages/"));
const KEPT = join(REPO, "packages/vitest-preset/bin/testsKept.ts");

/** Answers what it's asked from the files beside it, and keeps what it was asked. Anything else, or with no commit, it refuses. */
const GIT = `#!/usr/bin/env node
const { appendFileSync, existsSync, readFileSync } = require("node:fs");
const at = (name) => __dirname + "/" + name;
const args = process.argv.slice(2).filter((word) => word !== "--no-replace-objects");
appendFileSync(at("asked.txt"), args.join(" ") + "\\n");
const answer = args[0] === "rev-parse" ? "head.txt" : args.includes("status") ? "status.txt" : args.includes("log") ? "log.txt" : "none.txt";
if (!existsSync(at(answer))) { process.stderr.write("fatal: not a git repository\\n"); process.exit(128); }
process.stdout.write(readFileSync(at(answer), "utf8"));
`;

type Text = z.input<typeof fileTextSchema>;
/** One landing as git's log prints it when it's asked for each by its files: the commit, what it said, and a file it changed. */
export const landingLogged = (commit: Text, said: Text, file: Text): Text =>
  `\0/${commit} \0 ${said}\n\0\n${file}\0`;
export interface KeptRepo {
  readonly root: FilePath;
  /** Where the records are kept, outside the repo. */
  readonly records: FilePath;
  readonly write: (path: Text, text: Text) => void;
  /** The commit it's at, and git's log since the last record. */
  readonly landed: (commit: Text, log?: Text) => void;
  /** Every line git was asked. */
  readonly asked: () => FileText;
}

export const keptRepo = (): KeptRepo => {
  const top = realpathSync(tempFolder("dalbo-tests-kept-"));
  const root = filePathSchema.parse(join(top, "repo"));
  const write = (path: Text, text: Text) => {
    mkdirSync(dirname(join(top, path)), { recursive: true });
    writeFileSync(join(top, path), text);
  };
  write("git/git", GIT);
  chmodSync(join(top, "git/git"), 0o755);
  write("git/asked.txt", "");
  write("git/status.txt", "");
  write("git/package.json", `{ "type": "commonjs" }`);
  write("repo/package.json", `{ "type": "module" }`);
  symlinkSync(join(REPO, "node_modules"), join(root, "node_modules"));
  return {
    root,
    records: filePathSchema.parse(join(top, "records")),
    write: (path, text) => {
      write(join("repo", path), text);
    },
    landed: (commit, log) => {
      write("git/head.txt", `${commit}\n`);
      write("git/log.txt", log ?? "");
    },
    asked: () => fileTextSchema.parse(readFileSync(join(top, "git/asked.txt"), "utf8")),
  };
};

/** Every file kept, by its path in the records' folder; none where there's no folder. */
export const recordsIn = ({ records }: KeptRepo): ReadonlyMap<Text, FileText> =>
  new Map(
    existsSync(records)
      ? readdirSync(records, { recursive: true, encoding: "utf8" })
          .filter((name) => name.endsWith(".json"))
          .toSorted()
          .map((name) => [name, fileTextSchema.parse(readFileSync(join(records, name), "utf8"))])
      : [],
  );

/** The command run with the words given, its git the stand-in, and vitest on the PATH as pnpm puts it. */
export const testsKept = ({ root }: KeptRepo, ...words: readonly ToolArg[]) =>
  new Promise<Readonly<Record<"exit" | "said" | "refused", FileText>>>((resolve) => {
    const path = [
      join(dirname(root), "git"),
      join(REPO, "node_modules/.bin"),
      process.env["PATH"] ?? "",
    ].join(delimiter);
    const child = endsWithSuite(
      spawn(process.execPath, [KEPT, ...words], {
        cwd: root,
        env: { ...process.env, PATH: path },
      }),
    );
    const wrote = { said: "", refused: "" };
    child.stdout.on("data", (text) => {
      wrote.said += String(text);
    });
    child.stderr.on("data", (text) => {
      wrote.refused += String(text);
    });
    child.on("close", (code) => {
      resolve({
        exit: fileTextSchema.parse(String(code)),
        said: fileTextSchema.parse(wrote.said),
        refused: fileTextSchema.parse(wrote.refused),
      });
    });
  });
