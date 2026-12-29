import type { Readable } from "node:stream";
import { type FileText, fileTextSchema } from "dalbo-facts";

/** All that's been said on `stream` so far: a character that's cut between two chunks of it is still whole. */
export const saidOn = (stream: Readable): (() => FileText) => {
  const said: FileText[] = [];
  stream.setEncoding("utf8").on("data", (chunk) => {
    said.push(fileTextSchema.parse(chunk));
  });
  return () => fileTextSchema.parse(said.join(""));
};
