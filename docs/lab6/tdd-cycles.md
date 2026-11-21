# Registration TDD cycle evidence

The handout calls for one commit per registration rule. Each cycle was run in this order: write one test, run it and observe the expected failure, add the smallest implementation, rerun the suite green, refactor, and rerun green before committing the completed cycle.

| Cycle | Red test | Green change | Refactor / final check |
|---|---|---|---|
| 1 | Registering a course failed at collection: `RegistrationError` was not implemented. | Add `Student`, course storage, and `total_hours`; 1 test passed. | Commit `c958748` — `test: cycle 1 register a course and total its hours`. |
| 2 | The 18-hour test failed: the attempted registration did not raise. | Add `MAX_HOURS` and reject before changing state; 2 tests passed. | The test confirms the student remains at 15 hours. Commit `ddd8610`. |
| 3 | The duplicate test failed: registering the same course did not raise. | Reject an existing course code; 3 tests passed. | The test confirms duplicate registration leaves the total unchanged. Commit `cfb92c9`. |
| 4 | The drop test failed with `AttributeError`: `Student.drop` did not exist. | Remove the course entry; 4 tests passed. | `total_hours` stays derived from the course map. Commit `0ffb737`. |
| 5 | Dropping an absent course failed with `KeyError`, not the domain error. | Raise `RegistrationError` with a useful message; 5 tests passed. | Coverage is 19/19 statements (100%). Commit `f416f0c`. |

Each rule has one `test: cycle N ...` commit, following the handout's one-commit-per-cycle requirement. The separate `chore` commit is only the initial scaffold. The full commit sequence is visible with `git log --oneline`; checks can be reproduced using the commands in `README.md`.
