import type { DeepReadonly } from "dalbo-brands";
import type { TestSpecification, Vitest } from "vitest/node";
import { askedOf } from "#src/expected/writtenOff.ts";

/** Whether a run was asked for every scenario there is (slice-031i, cl-vk7/910#3): one of some of them would be kept as its commit's for good. */

/** A feature of the run, with the lines asked for in it, where some were. */
export type FileAsked = Partial<DeepReadonly<Pick<TestSpecification, "testLines">>>;

/** What this looks at of Vitest itself. */
export interface OfVitest {
  readonly config: Readonly<Pick<Vitest["config"], "maxWorkers" | "testNamePattern">> &
    DeepReadonly<Pick<Vitest["config"], "tagsFilter" | "project" | "shard">>;
  /** Every feature of each project there is, whatever was asked for. */
  readonly globTestSpecifications: () => Promise<readonly FileAsked[]>;
}

/** A run leaves some out by a name, a line, a tag, a set of stores, a part of the whole, or by which files it was given. */
export const isWhole = async (
  ofVitest: OfVitest,
  features: readonly FileAsked[],
): Promise<boolean> => {
  const { config } = ofVitest;
  if (
    askedOf(
      config,
      features.map(({ testLines }) => ({ testLines })),
    ) !== "every-test"
  )
    return false;
  if (config.project.length > 0 || config.shard !== undefined) return false;
  const all = await ofVitest.globTestSpecifications();
  return features.length === all.length;
};
