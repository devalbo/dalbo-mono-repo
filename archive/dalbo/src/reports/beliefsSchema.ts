import { z } from "zod";

/** The beliefs report's shape (design/014), apart from schema.ts so each file stays short. */

const count = z.number().int().nonnegative();
const ms = z.number().int().nonnegative();
const at = z.string();

/** What has happened since a belief was stated: evidence to weigh, not a verdict (design/014). */
const evidence = z.strictObject({
  /** Its dependencies that moved: `branch:x moved abc → def`, `slot:port:4321 released by …`. */
  moved: z.array(z.string()),
  /** Other beliefs in its section set or dropped since. */
  related: z.array(z.string()),
  runs: count,
  /** How the latest run since ended, `unfinished`, or null for none. */
  lastRun: z.string().nullable(),
  merges: count,
  handOffs: count,
  agentChanges: count,
});

/** The beliefs held now, by section, each with its observation and what has happened since. */
export const beliefsData = z.strictObject({
  /** When the newest belief was stated: how fresh the whole picture is. */
  newest: at.nullable(),
  byConfidence: z.array(z.strictObject({ confidence: z.string(), count })),
  /** Each clanker's own beliefs: a belief is the clanker's that signed it. */
  clankers: z.array(
    z.strictObject({
      clanker: z.string().nullable(),
      /** Its profile in the repo: what it's for, its areas of concern, its roles. */
      profile: z
        .strictObject({
          purpose: z.string(),
          areas: z.array(z.string()),
          roles: z.array(z.string()),
        })
        .nullable(),
      sections: z.array(
        z.strictObject({
          section: z.string().nullable(),
          beliefs: z.array(
            z.strictObject({
              key: z.string(),
              statement: z.string(),
              confidence: z.string(),
              at,
              ageMs: ms,
              checked: z.string().nullable(),
              seen: z.string().nullable(),
              /** What it rests on, pinned (`branch:x@abc`); empty when it names nothing. */
              depends: z.array(z.string()),
              evidence,
            }),
          ),
        }),
      ),
    }),
  ),
});
