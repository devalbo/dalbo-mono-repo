import { shownWords } from "dalbo-brands";
import { type NotForThisRun, packageRootSchema, settingsOf } from "dalbo-vitest-preset";
import type { TestProjectInlineConfiguration } from "vitest/config";

/** A run of planted tests in two projects, one for each of two stores, where a test tagged as for SQLite's alone isn't for the other (slice-040b). */

const forSqliteAlone: NotForThisRun = ({ project, tags }) =>
  project === "on-evolu" && tags.some((tag) => String(tag) === "store-setup:sqlite-only")
    ? shownWords("store-setup")
    : null;
const on = (name: "on-sqlite" | "on-evolu"): TestProjectInlineConfiguration => ({
  extends: true,
  test: { name, include: ["tests/unit/*.test.ts"], env: { ON: name } },
});

const NAMED = [on("on-sqlite"), on("on-evolu")];
/** One that its config gives no name, where the run is told to leave it out. */
const UNNAMED: readonly TestProjectInlineConfiguration[] = [
  { extends: true, test: { include: ["tests/unit/*.test.ts"] } },
];

export default settingsOf(
  packageRootSchema.parse(process.env.PLANTED_ROOT),
  { globals: true, projects: [...(process.env.PLANTED_UNNAMED === "yes" ? UNNAMED : NAMED)] },
  forSqliteAlone,
);
