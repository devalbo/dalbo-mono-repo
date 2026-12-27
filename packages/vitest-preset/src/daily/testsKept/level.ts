import type { Inferred } from "dalbo-brands";
import { TAG_GROUPS, type TagGroup, type writtenTagSchema } from "#src/tags/tags.contract.ts";
import { typeWordSchema } from "#src/tags/places.ts";
import { type CountedType, type KeptTest, USUAL_RUN } from "./testsKept.contract.ts";

/** A test's level, its first run and its stores, from its tags and those of what it's under, or as its folder has it (slice-047f). */

export type WrittenTag = Inferred<typeof writtenTagSchema>;

/** The value of the last tag of a group: the test's own, where what it's under has one too. */
const valueOf = (tags: readonly WrittenTag[], group: TagGroup) =>
  tags.findLast((tag) => tag.startsWith(`${group}:`))?.slice(group.length + 1);

export const levelOf = (
  tags: readonly WrittenTag[],
  byFolder: CountedType,
): Omit<KeptTest, "name"> => {
  // One written wrong is `test-tags`' to say, and is as if it weren't there.
  const type = typeWordSchema.safeParse(valueOf(tags, "test-type")).data ?? byFolder;
  const phase = TAG_GROUPS["test-phase"].safeParse(valueOf(tags, "test-phase")).data;
  const usual = type === "shared" ? "check+" : USUAL_RUN[type];
  return {
    type,
    runs: valueOf(tags, "blocked-by") === undefined ? (phase ?? usual) : "blocked",
    setup: TAG_GROUPS["store-setup"].safeParse(valueOf(tags, "store-setup")).data ?? "any",
  };
};
