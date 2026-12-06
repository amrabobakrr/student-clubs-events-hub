# Release forecast

## What is known

The ordered backlog contains **57 candidate points**, of which **42 points** are Must-priority scope. The project brief schedules four one-week delivery Sprints after Sprint 0. The repository does not contain Jira velocity history, so an actual velocity-based forecast cannot yet be claimed. HUB-16 through HUB-19 add 12 candidate points for authentication and student registration.

## Scenario forecast (not a commitment)

Until the team completes Sprints and measures Done points, use a range of planning scenarios. These velocities are examples for discussion, not observed team performance. The calculation rounds up because a partial Sprint still needs to finish the remaining work.

| Assumed average velocity | Sprints for 42-point Must scope | Sprints for all 57 points | What this means within four delivery Sprints |
|---:|---:|---:|---|
| 8 points/Sprint | 6 | 8 | Must scope and full backlog exceed four delivery Sprints. |
| 12 points/Sprint | 4 | 5 | Must scope may fit by Sprint 4; the full backlog likely needs another Sprint. |
| 16 points/Sprint | 3 | 4 | Must scope may finish by Sprint 3; the full backlog may fit by Sprint 4. |

Formula: **Sprints remaining = ceiling(points remaining ÷ average completed points per Sprint)**. Recalculate after each Sprint from the team's last 3–4 actual Sprints when available. Unfinished stories count as zero velocity until Done. Do not compare this team's points with another team's points.

## Suggested order for the four delivery Sprints

This sequence is a starting hypothesis; the team should select a Sprint Backlog that fits its actual capacity and preserve the Must-first order.

| Sprint | Goal | Candidate focus | Planned points |
|---|---|---|---:|
| 1 | Students can discover clubs and approved events. | HUB-01, HUB-02, HUB-05, HUB-12 | 9 |
| 2 | A club admin can submit an event and an officer can decide whether to publish it. | HUB-03, HUB-04, HUB-10 | 9 |
| 3 | Students can reserve seats and join the waiting list when full. | HUB-06, HUB-07 | 6 |
| 4 | Students can track event plans and cancellations promote fairly. | HUB-08, HUB-09 | 8 |

The current candidate sequence totals 32 points because HUB-12 is Should scope included to make the first discovery slice clearer; remove or defer HUB-12 if capacity is below the plan. It covers the original four-Sprint scope and does not yet schedule HUB-16 through HUB-19. The Must scope now totals 42 points; agree with the PO where the new authentication and registration stories fit before assigning them to a Sprint. HUB-11 and Could items stay outside the Must scope unless evidence and capacity support them. If Sprint 1 velocity is below its 9-point candidate load, renegotiate later scope with the PO rather than treating this table as a promise.

## Update the forecast with evidence

At each Sprint Review, record completed points and scope changes in Jira. After 2–3 Sprints, replace the scenario range with the team's observed average and a range from its actual recent Sprints. A Jira velocity chart or burnup should show completed points and any scope change; this document is only a starting forecast, not a screenshot or evidence of completed Sprints.
