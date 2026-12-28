import type { Tagged } from "#src/tags/tags.contract.ts";
import type { NotOnceQuick } from "./quick.contract.ts";

/** Each command that hasn't one scenario for `pnpm quick`, or has more than one (slice-031g, QUICK-06). */

type Tag = Tagged["tags"][number]["tag"];
const QUICK = "test-phase:quick+";

/** A scenario's tags, and those of its Rule and its Feature. */
const tagsOn = (scenario: Tagged, all: readonly Tagged[]): readonly Tag[] =>
  [...all.filter(({ line }) => scenario.under.includes(line)), scenario].flatMap(({ tags }) =>
    tags.map(({ tag }) => tag),
  );

export const notOnceQuick: NotOnceQuick = (files, commands) => {
  const quick = [...files.values()]
    .flatMap((file) => (file.is === "read" ? [file.tagged] : []))
    .flatMap((all) =>
      all
        .filter(({ on }) => on === "scenario")
        .map((scenario) => ({ scenario, tags: tagsOn(scenario, all) })),
    )
    // One that's blocked never runs, so it's none.
    .filter(
      ({ tags }) =>
        tags.some((tag) => String(tag) === QUICK) &&
        !tags.some((tag) => tag.startsWith("blocked-by:")),
    );
  return [...commands]
    .map((command) => ({
      command,
      at: quick
        .filter(({ tags }) => tags.some((tag) => String(tag) === `command:${command}`))
        .map(({ scenario: { file, line } }) => ({ file, line })),
    }))
    .filter(({ at }) => at.length !== 1);
};
