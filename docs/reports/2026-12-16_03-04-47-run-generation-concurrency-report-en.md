# Run generation and randomization technical report

Created: 2026-12-16 03:04:47 CET

Status: implemented and locally verified

## Summary

Generation rollover is now serialized by PostgreSQL instead of an in-memory application lock. When several players submit to the same run and generation concurrently, exactly one transaction can advance the generation. Only the first configured number of eligible tips is used; additional or stale tips are still saved successfully but do not influence evolution.

Question ordering now uses an unbiased Fisher-Yates shuffle, correct answers are validated before import, and the mathematical and concurrency behavior has focused regression coverage.

## Generation rollover

### Implemented transaction flow

Each submission runs in one SQL transaction:

1. The submitted tip is inserted.
2. Unanswered, known-answer, and zero-value submissions finish without taking the rollover lock.
3. An eligible submission tries to lock the matching enabled run and submitted generation with `SELECT ... FOR UPDATE`.
4. If another transaction has already advanced the run, no matching row remains. The tip is committed, but no generation work is performed.
5. The lock winner reads eligible tips in deterministic `created_at, id` order with a limit equal to `tipsPerGeneration`.
6. If fewer than N eligible tips exist, the transaction finishes without advancing.
7. At N tips, the run is advanced once, or disabled when its maximum generation has been completed.
8. The generation snapshot is written in the same transaction.

PostgreSQL does not expose another transaction's uncommitted insert. Therefore, if the threshold is four and several submissions arrive together, the lock winner uses at most the first four visible eligible tips. Waiting submissions observe the advanced generation and cannot overwrite it.

### Player-facing behavior

- Every valid submission is saved, including submissions carrying a generation that became stale while waiting.
- Extra tips remain available in raw/exported data under the generation the player actually saw.
- Extra tips do not alter an already-created next generation.
- Concurrent rollover is a short database wait, not a conflict returned to the player.
- Zero-value, unanswered, and known-answer submissions do not wait for the rollover lock.
- Score updates continue after the tip transaction as before.

### Eligibility

A tip can influence evolution only when:

- its value is not zero;
- `answered` is not false;
- `knewAnswer` is not true;
- its submitted generation is still the run's current generation.

### Removed process-local lock

`RunLock` and its server/context wiring were deleted. It could coordinate only requests handled by one Node.js process and had a check-before-lock race. The PostgreSQL row lock works across concurrent requests and across application instances.

## Survivor selection and snapshots

- Survivor fitness remains `abs(log(tip / correctAnswer))`. This keeps multiplicative symmetry: half and double the correct answer are equally distant.
- Selection uses exactly the first N eligible tips returned by the transactional query.
- The configured fraction of the least-fit tips is removed.
- The biased random sort after selection was removed. Display-time sampling already performs an unbiased partial Fisher-Yates shuffle.
- The generation-1 snapshot now stores the run's full locked `previous_tips` population. Previously it stored only the final player's displayed subset.

### Participant-level tip exposure and scientific interpretation

Survivor selection and participant exposure are separate operations:

1. At generation rollover, fitness determines which tips survive. For evolved generations, the stored survivor array is ordered from the smallest to the largest logarithmic distance from the correct answer. The artificial initial population retains its own deterministic numeric ordering.
2. When a participant receives a question, `getNextQuestion` passes the complete stored survivor population to `selectPreviousTipsToDisplay`.
3. `selectPreviousTipsToDisplay` copies the population and performs only the first K steps of Fisher-Yates, where K is `numTipsToShow`.
4. The first K shuffled values are returned to the participant. Sampling is without replacement, and their left-to-right/display order is randomized at the same time.
5. When the participant submits an answer, the exact ordered array that participant saw is stored in that tip row's `previous_tips` field.

For N distinct survivors and K displayed positions, every possible ordered sample has probability:

```text
1 / (N × (N - 1) × ... × (N - K + 1))
```

For example, if the stored survivors are `[100, 105, 90, 130]` and two tips are shown, one participant may see `[130, 100]`, while another may see `[90, 105]`. If all four are shown, every participant receives all four but in an independently randomized order. If zero tips are configured, no previous-tip element is shown.

