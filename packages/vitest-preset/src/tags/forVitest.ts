import { freeText } from "dalbo-brands";
import type { z } from "zod";
import {
  TAG_GROUPS,
  type Tagged,
  type TagsForVitest,
  tagGroupSchema,
  type TestRun,
  testRunSchema,
  writtenTagSchema,
} from "./tags.contract.ts";

type WrittenTag = Tagged["tags"][number]["tag"];

/** What a run's config tells Vitest of the tags its files have (slice-031f, TAG-05). */

/** Vitest stops a whole run on a name like these, a word of its filters' too, so the file that has it is left to fail alone. */
const VITEST_CANT_NAME = /[\s!()*|&]|^(?:and|or|not)$/iu;

/** Every tag of the groups whose values are few and known: listed whether written or not, or a filter naming one stops. */
const CLOSED: readonly WrittenTag[] = tagGroupSchema
  .extract(["test-type", "test-phase", "flaky", "store-setup"])
  .options.flatMap((group) =>
    TAG_GROUPS[group].options.map((value) => writtenTagSchema.parse(`${group}:${value}`)),
  );

const stopped = (tag: WrittenTag, run: TestRun): boolean =>
  tag.startsWith("blocked-by:") ||
  String(tag) === "test-phase:by-hand" ||
  (run !== "daily" && ["test-phase:daily+", "test-type:stress"].includes(tag));

export const tagsForVitest: TagsForVitest = (files, run) => {
  const written = [...files].flatMap((file) =>
    file.is === "read" ? file.tagged.flatMap(({ tags }) => tags.map(({ tag }) => tag)) : [],
  );
  return [...new Set([...written, ...CLOSED])]
    .filter((tag) => !VITEST_CANT_NAME.test(tag))
    .toSorted()
    .map((name) => (stopped(name, run) ? { name, skip: true } : { name }));
};

const rawSchema = freeText("what DALBO_TEST_RUN is set to, by whoever runs the tests");
/** The run a word names: a check where there's none; any other word stops the run. */
export const testRunNamed = (raw: z.input<typeof rawSchema>): TestRun => {
  const run = testRunSchema.safeParse(raw === "" ? "check" : raw);
  if (run.success) return run.data;
  // A word nobody knows would run other tests than were asked for.
  throw new Error(`DALBO_TEST_RUN is one of ${testRunSchema.options.join(", ")}, not ${raw}`);
};

/** Which run this is, by `DALBO_TEST_RUN`. */
export const testRunOf = (): TestRun => testRunNamed(process.env.DALBO_TEST_RUN ?? "");
