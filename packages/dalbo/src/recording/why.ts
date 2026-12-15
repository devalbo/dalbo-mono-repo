import { flag, type InferValue, object, withDefault } from "@optique/core";
import { option, value } from "../cli/args.ts";
import { agentNameSchema, becauseFreeTextSchema, slikIdSchema } from "../facts/kinds/brands.ts";
import { safe } from "./marks.ts";

/**
 * What every command takes beside its own options (slice-013a, Designs 2, 4 and 13; implementation,
 * chosen 14 and 18, Answered 3): why it was run, the message that prompted it, who asked for it,
 * and whether its output is kept. Each is kept on the run's `commandRan`, and none changes what the
 * command does or prints. Each command's options are merged with these where it's declared
 * (`merge(own, WHY)`, Optique's shared options), and `recorded` takes no command without them.
 */
export const WHY = object({
  because: withDefault(
    safe(
      option(
        "--because",
        value(becauseFreeTextSchema, "TEXT", becauseFreeTextSchema.parse("a reason")),
      ),
    ),
    null,
  ),
  promptedBy: withDefault(
    safe(
      option(
        "--prompted-by",
        value(slikIdSchema, "SLIK", slikIdSchema.parse("0000000000000000000000")),
      ),
    ),
    null,
  ),
  askedBy: withDefault(
    safe(option("--asked-by", value(agentNameSchema, "AGENT", agentNameSchema.parse("devalbo")))),
    null,
  ),
  keepOutput: withDefault(safe(flag("--keep-output")), false),
});

/** The four as read: each given, or null (`keepOutput` false) when it wasn't. */
export type Why = InferValue<typeof WHY>;
