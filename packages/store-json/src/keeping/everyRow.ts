import { type FactSchemas, lockedOver } from "dalbo-facts";
import type { EveryRow } from "dalbo-store-interface";
import { looksIn } from "#src/jsonLook.ts";
import { readingAll } from "#src/reading/logsRead.ts";
import { journalFinished } from "#src/writing/jsonWrite.ts";
import type { Kept } from "./storeGiven.ts";

/** Every row, opened for nobody, from every log, so a bad line in any refuses it (slice-070a): a stopped write's journal is finished under the lock before any's read. */
export const everyRowOf = <S extends FactSchemas<S>>({
  schemas,
  ports,
  files,
  folder,
  held,
}: Kept<S>): Promise<EveryRow<S>> => {
  const { ops } = ports;
  const { locking } = lockedOver({ ...ports, folder, held });
  const halfWritten = async () => {
    const journal = await ops.read(files.journal);
    return journal !== null;
  };
  const finished = async () => {
    await ports.stillCurrent();
    await journalFinished(ops, files);
  };
  const readAll = readingAll(ops, files, schemas, ports.said);
  const looks = { halfWritten, replay: () => locking(finished) };
  const everyLog = async () => {
    const { rows } = await readAll();
    return rows;
  };
  const { list } = looksIn({ schemas, holding: everyLog }, looks);
  return Promise.resolve({ list, [Symbol.asyncDispose]: () => Promise.resolve() });
};
