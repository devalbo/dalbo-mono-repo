import { Given, Then } from "quickpickle";
import { notBuilt } from "dalbo-brands";
import { LOCK_SENTENCES } from "../../../../src/recording/usage/lockWords.contract.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";

/**
 * slice-033a's step sentences, stubbed at design: each reads its words into the contract's data, by the contract's own
 * sentence, then stops. What each means is in the slice's `contract.md`; the body is the verifier's, written in place.
 */

const said = LOCK_SENTENCES;

Given(said.older.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.older.say(said.older.captured(words))),
);
Then(said.listed.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.listed.say(said.listed.captured(words))),
);
Then(said.listedAlone.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.listedAlone.say(said.listedAlone.captured(words))),
);
Then(said.notListed.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.notListed.say(said.notListed.captured(words))),
);
Then(said.refused.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.refused.say(said.refused.captured(words))),
);
Then(said.asBefore.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.asBefore.say(said.asBefore.captured(words))),
);
Then(said.noHold.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.noHold.say(said.noHold.captured(words))),
);
Then(said.timed.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.timed.say(said.timed.captured(words))),
);
Then(said.kept.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.kept.say(said.kept.captured(words))),
);
