# Student Clubs & Events Hub

React (Vite) + Node/Express. Built to match the Week 4 backlog (HUB-01 to HUB-18) in the team repo.
Data is stored in `server/data.json` (sample data is created on first run; delete the file to reset).

## Run
    npm run install:all
    npm run dev        # API on :3001, app on http://localhost:5173

## Sign-in and student registration
The app uses session-based sign-in for Student, Club Admin, and Student Affairs Officer roles. New students can register with their name, email, and password; registrations receive the Student role. Use the sample-account buttons for staff demo accounts. All accounts and data are for coursework demonstrations only.

The student demo usernames are `mohab`, `yassin`, `adham`, and `moamen`. Mohab has approved Robotics Club membership; the other three can be used to demonstrate the non-member event count and membership request flow. Select their buttons on the sign-in page to fill the demo credentials.

## Backlog traceability
| Story | Where it lives |
|---|---|
| HUB-01 club page, not-found message | Club page; `GET /api/clubs/:id` returns 404 |
| HUB-02, 05 upcoming approved events only | Discover; `GET /api/events` |
| HUB-03 submit event, field validation | Manage club form; `POST /api/events` |
| HUB-04 approve / reject (+ venue clash check) | Officer > Approvals |
| HUB-06, 07 RSVP, waiting list | Event card button |
| HUB-08 promotion on cancel | `DELETE /api/events/:id/rsvp` (student is notified) |
| HUB-09 My events | Student > My events |
| HUB-10 edit / cancel own event | Manage club; `PATCH /api/events/:id`, `POST /api/events/:id/cancel` |
| HUB-11 filter by club | Chips on Discover; `GET /api/events?clubId=` |
| HUB-12 date, venue, seats left | Event card |
| HUB-13 check-in (recorded once) | Officer > Check-in (club admins can too) |
| HUB-14 membership request and event visibility | Club page button; admin reviews in Manage club; approved club events appear only to members |
| HUB-15 reminder | Sent once per confirmed attendee within 24h of the start; shown under My events > Notifications |
| HUB-16 sign out securely | Header > Sign out; server revokes the session |
| HUB-17 signed-out confirmation | Confirms sign-out and returns to the sign-in form |
| HUB-18 sign in with a demo account | Sign-in form creates a role-scoped session; invalid credentials are rejected |
| HUB-19 register a student account | Sign-in page > Create an account; new accounts receive student-only access |

Demo authentication is session-based and uses sample accounts. Replace it with production identity management before real deployment.

## Vercel demo deployment

The root `index.js` exports the Express API as a Vercel Function. `vercel.json` builds the Vite client and copies its static assets into `public/` for Vercel's CDN. The current JSON database and in-memory sessions are demo-only on Vercel: `/tmp` and function memory can reset between instances or cold starts. Do not use real student data. A stable deployment needs a managed database and shared session storage.
