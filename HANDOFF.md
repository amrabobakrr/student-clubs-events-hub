# Student Clubs & Events Hub — continuation handoff

Updated: 2026-12-06. Use this file as the starting context in a new chat or with another coding agent. The authoritative working repository intended by Amr is:

`D:\ECU\Level 4 first semester\Agile\agile-team-amr\student-clubs-events-hub`

Git remote: `https://github.com/amrabobakrr/student-clubs-events-hub.git`

Jira board: `https://amrabobakr.atlassian.net/jira/software/projects/SCEH/boards/3/backlog`

## Project and team

Course project: **Student Clubs & Events Hub**. Keep this as a modest, demonstrable coursework project.

| Member | Agreed role |
|---|---|
| Amr Abobakr | Product Owner |
| Mohab Ahmed | Scrum Master |
| Yassin Adel | Developer |
| Moamen Soliman | Developer |
| Adham Hatem | Developer |

Demo stakeholders supplied by the team: Amr Abobakr and Dr Doaa Amin (club admins); Dr Cherry Aly (Student Affairs officer). The user stated all members have a role. Suggested Sprint 3 PO/SM rotation is Amr and Mohab swapping roles; obtain team confirmation before recording it as completed.

## Verified local implementation

The implementation was staged in `C:\Users\PC\hub-implementation\project` and verified there. It includes a React/Vite front end and Express API, session-based demo sign-in, student/admin/officer role checks, event discovery, club membership requests, admin event submission/edit/cancel, officer approval and venue-clash check, student RSVP, capacity-limited FIFO waitlist promotion, notifications, check-in, and My Events.

Verification run from that staging directory on 2026-12-06:

- `npm run lint` — passed.
- `npm run coverage` — 10/10 Node API tests passed; **97.21% line coverage** for `server/index.js` (80% threshold configured).
- `npm run build` — Vite production build passed.
- `python -m behave` — **6 Gherkin scenarios, 22 steps, all passed**.
- `Dockerfile`, `.dockerignore`, `render.yaml`, and GitHub Actions CI workflow are prepared. A Docker image build was attempted but did not complete: Docker's credential helper failed with a paging-file error while reading base-image metadata. No image or public deployment is verified.

The event rule to explain is: approved events with no free seats put new RSVPs into a waitlist; when a confirmed attendee cancels, the earliest waiting attendee is promoted and notified.

## Jira state and important evidence gaps (do not invent)

