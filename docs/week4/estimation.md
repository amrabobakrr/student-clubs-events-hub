# Estimation approach

## Scale and method

The team will estimate relatively using Planning Poker and the Fibonacci sequence: **1, 2, 3, 5, 8, 13**. Points represent a team's combined view of effort, complexity and uncertainty; they are not hours. Stories at 13 points or more should be split before Sprint Planning.

For each story, the Product Owner reads the user value and acceptance criteria. Each developer selects a card privately; the team reveals together, discusses the highest and lowest estimates, then votes again. If the team cannot converge after three rounds, clarify or split the story rather than average incompatible guesses.

## Candidate backlog estimates

The points in [stories.md](stories.md) are a **draft baseline** prepared from the story scope, not a claim that the team held Planning Poker. The three developers should review and agree the numbers in Jira. This follows the lecture's relative-estimation guidance and avoids converting points into hours.

| Story range | Points | Reasoning |
|---|---:|---|
| HUB-01, HUB-03, HUB-04, HUB-06, HUB-09, HUB-10 | 3 each | A bounded user flow with a few validation, role or state cases. |
| HUB-02, HUB-05, HUB-11, HUB-12 | 2 each | A small read/filter/display slice with limited state changes. |
| HUB-07, HUB-14, HUB-15 | 3 each | A bounded flow with duplicate or eligibility/timing edge cases. |
| HUB-08, HUB-13 | 5 each | More coordination around ordering, repeat requests or attendance state; rule-focused tests are needed. |
| HUB-16, HUB-17 | 2 each | Small session end and signed-out confirmation flows with clear recovery behavior. |
| HUB-18 | 3 | A bounded credential check and role-scoped session flow with invalid-login handling. |
| HUB-19 | 5 | Persistent account creation, uniqueness checks, password hashing and automatic sign-in. |

**Total:** 57 points. **Must scope:** 42 points (HUB-01–HUB-10 and HUB-16–HUB-19). **Should:** 4 points (HUB-11–HUB-12). **Could/stretch:** 11 points (HUB-13–HUB-15).

## Readiness before estimation is final

- The PO and team review each story's acceptance criteria and confirm role permissions and event lifecycle rules.
- Split any item that grows to 13 points; HUB-08 is currently 5 and should remain one small, testable promotion rule.
- Re-estimate after the team has discussed implementation uncertainty; do not translate points to person-hours.
- Record the agreed points on the matching Jira issue and retain the original estimate history if the team changes its view.
- Capacity and velocity are based on completed stories meeting the Definition of Done, not partially finished work.
