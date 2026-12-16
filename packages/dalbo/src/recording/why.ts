import { type InferValue, object, withDefault } from "@optique/core";
import { flagOf, optionOf } from "../catalog/parsers.ts";
import { agentNameSchema, becauseFreeTextSchema, slikIdSchema } from "../facts/kinds/brands.ts";

/**
 * What every command takes beside its own options (slice-013a, Designs 2, 4 and 13; implementation,
 * chosen 14 and 18, Answered 3): why it was run, the message that prompted it, who asked for it,
 * and whether its output is kept. Each is kept on the run's `commandRan`, and none changes what the
 * command does or prints. Each command's options are merged with these where it's declared
 * (`merge(own, WHY)`, Optique's shared options), and `recorded` takes no command without them.
 */
export const WHY = object({
  because: withDefault(
    optionOf("because", becauseFreeTextSchema, "TEXT", becauseFreeTextSchema.parse("a reason")),
    null,
  ),
  promptedBy: withDefault(
    optionOf("prompted-by", slikIdSchema, "SLIK", slikIdSchema.parse("0000000000000000000000")),
    null,
  ),
  askedBy: withDefault(
    optionOf("asked-by", agentNameSchema, "AGENT", agentNameSchema.parse("devalbo")),
    null,
  ),
  keepOutput: withDefault(flagOf("keep-output"), false),
});

/** The four as read: each given, or null (`keepOutput` false) when it wasn't. */
export type Why = InferValue<typeof WHY>;
