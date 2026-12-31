import type { z } from "zod";
import type { csvTextSchema } from "#src/facts/export/csv.ts";
import type { DalboFacts, FactType } from "dalbo-facts";
import { columnsOf } from "#src/commands/store/export.ts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { CLANKER } from "#tests/helpers/sliceCommands.ts";

/** A file's text, or a cell of one, before anything has read it. */
type Text = z.input<typeof csvTextSchema>;

const head = (type: FactType<DalboFacts>): Text => `${columnsOf(type).join(",")}\r\n`;

const { type: _type, ...slice } = sliceAddedFact({});

const SLICE_ID = idOf(sliceAddedFact({}), CLANKER);

/** A slice's row in its file, with `fields` over its own. */
const sliceLineWith = (author: Text, fields: Readonly<Record<PropertyKey, Text>>, id: Text): Text =>
  `${head("sliceAdded")}${id},${author},${Object.values({ ...slice, parentSliceId: "", ...fields }).join(",")}\r\n`;

const sliceLine = (author: Text): Text => sliceLineWith(author, {}, SLICE_ID);

export { type Text, head, SLICE_ID, sliceLineWith, sliceLine };
