import { sharedDalboFolder } from "dalbo-shared-dalbo-folder";
import { LOOKING, tidiedLines } from "#src/pool/tidied.ts";

/** `pnpm workers:tidy` (slice-031h2): ends the suites that have stopped, on this computer, and says whose they were. */

process.stdout.write(`${LOOKING}\n`);
for (const line of tidiedLines(sharedDalboFolder().tidyAbandoned()))
  process.stdout.write(`${line}\n`);
