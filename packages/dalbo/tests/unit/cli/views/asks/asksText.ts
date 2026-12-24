import { type AsksFile } from "#src/pages/views/asks/questions.contract.ts";
import { agentSchema, type FileText, fileTextSchema } from "dalbo-facts";

/** Asks as their files have them (slice-046b), for its cases. */

export const DEVALBO = agentSchema.parse("devalbo");
export const ASKER = agentSchema.parse("cl-rp1");

/** What an ask has under its heading, whole. */
export const BODY = fileTextSchema.parse(`
- **Kind:** decide.
- **Why:** it holds the start.
- **Asked:** 2026-12-23 17:30 UTC, in a turn on 2026-12-22.
- **Blocks:** slice-002's start.
`);
/** Asks one after another, each a heading and what's under it. */
export const fileOf = (...parts: readonly FileText[]): AsksFile => ({
  askedOf: DEVALBO,
  askedBy: ASKER,
  text: fileTextSchema.parse(["# asks", "", ...parts].join("\n")),
});
/** cl-rp1's ask 1, its heading's words and its body as given. */
export const askOf = (heading: FileText, body: FileText = BODY): AsksFile =>
  fileOf(fileTextSchema.parse(`### cl-rp1 ask 1: ${heading}`), body);
