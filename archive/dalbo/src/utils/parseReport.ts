import type { z } from "zod";

/** Parses a tool's JSON report; a report that doesn't match is the tool changing under us: throw. */
export const parseReport = <T>(schema: z.ZodType<T>, text: string, what: string): T => {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    throw new Error(`dalbo: ${what} is not JSON`, { cause: error });
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new Error(`dalbo: ${what} has an unexpected shape: ${parsed.error.message}`);
  }
  return parsed.data;
};
