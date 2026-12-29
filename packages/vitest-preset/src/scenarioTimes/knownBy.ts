import type { z } from "zod";
import { type ScenarioTimed, scenarioKnownBySchema } from "./scenarioTimes.contract.ts";
import type { TestFileText } from "#src/tags/tags.contract.ts";

/** What each scenario of a feature is known by from one run to another (slice-031i, Design 7). */

type KnownBy = ScenarioTimed["scenario"];
type Written = z.input<typeof scenarioKnownBySchema>;

/** A scenario as far as this looks, by cucumber's parser: a row of its examples has a cell a column. */
interface Scenario {
  readonly name: Written;
  readonly tags: readonly { readonly name: Written }[];
  readonly examples: readonly {
    readonly tableBody: readonly { readonly cells: readonly { readonly value: Written }[] }[];
  }[];
}
interface WithScenarios {
  readonly children: readonly { readonly scenario?: Scenario }[];
}
/** quickpickle's `parseGherkin`, handed in: the preset hasn't it. */
export type ParseScenarios = (text: TestFileText) => {
  readonly feature?: {
    readonly children: readonly { readonly scenario?: Scenario; readonly rule?: WithScenarios }[];
  };
};

const ID = "@test-id:";
/** By its id, or by its title where it has none; an example by its own words too, never its number, which a row put in above it moves. */
const knownBy = ({ name, tags, examples }: Scenario): readonly KnownBy[] => {
  const id = tags.find((tag) => tag.name.startsWith(ID));
  const known = id === undefined ? name : id.name.slice(ID.length);
  if (examples.length === 0) return [scenarioKnownBySchema.parse(known)];
  return examples
    .flatMap(({ tableBody }) => tableBody)
    .map(({ cells }) => {
      const words = cells.map(({ value }) => value).join(", ");
      return scenarioKnownBySchema.parse(`${known} (${words})`);
    });
};

/** Every scenario of a feature, one for each example, in the order that quickpickle writes their tests in. */
export const scenariosIn = (text: TestFileText, parse: ParseScenarios): readonly KnownBy[] => {
  const { feature } = parse(text);
  const children = feature === undefined ? [] : feature.children;
  return children
    .flatMap((child) => (child.rule === undefined ? [child] : child.rule.children))
    .flatMap(({ scenario }) => (scenario === undefined ? [] : knownBy(scenario)));
};
