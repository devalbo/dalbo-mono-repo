import { factOfSchema, FACTS } from "dalbo-facts";

/** Any of dalbo's facts, by its type: a stored row's fields made a fact again, to keep it elsewhere. */
export const ANY_FACT = factOfSchema(FACTS);
