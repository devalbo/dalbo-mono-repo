import type { Message } from "@optique/core/message";
import type { FilePath, Timestamp } from "dalbo-facts";
import type { JsonRoot } from "dalbo-store-json";
import type { StoreFolder } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import type { ConfigFileFound, JudgeConfig, ReadSection } from "./config.contract.ts";

/** What the workspace's config reads and writes through, and what a command is given of it (slice-043). */

/** Where a workspace keeps its config: the file under the JSON store's root, its backup in the store's folder. */
export interface ConfigPlace {
  readonly root: JsonRoot;
  readonly folder: StoreFolder;
}

/** The two files, as the config reads them, and the backup written. */
export interface ConfigFiles {
  /** What's at `path`: never throws, one that can't be read said as what it is. */
  readonly found: (path: FilePath) => Promise<ConfigFileFound>;
  /** `text` written whole at `path`, by a rename: never seen half written, by two dalbos at once too. */
  readonly keep: (
    path: FilePath,
    text: Extract<ConfigFileFound, { is: "text" }>["text"],
  ) => Promise<void>;
}

/** The last right one, to put back by hand: where it is, and when it was written. */
export interface ConfigCopy {
  readonly at: FilePath;
  readonly writtenAt: Timestamp;
}

/** The files, judged: what `judge` says, and where they are, for what's said of it. */
export interface ConfigJudged extends ReturnType<JudgeConfig> {
  /** Null with no JSON store, so nowhere to set anything. */
  readonly file: FilePath | null;
  /** Null with none, or one that can't be read, which nobody can put back. */
  readonly copy: ConfigCopy | null;
}

export interface WorkspaceConfig {
  /** What's in force in a section. `ConfigInvalid` thrown where the file is wrong, or gone where there's a copy: nothing stands in for it. */
  readonly read: ReadSection;
  /** Every setting, and all that's wrong with the file: none of it said, nothing thrown for it. */
  readonly judged: () => Promise<ConfigJudged>;
}

/** What a declared command runs with: its workspace's config too, from the folder it runs in. */
export interface CommandContext extends Context {
  readonly workspaceConfig: WorkspaceConfig;
}

/** What makes a workspace's config, from where it is; null with no JSON store, where all is as shipped. */
export type ConfigAt = (place: ConfigPlace | null) => WorkspaceConfig;

/** What a config says on stderr. */
export type ConfigSaid = (words: Message) => void;
