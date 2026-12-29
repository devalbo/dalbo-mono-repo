import { After, setWorldConstructor } from "quickpickle";
import { type Told, StoreWorld } from "#tests/helpers/owed/scene.ts";

/** The world of what every store owes, tests/features; its steps are the files in `owed/`, all of them given by vitest.integration.config.ts (slice-062d). */

setWorldConstructor(StoreWorld);

/** Whoever has a store open lets it go, another dalbo too, before its folder is. */
After(({ scene }: Told) => scene.closes());
