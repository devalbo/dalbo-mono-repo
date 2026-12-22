import { Given, Then, When } from "quickpickle";
import { notBuilt } from "dalbo-brands";
import { CHECKPOINT_SENTENCES } from "../../../../src/commits/checkpointWords.contract.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";

/**
 * slice-033b's step sentences, stubbed at design: each reads its words into the contract's data, by the contract's own
 * sentence, then stops. What each means is in the slice's `contract.md`; the body is the verifier's, written in place.
 */

const said = CHECKPOINT_SENTENCES;

Given(said.branch.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.branch.say(said.branch.captured(words))),
);
Given(said.merging.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.merging.say(said.merging.captured(words))),
);
Given(said.file.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.file.say(said.file.captured(words))),
);
Given(said.busy.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.busy.say(said.busy.captured(words))),
);
Given(said.hook.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.hook.say(said.hook.captured(words))),
);
Given(said.between.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.between.say(said.between.captured(words))),
);
Given(said.added.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.added.say(said.added.captured(words))),
);
When(said.heldPartway.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.heldPartway.say(said.heldPartway.captured(words))),
);
Then(said.holds.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.holds.say(said.holds.captured(words))),
);
Then(said.holdsNothing.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.holdsNothing.say(said.holdsNothing.captured(words))),
);
Then(said.made.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.made.say(said.made.captured(words))),
);
Then(said.notMade.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.notMade.say(said.notMade.captured(words))),
);
Then(said.inCommit.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.inCommit.say(said.inCommit.captured(words))),
);
Then(said.whole.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.whole.say(said.whole.captured(words))),
);
Then(said.unstaged.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.unstaged.say(said.unstaged.captured(words))),
);
Then(said.stillStaged.pattern, (_world: Scenario, ...words: string[]) =>
  notBuilt(said.stillStaged.say(said.stillStaged.captured(words))),
);
