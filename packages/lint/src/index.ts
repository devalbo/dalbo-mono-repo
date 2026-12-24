/** dalbo-lint: checks of dalbo's own that the lint finds and a list judges (slice-023a). */
export {
  smellSchema,
  codeSmellsListSchema,
  codeSmellsDailySchema,
} from "./codeSmells/codeSmells.contract.ts";
export type {
  CodeSmellsDaily,
  CodeSmellsList,
  Smell,
  SmellRow,
} from "./codeSmells/codeSmells.contract.ts";
