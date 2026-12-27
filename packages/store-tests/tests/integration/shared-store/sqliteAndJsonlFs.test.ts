import { freshStorage } from "../../helpers/freshStorage.ts";
import { factStoreContract } from "dalbo-facts/shared-test";

factStoreContract(freshStorage, "sqlite and jsonl-fs");
