import { defaultBranded } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";
import type { RelayAddress } from "../facts/relay.ts";
import type { DalboFacts } from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import type { FactStore } from "../facts/store.ts";
import type { StoreFolder } from "../facts/storeWhere.ts";

/**
 * Everything dalbo touches outside itself, passed in as context so commands run in unit tests with
 * fakes (tests/helpers/fakeContext.ts). Cut to what the slice commands need: the working copy's
 * ports have the rest (streaming, writing files, the merge's git, the history), for the slices that
 * bring back what uses them.
 */

/** A path on this machine, to a file or a folder. */
export const filePathSchema = defaultBranded("FilePath", z.string().min(1)).schema();
export type FilePath = Inferred<typeof filePathSchema>;

/** What a file holds, as text. */
export const fileTextSchema = defaultBranded("FileText", z.string()).schema();
export type FileText = Inferred<typeof fileTextSchema>;

/** A program to run: a name on the PATH (`git`), or a path to one. */
export const toolSchema = defaultBranded("Tool", z.string().min(1)).schema();
export type Tool = Inferred<typeof toolSchema>;

/** One argument to a program, as it gets it. */
export const toolArgSchema = defaultBranded("ToolArg", z.string()).schema();
export type ToolArg = Inferred<typeof toolArgSchema>;

/** What a program printed, on stdout or stderr. */
export const toolOutputSchema = defaultBranded("ToolOutput", z.string()).schema();
export type ToolOutput = Inferred<typeof toolOutputSchema>;

/** A commit, as git names it in full: 40 hex digits (SHA-1), or 64 (SHA-256). */
export const commitSchema = defaultBranded(
  "Commit",
  z.string().regex(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u, "a commit is 40 or 64 hex digits"),
).schema();
export type Commit = Inferred<typeof commitSchema>;

export interface ProcessOutput {
  readonly code: number;
  readonly stdout: ToolOutput;
  readonly stderr: ToolOutput;
}

export interface Processes {
  /** Runs to completion and hands back what it printed. */
  readonly run: (tool: Tool, args: readonly ToolArg[], cwd: FilePath) => Promise<ProcessOutput>;
}

export interface Files {
  readonly readText: (path: FilePath) => Promise<FileText>;
  readonly exists: (path: FilePath) => Promise<boolean>;
}

/** What dalbo asks of git: only reads, as dalbo never writes git state. */
export interface Git {
  /** The repo's first commit: the same in every clone and worktree, so it names the repo. */
  readonly rootCommit: (cwd: FilePath) => Promise<Commit>;
  readonly topLevel: (cwd: FilePath) => Promise<FilePath>;
}

/** Which store to open, and as whom: Evolu needs an author and a relay, SQLite may have an author. */
export type StoreChoice =
  | { readonly kind: "sqlite"; readonly author: Agent | null }
  | { readonly kind: "evolu"; readonly author: Agent; readonly relay: RelayAddress };

/** dalbo's facts (src/facts): the stores, and the relay their Evolu authors sync through. */
export interface Facts {
  /** Opens the chosen store, kept in `folder`, making the folder. */
  readonly open: (folder: StoreFolder, choice: StoreChoice) => Promise<FactStore<DalboFacts>>;
  /** Serves the relay from `folder`, and tells `started` where; resolves once stopped. */
  readonly serveRelay: (
    folder: StoreFolder,
    port: number,
    started: (address: RelayAddress) => void,
  ) => Promise<void>;
}

export interface Environment {
  readonly home: FilePath;
  /** `DALBO_STORE_DIR`: where the stores live instead (a shared folder, or validation's own). */
  readonly storeDir: StoreFolder | null;
  /**
   * `TEST_DALBO_STORE_DIR`: the store folder itself, for tests of the real binary. Set, dalbo uses
   * it as it is and never asks git for the repo's first commit; never set it outside a test.
   */
  readonly testStoreDir: StoreFolder | null;
}

export interface Context {
  readonly processes: Processes;
  readonly files: Files;
  readonly git: Git;
  readonly facts: Facts;
  /** The wall clock, in milliseconds since 1970: for the times dalbo writes. */
  readonly now: () => number;
  readonly env: Environment;
  /** Where dalbo's own words go (the terminal, or a test's buffer). */
  readonly print: (words: ShownWords) => void;
}
