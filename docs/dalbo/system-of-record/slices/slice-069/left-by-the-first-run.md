# The 30 faults StrykerJS left, to be sorted

At `4beec8252c860eb8c8c70a0bd3c63f07f62e0a6b`, on slice-069's four files, by the unit tests. No sorting is in here: cl-vk7's is in `trial.md`, so sort these before opening it.

Each is one of three: **a gap,** where a test should fail and none does; **changes nothing** anybody could see; or **can't happen,** by its types.

1. `src/node/rows.ts:34:81`

   ```text
   - { cause: error }
   + {}
   ```

2. `src/node/rows.ts:60:25`

   ```text
   - "changes"
   + ""
   ```

3. `src/node/rows.ts:65:25`

   ```text
   - "record_format"
   + ""
   ```

4. `src/node/rows.ts:76:23`

   ```text
   - "order by worker"
   + ""
   ```

5. `src/node/rows.ts:84:13`

   ```text
   - suites: allSuites .filter((suite) => suite.run === run.id)
   + allSuites
   ```

6. `src/node/rows.ts:85:26`

   ```text
   - suite.run === run.id
   + true
   ```

7. `src/node/rows.ts:96:3`

   ```text
   - rowsOf(connection, file, { table: "suites", schema: SHARED_TABLES.suites, which: shownWords("where endedAt is not null order by asked"), }).filter((suite) => suite.run === run);
   + rowsOf(connection, file, { table: "suites", schema: SHARED_TABLES.suites, which: shownWords("where endedAt is not null order by asked") })
   ```

8. `src/node/rows.ts:100:24`

   ```text
   - suite.run === run
   + true
   ```

9. `src/open/progress.ts:33:55`

   ```text
   - doing === null
   + false
   ```

10. `src/open/progress.ts:33:72`

```text
- []
+ ["Stryker was here"]
```

11. `src/open/progress.ts:35:45`

```text
- doing === null
+ false
```

12. `src/open/progress.ts:40:54`

```text
- doing === null
+ false
```

13. `src/open/progress.ts:46:84`

```text
- ", "
+ ""
```

14. `src/open/progress.ts:66:71`

```text
- "busy"
+ ""
```

15. `src/open/progress.ts:94:7`

```text
- ticks.clear();
+ ;
```

16. `src/open/suiteStarting.ts:76:31`

```text
- one.asked - other.asked
+ one.asked + other.asked
```

17. `src/open/suiteStarting.ts:76:15`

```text
- (one, other) => one.asked - other.asked
+ () => undefined
```

18. `src/open/suiteStarting.ts:106:65`

```text
- { suite }
+ {}
```

19. `src/open/suiteStarting.ts:111:56`

```text
- []
+ ["Stryker was here"]
```

20. `src/open/suiteStarting.ts:163:3`

```text
- needs.life.clearDead();
+ ;
```

21. `src/open/watching.ts:37:44`

```text
- []
+ ["Stryker was here"]
```

22. `src/open/watching.ts:44:15`

```text
- () => seen().every((each) => each.looks < made())
+ () => undefined
```

23. `src/open/watching.ts:44:34`

```text
- (each) => each.looks < made()
+ () => undefined
```

24. `src/open/watching.ts:44:44`

```text
- each.looks < made()
+ false
```

25. `src/open/watching.ts:46:11`

```text
- me !== null
+ true
```

26. `src/open/watching.ts:46:11`

```text
- me !== null
+ false
```

27. `src/open/watching.ts:46:11`

```text
- me !== null
+ me === null
```

28. `src/open/watching.ts:46:24`

```text
- life.keep(me);
+ ;
```

29. `src/open/watching.ts:48:22`

```text
- life.living().filter(({ id }) => id !== me)
+ life.living()
```

30. `src/open/watching.ts:48:55`

```text
- id !== me
+ true
```
