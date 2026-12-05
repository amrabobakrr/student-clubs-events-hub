# Student Clubs & Events Hub

React (Vite) + Node/Express. Built to match the Week 4 backlog (HUB-01 to HUB-15) in the team repo.
Data is stored in `server/data.json` (sample data is created on first run; delete the file to reset).

## Run
    npm run install:all
    npm run dev        # API on :3001, app on http://localhost:5173

## Roles (switch with "Signed in as")
Student, Club admin (Nour = Robotics, Youssef = Photography), Student Affairs officer.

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
| HUB-14 membership request | Club page button; admin reviews in Manage club |
| HUB-15 reminder | Sent once per confirmed attendee within 24h of the start; shown under My events > Notifications |

Demo auth uses an `x-user-id` header. Replace with real login before production.
