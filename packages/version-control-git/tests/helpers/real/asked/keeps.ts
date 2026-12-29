import type { Commit } from "dalbo-facts";
import type { Was } from "#tests/helpers/real/made/was.ts";
import { kept } from "#tests/helpers/real/scene.ts";
import type { Table } from "#tests/helpers/real/words.ts";
import type { Came } from "./attempts.ts";
import type { Answers, AsksAll } from "./questions.ts";

/** What steps of more than one file give each other (slice-066). */

/** The questions a scenario asks, and what they were answered the first time. */
export const asksAll = kept<AsksAll>("questions to ask");
export const answered = kept<Answers>("answers");
/** How the repo was before it was asked. */
export const was = kept<Was>("how the repo was");
/** What came of each thing asked that may be refused. */
export const came = kept<readonly Came[]>("anything to be refused");
export const first = kept<Commit>("a first commit");
/** Holds what was told to the table under "I'm told:", by whichever step asked. */
export const holdsTable = kept<(table: Table) => Promise<void> | void>("anything to be told");
