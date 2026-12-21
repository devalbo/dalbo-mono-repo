import { z } from "zod";
import type { Inferred } from "dalbo-brands";

/**
 * The workspace's config, one injected port (slice-012f's contract, answers 1 and 42; the guide's concepts, Workspace
 * config): a section for each kind of setting. Where each section persists is its design's; the code that reads one
 * knows this port alone. `Context` gains `readonly workspaceConfig: WorkspaceConfig`, the builder's (answer 43).
 */
export const featureFlagsSchema = z
  .object({ sliksPages: z.boolean().default(true) }) // off from the first import to the switch-over
  .strict();
export type FeatureFlags = Inferred<typeof featureFlagsSchema>;
export interface WorkspaceConfig {
  /** The feature flags, the first section (answer 1); workflows, branches, the stores and the agents to come (item 185). */
  readonly featureFlags: () => Promise<FeatureFlags>;
}
