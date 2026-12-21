import { z } from "zod";
import type { Inferred } from "dalbo-brands";
import { type FileOps, type JsonPath, jsonPathSchema } from "../facts/json/fileOps.ts";
import type { JsonRoot } from "../facts/json/jsonFiles.ts";
import { whyOf } from "../facts/storeWriteError.ts";

/**
 * The workspace's config, one injected port (slice-012f's contract, answers 1 and 42; the guide's concepts, Workspace
 * config): a section for each kind of setting. Where each section persists is its design's; the code that reads one
 * knows this port alone. The JSON store's ports carry it, its one reader where pages render (answer 52);
 * `Context.workspaceConfig` comes with item 185's first reader outside the store.
 */
export const featureFlagsSchema = z
  .object({
    // off from the first import to the switch-over
    sliksPages: z.boolean().default(true),
  })
  .strict();
export type FeatureFlags = Inferred<typeof featureFlagsSchema>;
export interface WorkspaceConfig {
  /** The feature flags, the first section (answer 1); workflows, branches, the stores and the agents to come (item 185). */
  readonly featureFlags: () => Promise<FeatureFlags>;
}

/** Where the flags persist: in the JSON store's root, on `records` beside the pages, committed (answer 1). */
export const FLAGS_FILE = "config/feature-flags.json";

/** The flags file there but not readable as the flags: `FLAGS_INVALID`, where slik pages render (answer 1). */
export class FlagsInvalid extends Error {
  readonly file: JsonPath;
  readonly why: string;

  constructor(file: JsonPath, why: string) {
    super(`${file} can't be read as the feature flags: ${why}`);
    this.name = "FlagsInvalid";
    this.file = file;
    this.why = why;
  }
}

/** What `read` gives, or its failure as `FlagsInvalid`. */
const readOr = async <T>(file: JsonPath, read: () => Promise<T> | T): Promise<T> => {
  try {
    return await read();
  } catch (thrown) {
    throw new FlagsInvalid(file, whyOf(thrown));
  }
};

/**
 * The workspace's config over the JSON store's root at `root`, through its file operations (answers 25 and 52): the
 * flags read from `config/feature-flags.json` there, each time asked; absent, every flag its default.
 */
export const workspaceConfigAt = (ops: FileOps, root: JsonRoot): WorkspaceConfig => {
  const file = jsonPathSchema.parse(`${root}/${FLAGS_FILE}`);
  return {
    featureFlags: async () => {
      const text = await readOr(file, () => ops.read(file));
      if (text === null) return featureFlagsSchema.parse({});
      const json = await readOr(file, (): unknown => JSON.parse(text));
      const flags = featureFlagsSchema.safeParse(json);
      if (!flags.success) throw new FlagsInvalid(file, z.prettifyError(flags.error));
      return flags.data;
    },
  };
};
