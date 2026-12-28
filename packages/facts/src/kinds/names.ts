import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import { agentNameSchema, repoNameSchema, timestampSchema } from "./brands.ts";
import { agentKindSchema } from "./lists.ts";

/** Repos and agents, by name (`data/names.md`). */

const IN_A_REPO = { repoId: repoIdSchema, atTime: timestampSchema };

export const NAME_KINDS = {
  repoNamed: z.strictObject({ ...IN_A_REPO, repoName: repoNameSchema }),
  agentAdded: z.strictObject({
    ...IN_A_REPO,
    agentName: agentNameSchema,
    agentKind: agentKindSchema,
  }),
} as const;
