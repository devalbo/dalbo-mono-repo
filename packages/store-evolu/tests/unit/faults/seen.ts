import type { UnknownError } from "@evolu/common";

/** What Evolu throws for a write to a file that can only be read, as it was seen: a plain object, SQLite's number under it (slice-033d, Design 3). */
export const READ_ONLY: UnknownError = {
  type: "UnknownError",
  error: { message: "attempt to write a readonly database", cause: { extendedCode: 1544 } },
};
