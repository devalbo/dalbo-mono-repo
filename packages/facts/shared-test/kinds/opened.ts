import type { DalboFacts, FactOf } from "#src/schema.ts";
import type { Kinds } from "#src/kinds/all.ts";
import { measureNameSchema, stageNameSchema } from "#src/repoLists/listWords.ts";
import { DEFAULT_LISTS, type RepoLists } from "#src/repoLists/repoLists.ts";
import { type Agent, agentSchema } from "#src/sliceSchema.ts";
import type { FactStore, Written } from "#src/stores/store.ts";
import { refusalOf } from "#shared-test/shared-store/cases.ts";

/** What the 36 kinds' cases are set up from. */

/**
 * Opens a store under the kinds, as an author, with the repo's lists, on the same storage each time
 * within one test.
 */
export type OpenKinds = (author: Agent, lists: RepoLists) => Promise<FactStore<Kinds>>;
export type FreshKinds = () => Promise<OpenKinds>;

/** dalbo's lists, with the measure and the stage the rows here name. */
export const LISTS: RepoLists = {
  ...DEFAULT_LISTS,
  stages: [stageNameSchema.parse("build")],
  measures: [measureNameSchema.parse("check-time")],
};

export const AGENT = agentSchema.parse("agent-a");

type Fact = FactOf<DalboFacts>;

/** What was written, in a store closed again since. */
export const wrote = async (open: OpenKinds, facts: readonly Fact[]): Promise<Written> => {
  await using store = await open(AGENT, LISTS);
  const written = await store.write(facts);
  return written;
};

/** Each write tried, one after the other, and what each was refused with: null for one that was taken. */
export const refusalsOf = async (
  store: FactStore<Kinds>,
  writes: readonly (readonly Fact[])[],
): Promise<readonly (Error | null)[]> => {
  const [first, ...rest] = writes;
  if (first === undefined) return [];
  const refusal = await refusalOf(store.write(first));
  const others = await refusalsOf(store, rest);
  return [refusal, ...others];
};
