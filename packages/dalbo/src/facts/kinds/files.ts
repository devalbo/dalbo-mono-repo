import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { KINDS } from "./all.ts";
import { type Blob, blobSchema } from "./brands.ts";
import { DEFAULT_LABELS, type RowKind } from "./lists.ts";

/**
 * The files the kinds are written out to (slice-003a2a, Design 7, G5), by `schemas:generate`
 * (bin/generateSchemas.ts), never edited: a JSON Schema a kind, and the labels dalbo ships, whose
 * git blob a `rowLabelled` names. A test holds each file equal to what this gives.
 */

/** Where a kind's JSON Schema is written, in `packages/dalbo`. */
export const KIND_SCHEMAS_FOLDER = "schemas/facts";

/** A kind's JSON Schema's file, in `packages/dalbo`. */
export const kindSchemaFileOf = (kind: RowKind): string =>
  `${KIND_SCHEMAS_FOLDER}/${kind}.schema.json`;

/** A kind's JSON Schema, as written to its file, then laid out by the formatter. */
export const kindJsonSchema = (kind: RowKind): unknown =>
  z.toJSONSchema(KINDS[kind], { io: "input" });

/** Where the labels dalbo ships are written, in `packages/dalbo`. */
export const LABELS_FILE = "defaults/labels.json";

/** The labels file's text, as the formatter leaves it, so its blob is the file's. */
export const labelsJsonSchema = defaultBranded("LabelsJson", z.string()).schema();
export type LabelsJson = Inferred<typeof labelsJsonSchema>;

/** An array of words, laid out a line each by `JSON.stringify`. */
const WORDS_ARRAY = /\[\n\s+("[^"\n]*"(?:,\n\s+"[^"\n]*")*)\n\s+\]/gu;

/**
 * The labels dalbo ships, each with what it means, what it's owed and its rules, as the file holds
 * them: an array of words on one line, as the formatter leaves it (a label's `on`, slice-012c).
 */
export const labelsJson = (): LabelsJson =>
  labelsJsonSchema.parse(
    `${JSON.stringify({ labels: DEFAULT_LABELS }, null, 2).replaceAll(WORDS_ARRAY, (_all, words: string) => `[${words.split(/,\n\s+/u).join(", ")}]`)}\n`,
  );

/** Bytes as lowercase hex. */
const hexOf = (bytes: ArrayBuffer): string =>
  [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * A file's git blob, as `git hash-object` gives it: SHA-1 over `blob <length>\0` and the bytes, by
 * Web Crypto, so no git is asked (slice-003a2a, implementation 10, tried).
 */
export const gitBlobOf = async (bytes: Uint8Array): Promise<Blob> => {
  const head = new TextEncoder().encode(`blob ${String(bytes.length)}\0`);
  const whole = new Uint8Array(head.length + bytes.length);
  whole.set(head);
  whole.set(bytes, head.length);
  return blobSchema.parse(hexOf(await crypto.subtle.digest("SHA-1", whole)));
};

/** The blob of the labels dalbo ships: what a `rowLabelled` under them names. */
export const defaultLabelsBlob = (): Promise<Blob> =>
  gitBlobOf(new TextEncoder().encode(labelsJson()));
