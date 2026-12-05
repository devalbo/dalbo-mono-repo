import { z } from "zod";
import { agentSchema } from "./coordSchema.ts";

/**
 * Slots and locks: a resource has so many slots (one makes it a lock, a mutex), and an agent claims
 * one, waits for one, and releases it. Claims are facts like any other, so who held what, and when,
 * stays on record; a claim ends when it's released, when its process (on its machine) is gone, or
 * when its lease runs out, so a crashed agent never holds a slot for good.
 *
 * A claim is only safe where the store can lock against other writers while it looks and writes:
 * the machine's SQLite store. The slot commands use it whatever `--store` says.
 */
const text = z.string().min(1);
const at = z.iso.datetime();
const count = z.number().int().nonnegative();

/** A resource's slots: defined again to change them. A resource never defined is a lock (one slot). */
const resource = z.strictObject({
  resource: text,
  slots: z.number().int().min(1),
  note: text.nullable(),
  at,
});

/**
 * A slot held: by an agent, on a machine, for a process (`pid`, null when the claim isn't tied to
 * one) or until `expires` (null for no lease). `waited` names the `waiting` it ended, if it waited.
 */
const claim = z.strictObject({
  resource: text,
  holder: agentSchema,
  machine: text,
  pid: count.nullable(),
  expires: at.nullable(),
  waited: text.nullable(),
  note: text.nullable(),
  at,
});

/** An agent waiting for a slot, in line: it gives up when its process is gone or `expires` passes. */
const waiting = z.strictObject({
  resource: text,
  holder: agentSchema,
  machine: text,
  pid: count.nullable(),
  expires: at.nullable(),
  at,
});

/** A claim given back; or a place in line given up (`claim` names the `waiting`), when a wait timed out. */
const release = z.strictObject({
  claim: text,
  by: agentSchema,
  at,
});

/** A leased claim's lease moved: it now ends at `expires`. The latest renewal's time holds. */
const renewal = z.strictObject({
  claim: text,
  by: agentSchema,
  expires: at,
  at,
});

export const SLOT_SCHEMAS = { resource, claim, waiting, release, renewal } as const;
