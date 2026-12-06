# Student Clubs & Events Hub

## Purpose

A small demonstration app for the Agile subject. Students discover campus clubs and approved events, request club membership, RSVP, and join a waitlist when an event is full. Club admins submit and manage their own events. Student Affairs approves events, checks attendees in, and resolves room clashes.

## Team

| Member | Role |
|---|---|
| Amr Abobakr | Product Owner (PO) |
| Mohab Ahmed | Scrum Master (SM) |
| Yassin Adel | Developer |
| Moamen Soliman | Developer |
| Adham Hatem | Developer |

Demo roles: Amr Abobakr and Dr Doaa Amin are club admins; Dr Cherry Aly is the Student Affairs officer. Use sample accounts shown on the sign-in screen. They are for demonstration only.

## Key rule

When an approved event is full, a new RSVP joins the waitlist. When a confirmed attendee cancels, the earliest waiting student is promoted automatically.

The demo app also provides session-based sign-in, secure sign-out, a signed-out confirmation screen, and student self-registration. New students must have approved membership in a club to see its events or RSVP. Jira stories SCEH-16 to SCEH-19 cover the authentication flows; SCEH-14 covers membership-based event visibility. Demo accounts are for coursework only.

## Local run

Install dependencies with `npm run install:all`, then run `npm run dev`. The client and API are started together. Use `npm run verify` for lint, coverage, and production build. Run the Gherkin suite with `behave` after installing `behave` from `requirements.txt`.

The server stores demo data in `server/data.json` by default. Set `DATA_FILE` to a persistent writable file path in a hosted environment. This sample app is for coursework and uses demonstration accounts; do not put real student data in it.

## Deployment

`Dockerfile` and `render.yaml` describe the deployable service. Deployment is not considered complete until a public URL is published and checked by the team.

## Evidence and status

See `HANDOFF.md` for the verified repository location, acceptance checklist, and remaining team actions. The AI use log is `docs/ai-log.md`; planning artifacts are in `docs/week4/`.
