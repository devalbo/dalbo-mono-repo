import type { z } from "zod";

/**
 * A codemod's arguments, `--name value` pairs, read by `schema`: a flag with no value, a value with
 * no flag, or one the schema refuses throws, so a codemod never runs on a guess.
 */
const argsOf = <S extends z.ZodType>(schema: S, argv: readonly string[]): z.output<S> => {
  const pairs: [string, string][] = [];
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (flag === undefined || !flag.startsWith("--") || value === undefined) {
      throw new Error(`arguments are --name value pairs, and ${String(flag)} isn't one`);
    }
    pairs.push([flag.slice(2), value]);
  }
  return schema.parse(Object.fromEntries(pairs));
};

export { argsOf };
