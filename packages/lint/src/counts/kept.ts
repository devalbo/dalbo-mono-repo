import {
  type CheckerWithJson,
  type CheckResult,
  checkResultSchema,
  counted,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { type FileText, fileTextSchema } from "dalbo-facts";
import { z } from "zod";

/** A result that was kept, read by the shape it says it has (slice-023h): one that isn't of it is named, and what's wrong in it. */

export type ResultRead =
  | { readonly is: "read"; readonly result: CheckResult }
  | { readonly is: "wrong"; readonly why: ShownWords };

/** The one format there is. */
const READS = checkResultSchema.shape.format.value;
const formatSchema = z.looseObject({ format: counted("the format a result says it has", z.int()) });

const issueSaid = ({ path, message }: z.core.$ZodIssue) => {
  const at = path.join(".");
  return message.endsWith("received undefined") ? `${at} is missing` : `${at} ${message}`.trim();
};

const jsonSchema = fileTextSchema.transform((text, context): z.input<typeof z.unknown> => {
  try {
    return JSON.parse(text);
  } catch {
    context.addIssue({ code: "custom", message: "it isn't JSON" });
    return z.NEVER;
  }
});

/** What's in `text`, `named` as it's to be said. */
export const resultIn = (text: FileText, named: ShownWords): ResultRead => {
  const wrong = (why: ReturnType<typeof issueSaid>): ResultRead => ({
    is: "wrong",
    why: shownWords(`${named} ${why}`),
  });
  const json = jsonSchema.safeParse(text);
  if (!json.success) return wrong("isn't a check's result: it isn't JSON");
  const format = formatSchema.safeParse(json.data).data?.format ?? READS;
  if (format !== READS) return wrong(`is format ${String(format)}, and this reads format ${READS}`);
  const read = checkResultSchema.safeParse(json.data);
  return read.success
    ? { is: "read", result: read.data }
    : wrong(
        `isn't a check's result: ${read.error.issues.map((issue) => issueSaid(issue)).join("; ")}`,
      );
};

/** A result as it's written: a line a count, so a landing's change to one is a line of its diff. */
export const resultText: CheckerWithJson = ({ counts, ...said }) => {
  const head = JSON.stringify(said).slice(0, -1);
  const rows = counts.map((count) => `\n${JSON.stringify(count)}`).join(",");
  return shownWords(`${head},"counts":[${rows}${rows === "" ? "" : "\n"}]}\n`);
};
