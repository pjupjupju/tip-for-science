# Live database generation fleet test

Test date: 16 December 2026 03:38–03:39 Europe/Prague  
Result: passed

## Scope and safety boundary

The current PostgreSQL state was audited before the load test because existing runs and generations were created by both the old and current application code.

The concurrency test used the live PostgreSQL server and the real `run`, `tip`, and `generation` table definitions. It created an isolated temporary schema, copied one existing run into it, executed the current `createQuestionTip` implementation, and dropped the schema afterward. The production `public.run`, `public.tip`, and `public.generation` tables were not test targets.

AWS login returned HTTP 400, so the DynamoDB tester records could not be enumerated. With approval to continue at the PostgreSQL boundary, the fleet used 100 isolated identities named `tester1@tipforscience.org` through `tester100@tipforscience.org`. No real account, password, bundle, score, or progress record was changed.

This is an end-to-end test of the PostgreSQL submission and generation-rollover transaction. It is not a browser, GraphQL authentication, DynamoDB score, or network-proxy test.

## Production state before the test

- Runs: 172 total, 171 enabled.
- Generation snapshots: 99.
- Tips: 1,505.
- Enabled runs already at or above their rollover threshold: 0.
- Duplicate `(run_id, generation)` snapshots: 0.
- Non-contiguous run-number sequences: 0.
- Runs with a strategy outside the configured strategy domain: 0.
- Oversized historical generations: 0 in the earlier full audit.

The existing state therefore contained no evidence of an old-code double rollover, skipped run number, stalled generation, or invalid run strategy.

## Fleet scenario

The isolated run copied production run `01KF2Z9PAHD18E6CYTXZH464WH` with this strategy:

- current generation: 2;
- tips per generation: 12;
- selection pressure: 0;
- tips shown: 4;
- maximum generations: 3.

Eleven eligible seed tips were inserted first. One hundred tester-shaped users then submitted eligible tips concurrently. The requests were started together and queued through two database connections, which is enough to produce real overlap and contention on the same PostgreSQL row while avoiding artificial pool exhaustion.

## Observed result

- Successful submissions: 100 of 100.
- Rejected submissions or thrown errors: 0.
- Fleet execution time: 7,035 ms.
- Total isolated tips after the run: 111.
- Tips admitted to the generation calculation: exactly the first 12 by `(created_at, id)`.
- Excess tips saved but excluded from the generation calculation: 99.
- Generation transitions: exactly one, from 2 to 3.
- Snapshots created for generation 3: exactly one.
- Unexpected runs created: 0.
- Production counts before and after: unchanged at 172 runs, 99 snapshots, and 1,505 tips.
- Temporary test schemas remaining after cleanup: 0.

Every concurrent submitter completed normally. The first transaction that obtained the run-row lock and completed the required population advanced the run. Later transactions saved their tip, then found that the run was no longer enabled at their submitted generation and returned without another transition. This is the intended seamless stale/excess-submission behavior.

## What this establishes

For the tested PostgreSQL path, simultaneous submissions cannot advance the same run generation twice. Only a deterministic prefix of the eligible submissions influences selection, while later submissions are retained as observations. The transaction does not call run creation, and the production run count remained unchanged.

From a scientific-data perspective, the generation population is therefore defined as the first `tipsPerGeneration` eligible rows ordered by database timestamp and tip ID. Arrival near the cutoff affects inclusion; fitness does not decide admission. Fitness selection is applied only after that fixed population has been admitted. Excess rows remain exportable but must not be analysed as members of the population that generated the next generation.

## Harness findings and corrections

Several preliminary harness runs were invalid and were not treated as application results:

- synthetic decimal tips were rejected because the live `tip.tip` column is `bigint`; the final fleet used rounded integers;
- the harness initially omitted `time_limit`; the live column is required and all 150 questions and 1,505 production tips currently use `20`, so the final fleet copied the real value;
- a non-CI Razzle invocation remained in watch mode, repeated the test, and exhausted database connections. The exact local process was stopped, its exact temporary schemas were dropped, and the final run used `CI=true` with a two-connection pool.

No application behavior was changed as a result of these harness-only issues.

## Reproducibility

The guarded test is `src/server/model/question.live.test.ts`. It runs only when `LIVE_GENERATION_TEST=true` and otherwise remains skipped in the normal test suite. It creates a uniquely named `generation_fleet_test_<timestamp>` schema and removes it in `finally`.

The separate read-only audit is `migrations/audit_generation_live.ts`.

## Remaining limitations

- Actual DynamoDB tester accounts were not used because AWS authentication failed; tester-shaped isolated PostgreSQL identities were used instead.
- Browser behavior, GraphQL authentication, DynamoDB score/progress updates, deployment proxy timeouts, and multiple deployed application instances were not exercised.
- The application PostgreSQL client currently uses its library default pool size. This test deliberately bounded its own pool to two connections and therefore does not measure production connection-pool capacity.
- PostgreSQL declares `time_limit` required while the TypeScript input type still marks it optional. Current live data is internally consistent, but the type should eventually be aligned with the schema.

