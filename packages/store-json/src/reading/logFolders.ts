import {
  CANDIDATE_KINDS,
  type FactSchema,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type OldRow,
  RUN_KINDS,
} from "dalbo-facts";
import type { FolderOf, KindPlaced, LogFolder } from "./logsNeeded.contract.ts";

/** Which folder of logs a kind's rows are in (slice-070a, Design 1): asked as a row is written, and by every read. */

const isRun = (type: FactTypeName): boolean => Object.hasOwn(RUN_KINDS, type);
const isCandidate = (type: FactTypeName): boolean => Object.hasOwn(CANDIDATE_KINDS, type);

/** A slice's rows in its folder; `agentAdded` in the agents'; runs and candidates in theirs; every other kind in the days'. */
export const folderOf: FolderOf = ({ type, ofASlice }) => {
  if (ofASlice) return "slices";
  if (type === "agentAdded") return "agents";
  if (isRun(type)) return "runs";
  return isCandidate(type) ? "candidates" : "days";
};

/** A kind by its name and schema: its rows are a slice's where the schema has `sliceId`. */
const placedWith = (name: OldRow["type"], { shape }: Pick<FactSchema, "shape">): KindPlaced => ({
  type: factTypeNameSchema.parse(name),
  ofASlice: Object.hasOwn(shape, "sliceId"),
});

/** A kind of `schemas`, as `folderOf` is asked for it. */
export const placedBy = <S extends FactSchemas<S>>(schemas: S, kind: FactType<S>): KindPlaced =>
  placedWith(kind, schemas[kind]);

/** Each kind's folder, by the kind. */
export const foldersOf = <S extends FactSchemas<S>>(
  schemas: S,
): ReadonlyMap<OldRow["type"], LogFolder> =>
  new Map(
    Object.entries<FactSchema>(schemas).map(([name, schema]) => [
      name,
      folderOf(placedWith(name, schema)),
    ]),
  );