- The live Jira board has Sprints 1–4 with goals. Sprints 1–4 contain 11 original stories / 32 points; four original stretch stories / 13 points remain in the backlog. Authentication and registration stories SCEH-16/HUB-16 (2 points), SCEH-17/HUB-17 (2 points), SCEH-18/HUB-18 (3 points), and SCEH-19/HUB-19 (5 points) are also To Do in the backlog. The full project has 19 stories / 57 candidate points; the backlog contains 8 issues / 25 points. All issues remain To Do, no Sprint has been started, and dates are unset. These are planned scopes, not evidence that Sprints 1–4 were completed. The full backlog and board screenshots were refreshed on 2026-12-06.
- Do not mark Jira issues Done, create historical burndown/velocity, or claim completed Sprint goals/reviews/retros without the team's actual evidence. Assign candidate backlog issues to future Sprints only after the team agrees; do not invent dates. The attached `docs/week4/forecast.md` explicitly describes a scenario forecast, not measured velocity.
- Do not mark Jira issues Done, create historical burndown/velocity, or claim completed Sprint goals/reviews/retros without the team's actual evidence. The practical next Jira work is to agree and create Sprint 2–4 with goals and story scope, then use genuine work/status data. Existing S1 details need review against actual progress.
- `docs/project/feedback.md` is a blank evidence template. The team must collect and record feedback from at least 3 real users; derive at least 2 stories from findings and demonstrate delivery in Sprint 4.
- `docs/project/definition-of-done.md`, `docs/project/demo-run-sheet.md`, and the required `docs/ai-log.md` are drafted. The team must review/adopt the DoD, record genuine Sprint 4 retro actions, rehearse the actual public demo, and keep the AI log accurate.
- Each of the five members must make and explain their own real commit/PR. Never attribute another person's work to a member. The current inner repo history belongs to Amr and concerns Lab 6 only; this implementation has not yet been pushed.
- The evaluation form at `D:\ECU\Level 4 first semester\Agile\agile-team-amr\Practical_Discussion_Evaluation_Form_Agile_SET312.pdf` requires team/group number, IDs, date, venue/time, repository URL, deployed URL and Jira link. IDs, group/team number and event details were not supplied. Leave Present, Parts A/B/C and examiner sign-off blank before the discussion as instructed by the lecturer.
- GitHub write access was previously denied under the `amr7272` identity (403); user chose to switch to a write-enabled account, but access has not been verified. No credentials should be requested or written into files.
- Commit `60182af` (`Build student clubs and events hub`) is in the nested local repository under Amr's configured identity. `git push -u origin main` was attempted and rejected: GitHub still authenticated as `amr7272`, which lacks write permission to `amrabobakrr/student-clubs-events-hub` (403). After the user signs Git Credential Manager into the authorized GitHub account, retry `git push -u origin main`.
- The public demo is deployed at `https://student-clubs-events-hub.vercel.app` from commit `00449c1`; CI passed lint, API coverage, Gherkin, Vite build, and Docker build. The Vercel JSON database (`/tmp`) and in-memory sessions can reset on cold starts or across instances, so keep the public app demo-only and use no real student data. No custom domain or `v1.0` tag exists yet.
- Week 4 contains the digital `story-map.svg` with a labeled MVP line, but no real `story-map-photo.jpg`; team must take the actual workshop/map photo if the instructor still requires it.
- The story map still depicts the original 15 discovery/event stories; HUB-16 through HUB-19 were added to the Jira backlog afterward and are not yet placed on the map. The team should review whether to extend the map and MVP line.
- HUB-14 was expanded: students now see a club’s approved events only after their membership request is approved. Re-estimate the story with the team because its scope now includes event-list and RSVP authorization.
- The signed-out confirmation screen and sign-out flow were previously checked in a browser. Student self-registration has now been added with student-only role assignment and salted password hashes. SCEH-16 to SCEH-19 cover sign-out, signed-out confirmation, demo sign-in, and registration; the candidate estimates are 2, 2, 3 and 5 points and need team Planning Poker confirmation. Registration accepts a name, email and password but does not verify email ownership; keep it limited to coursework demo data. The changed source, backlog, documentation and Jira screenshots were synchronized from staging into the authoritative repo on 2026-12-06.

## Repository layout and safe copy

The outer `agile-team-amr` repository is a legacy Lab 2 repository with another remote. Do not overwrite it or its `.git`. The intended project repo is nested at `agile-team-amr\student-clubs-events-hub`; its remote is the student-clubs GitHub URL. It contains the prior Lab 6 work and an untracked `lab6.zip`; preserve both. The separate sibling `D:\ECU\Level 4 first semester\Agile\student-clubs-events-hub` is not the intended app repo.

Copy project app files into the nested repo, preserving `.git`, the existing `docs/lab6/` coursework, and `lab6.zip`. Merge `docs/project/`; do not replace the existing `docs/week4/` artifacts. Then check `git status` carefully before staging. Suggested app additions are `client/`, `server/`, `tests/`, `features/`, `.github/workflows/`, root config/docs files, `Dockerfile`, `.dockerignore`, and `render.yaml`.

## Commands

From the nested repo root:

```powershell
npm run install:all
python -m pip install -r requirements.txt
npm run verify
python -m behave
npm run dev
```

Expected local site: Vite development URL shown by npm (typically `http://localhost:5173`). The API defaults to port 3001. For deploy, configure persistent writable `DATA_FILE` if needed. Demo passwords are present in the sign-in UI; they are sample credentials only, never production credentials.

## Lecturer's discussion checklist

The discussion rubric requires: 4 MVP epics working end-to-end at the public URL; key rule; 15+ INVEST stories with Given/When/Then; goals for Sprints 1–4 and a real burndown/velocity chart; applied DoD; PO/SM rotation at Sprint 3; green CI (lint, tests, ≥80% coverage, ≥5 Gherkin); Docker and working deployment; reviewed PRs/branch protection; `v1.0`; 3 real-user feedback records and 2 findings delivered in Sprint 4; DoD, Sprint 4 retro actions, AI log; commits from all five; 10-minute rehearsed demo with everyone speaking. Each member must explain their own story, criteria, commit/PR, code and test.

Prepare a live story link and matching commit for each member. The demo run sheet is `docs/project/demo-run-sheet.md`. Never present a planned item or template as completed evidence.
