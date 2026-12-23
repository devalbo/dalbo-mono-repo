import { freshStorage } from "../../../helpers/shared-store/freshStorage.ts";
import { factStoreContract } from "dalbo-facts/shared-test";

factStoreContract(freshStorage, "sqlite and jsonl-fs");
