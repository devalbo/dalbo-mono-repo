import type { shownWords } from "dalbo-brands";
import type { z } from "zod";
import type { smellSiteSchema } from "#src/codeSmells/codeSmells.contract.ts";
import type { JsonHeld } from "#src/codeSmells/rules/manifests.ts";

/** What a test writes before any schema has read it, right or wrong (slice-057b). */

/** Words: a path, a file's text, a name. */
export type Words = Parameters<typeof shownWords>[0];
export type Count = z.input<typeof smellSiteSchema>["line"];
/** Anything a JSON file could hold. */
export type Json = JsonHeld;
/** A repo's files: each path with its text, or null for one listed and then gone. */
export type Files = Readonly<Record<PropertyKey, Words | null>>;
