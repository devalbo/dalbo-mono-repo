import { statSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import type { ChecksNotSeen } from "#src/checksNow.contract.ts";
import type { FolderPath } from "#src/node/places.ts";

/** Reading a file, where not being able to is an answer (slice-046f1, Design 1). */

export type NotRead = Extract<ChecksNotSeen, { readonly is: "unreadable" }>;
export interface WasRead<Read> {
  readonly is: "read";
  readonly read: Read;
}

/** What `work` reads of `file`, or why it can't: the file is named once, by its own field. */
export const tried = <Read>(file: FolderPath, work: () => Read): WasRead<Read> | NotRead => {
  try {
    return { is: "read", read: work() };
  } catch (error) {
    const { message } = z.instanceof(Error).parse(error);
    const why = shownWords(message.replace(`${file} `, ""));
    return { is: "unreadable", file: shownWords(file), why };
  }
};

/** Whether it's there; one in a folder that can't be looked in can't be told. */
export const triedThere = (file: FolderPath): WasRead<boolean> | NotRead =>
  tried(file, () => statSync(file, { throwIfNoEntry: false }) !== undefined);