The removed `.sort(() => Math.random() - 0.5)` acted on the stored survivor array before any participant was selected. JavaScript does not guarantee that a random comparator produces every permutation with equal probability, so that stored order was biased. It was nevertheless redundant for participant exposure: partial Fisher-Yates samples uniformly from any starting order. Removing the earlier sort therefore does not change the intended probability that a participant sees a survivor or a display position; it removes a misleading and statistically biased intermediate randomization.

For scientific analysis:

- Use each submitted tip row's `previous_tips` array to reconstruct exactly which values the participant saw and in which display order.
- Do not interpret array positions in `run.previous_tips` or generation snapshots as participant exposure order or as an independently randomized rank.
- For newly created evolved generations, snapshot order represents fitness order. Initial artificial populations have their existing numeric order.
- Historical snapshots created before this change may contain the old biased intermediate ordering. This does not imply biased participant exposure in the reviewed production path, because `getNextQuestion` subsequently applied partial Fisher-Yates before presentation.
- Any future UI or export that presents the stored run/snapshot population directly must call the same display sampler; otherwise it would expose the internal order rather than randomized participant-level order.

## Randomization

Question and questionnaire bundles no longer use `.sort(() => Math.random() - 0.5)`. Each question group is copied and shuffled with Fisher-Yates, so:

- every ordering is sampled without the sort-comparator bias;
- initial questions still remain before regular questions;
- caller-owned arrays are not mutated.

The existing displayed-tip sampler was retained because it already performs an unbiased partial Fisher-Yates sample without replacement.

## Correct-answer validation

Question import now rejects missing, non-numeric, zero, negative, and non-finite correct answers with the spreadsheet row number. Import failures are propagated instead of being logged and silently converted to an empty successful import.

An unused second Google Sheets request was removed.

The initial-generation function now throws for a non-positive or non-finite correct answer/start instead of silently returning a population filled with `1`.

## Initial-generation mathematics

The statistical model itself was not changed:

- run-size, selection-pressure, displayed-tip, and maximum-generation probabilities are unchanged;
- artificial populations still use a log-scale centre of `correct / 3` or `correct * 3`;
- log-scale population standard deviations remain `0.1`, `0.2`, and `0.4`;
- generated artificial tips are still rounded to integers;
- every sample is still standardized to an almost exact log mean and population standard deviation.

The stale source comment was updated to list the actual `0.1`, `0.2`, and `0.4` values.

## Tests added

Focused tests now cover:

- run configuration groups and first-run generation counts;
- initial survivor count and logarithmic input validation;
- multiplicatively symmetric survivor selection;
- unbiased question-group shuffling without input mutation;
- displayed-tip sampling without replacement or input mutation;
- three simultaneous submissions at a four-tip threshold;
- successful saving of all simultaneous tips;
- one and only one generation advance;
- exclusion of tips five and six from evolution;
- use of the full initial population in the generation snapshot;
- positive decimal question import and invalid-answer rejection.

## Verification performed

- `yarn types`: passed.
- Full Jest suite: 15 suites and 56 tests passed.
- `yarn build`: client and server builds succeeded.
- The build reported existing-style warnings about the outdated Browserslist database and large client bundle; it produced no build error.

A follow-up test used the live PostgreSQL server with an isolated temporary schema. One hundred concurrent tester-shaped submissions all succeeded, advanced exactly once, saved all excess tips, and left the production counts unchanged. The full method, results, safety boundary, and scientific interpretation are recorded in [the live database fleet report](./2026-12-16_03-39-39-live-database-generation-fleet-test-en.md).

## Deployment and operational notes

- No database schema migration is required.
- All application instances should be updated together. An old instance still running the former in-memory rollover code does not provide the new guarantee during a mixed-version deployment.
- Historical duplicate snapshots or oversized generations are not modified.
- Extra stale tips are intentionally retained as raw observations and intentionally excluded from evolution.
- A real database failure can still fail a submission; this change prevents concurrency from being the source of such a failure.

## Files changed

- `src/server/model/question.ts`
- `src/server/io/utils.ts`
- `src/server/io/googleSheets.ts`
- `src/helpers/generateQuestionBundle.ts`
- `src/server/index.tsx`
- `src/server/schema/context.ts`
- `src/server/io/index.ts`
- deleted `src/server/io/RunLock.ts`
- focused tests beside the affected helpers, IO, and model code
