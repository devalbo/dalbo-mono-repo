import { createHash } from "node:crypto";

/** Only keeps a core at work (slice-033c, Design 15): the same small sum, over and over. It ends when whoever started it does. */

const startedBy = process.ppid;
/** Some hundredths of a second's work between two looks at who started it. */
const WORK = Buffer.alloc(16 * 1024 * 1024);

/** Said once it's there, as whoever started it waits for; then kept at it. */
const count = async (): Promise<void> => {
  await new Promise((resolve) => {
    process.stdout.write("counting\n", resolve);
  });
  while (process.ppid === startedBy) createHash("sha256").update(WORK).digest();
};
await count();
