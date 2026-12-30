import type { Inferred } from "dalbo-brands";
import { nonEmptyFreeText } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import { codeLineSchema, codeNameSchema } from "./codemod.contract.ts";

/**
 * slice-049's fifth step: `pnpm codemod name-needs`, which has each function say what it needs of one large type, and be given no more. By cl-albo1, 2026-12-30.
 * In `packages/codemods/src/`, a name beside slice-064a's and 064b's. It knows nothing of dalbo: which type, and what a part of it is called, are asked.
 */

/** A type, by the file that says it. */
const typeAtSchema = z.strictObject({ file: repoPathSchema, name: codeNameSchema });

/**
 * `--type packages/dalbo/src/adapters/ports.ts#Context --type packages/dalbo/src/workspace/configPorts.ts#CommandContext --as packages/dalbo/src/adapters/needs.ts#Needs --under packages/dalbo/src`. **`as` is a type that takes the names of the parts, `Needs<"files" | "now">`,** and is there before the run.
 * With `--write` each place is written; without it, it says what it would write, so on code that's done already it says what has come to be wider than it need be.
 */
export const needsAskedSchema = z.strictObject({
  codemod: z.literal("name-needs"),
  /** Each type that counts as the whole. **A parameter is found by its type, and not by what's written there,** so one with nothing written is found too (cl-vk7/978). */
  types: z.array(typeAtSchema).min(1),
  as: typeAtSchema,
  under: z.array(repoPathSchema).min(1),
});
export type NeedsAsked = Inferred<typeof needsAskedSchema>;

const placeSchema = z.strictObject({ file: repoPathSchema, line: codeLineSchema });

/** The parts a function uses, itself or through what it hands it to, in the alphabet's order, so that a second run writes the same. */
const needs = z.array(codeNameSchema).min(1);

/** A parameter given its parts by name: `from` is null where it had the whole, its type written or not, and else what it named before. */
export const needNamedSchema = placeSchema.extend({ from: needs.nullable(), to: needs });

/**
 * Why a place was left for a person.
 *
 * - `goes-on-whole`: it's copied, spread, put in another object or given to a parameter whose type isn't seen through.
 * - `calls-one-left`: it hands it to one that's left, so what it needs isn't known till that one's written.
 * - `in-a-type`: a function's type with no body, or a field of an object, so what's needed is what everything it stands for needs.
 * - `uses-none`: it takes it and uses nothing of it, so the parameter should go, and its callers with it.
 * - `given-to-one-left`: narrowed, it couldn't be given to a function that still asks for the whole. **Found by compiling, before anything is saved.**
 */
export const needLeftSchema = placeSchema.extend({
  why: z.enum(["goes-on-whole", "calls-one-left", "in-a-type", "uses-none", "given-to-one-left"]),
  /** What it goes to, or what it calls, as it's written there. */
  because: nonEmptyFreeText("the code that says so"),
});

/** What a run did, or would do. A place that names its parts already, and rightly, is in neither. */
export const needsReportSchema = z.strictObject({
  asked: needsAskedSchema,
  named: z.array(needNamedSchema),
  left: z.array(needLeftSchema),
});
export type NeedsReport = Inferred<typeof needsReportSchema>;
