# `dalbo relay`: the Evolu relay

```sh
pnpm dalbo relay [--port 4398]
```

Serves the relay that the Evolu stores sync through, on port 4398 unless told otherwise, until
it's stopped. A command that opens Evolu with no relay running waits up to 5 seconds for one,
then goes on without syncing. A command can name another relay with `--relay <ws url>`.

No contract yet.
