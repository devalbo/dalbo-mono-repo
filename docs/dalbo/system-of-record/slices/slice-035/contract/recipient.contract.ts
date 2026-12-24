import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { agentNameSchema } from "../kinds/brands.ts";

/**
 * Goes in `packages/facts/src/acts/`.
 *
 * Whom a hand-off is for: an agent by its name, or whoever has a role (devalbo, 2026-12-23: "agent by ID vs agent by
 * role/capability"; "that handoff arg should be a parsed, branded type"). Read once, where it comes in, as an argument, an
 * entry's line or a row; past there it's a `HandOffRecipient`, and nothing takes the words apart again.
 */

/** A role, a word of the workspace's own: `reviewer`. Held to the ones there are as it's written, never as it's read. */
export const roleNameSchema = defaultBranded(
  "RoleName",
  z
    .string()
    .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u, "a role is a lowercase word")
    .max(40),
).schema();
export type RoleName = Inferred<typeof roleNameSchema>;

/**
 * As its row keeps it: `cl-rp1`, or `role:reviewer`. No agent's name has a colon, so a third way, as `can:<what>`, is a
 * word more here and no migration.
 */
export const handOffRecipientWordSchema = defaultBranded(
  "HandOffRecipientWord",
  z
    .string()
    .regex(
      /^(?:role:[a-z][a-z0-9]*(?:-[a-z0-9]+)*|[a-z0-9][a-z0-9-]{0,30})$/u,
      "whom it's for is an agent's name, or role:<role>",
    )
    .max(45),
).schema();
export type HandOffRecipientWord = Inferred<typeof handOffRecipientWordSchema>;

/** What the word says. Each way goes through its own schema, so a wrong word is an issue to refuse with, and never thrown. */
const toAgentSchema = z.codec(
  z.string(),
  z.strictObject({ is: z.literal("agent"), agent: agentNameSchema }),
  {
    decode: (agent) => ({ is: "agent" as const, agent }),
    encode: ({ agent }) => agent,
  },
);
const ROLE = "role:";
const toRoleSchema = z.codec(
  z.string().startsWith(ROLE),
  z.strictObject({ is: z.literal("role"), role: roleNameSchema }),
  {
    decode: (word) => ({ is: "role" as const, role: word.slice(ROLE.length) }),
    encode: ({ role }) => `${ROLE}${role}`,
  },
);
export const handOffRecipientSchema = z.union([toRoleSchema, toAgentSchema]);
export type HandOffRecipient = Inferred<typeof handOffRecipientSchema>;
