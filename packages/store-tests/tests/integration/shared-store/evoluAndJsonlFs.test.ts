import { freshStorage } from "#tests/helpers/freshStorage.ts";
import { factStoreContract } from "dalbo-facts/shared-test";

factStoreContract(freshStorage, "evolu and jsonl-fs");
