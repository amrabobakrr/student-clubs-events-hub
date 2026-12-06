# Student Clubs & Events Hub — Product Backlog

**Product goal:** Help students discover campus clubs and events, and let authorised staff publish events with predictable seat allocation.

**Roles:** Student; Club Admin (creates/maintains events); Student Affairs Officer (approves events).

**Rule from the project brief:** An event at capacity puts new RSVPs on a waiting list; when a confirmed attendee cancels, the first person waiting is promoted.

**Prioritisation:** MoSCoW. Points use the Fibonacci scale (1, 2, 3, 5, 8); these are candidate estimates for team Planning Poker, not measured effort. The 19 stories exceed the brief's minimum of 15 and are sliced to be independently demonstrable. No story is estimated above 8.

## Ordered backlog

| Order | ID | Priority | Epic | User story | Points |
|---:|---|---|---|---|---:|
| 1 | HUB-01 | Must | Club discovery | As a student, I want to view a club page with its description so that I can decide whether it interests me. | 3 |
| 2 | HUB-02 | Must | Event discovery | As a student, I want to see upcoming approved events so that I can find activities to attend. | 2 |
| 3 | HUB-03 | Must | Event management | As a club admin, I want to submit an event with its title, description, date, venue and capacity so that it can be reviewed. | 3 |
| 4 | HUB-04 | Must | Event approval | As a Student Affairs officer, I want to approve or reject a submitted event so that unsuitable or conflicting events are not published. | 3 |
| 5 | HUB-05 | Must | Event discovery | As a student, I want only approved events to appear as published events so that I can trust the event listing. | 2 |
| 6 | HUB-06 | Must | RSVP | As a student, I want to RSVP when an event has a free seat so that my place is reserved. | 3 |
| 7 | HUB-07 | Must | RSVP | As a student, I want to join the waiting list when an event is full so that I can take a place if one opens. | 3 |
| 8 | HUB-08 | Must | RSVP | As a waiting student, I want the first waiting-list place to be promoted after a confirmed attendee cancels so that seats are allocated fairly. | 5 |
| 9 | HUB-09 | Must | Personal schedule | As a student, I want to see my confirmed and waiting-list events in My Events so that I can keep track of my plans. | 3 |
| 10 | HUB-10 | Must | Event management | As a club admin, I want to edit or cancel my submitted event so that I can correct details or communicate a change before it takes place. | 3 |
| 11 | HUB-11 | Should | Event discovery | As a student, I want to filter events by club so that I can focus on clubs I follow. | 2 |
| 12 | HUB-12 | Should | Event discovery | As a student, I want to see each event's date, venue and remaining seats so that I can decide whether to RSVP. | 2 |
| 13 | HUB-13 | Could | Attendance | As an officer, I want to mark a confirmed attendee as checked in so that attendance can be recorded at the door. | 5 |
| 14 | HUB-14 | Could | Club membership | As a student, I want to request membership in a club so that its admins can review my request. | 3 |
| 15 | HUB-15 | Could | Notifications | As a student with a confirmed RSVP, I want a reminder before the event so that I do not forget to attend. | 3 |
| 16 | HUB-16 | Must | Authentication | As a signed-in user, I want to sign out securely so that my session ends when I stop using a shared device. | 2 |
| 17 | HUB-17 | Must | Authentication | As a user who has signed out, I want confirmation and a safe way back to sign in. | 2 |
| 18 | HUB-18 | Must | Authentication | As a demo user, I want to sign in with my assigned username and password so that I can access features for my role. | 3 |
| 19 | HUB-19 | Must | Authentication | As a new student, I want to register with my name, email and password so that I can access student features. | 5 |

**Backlog total:** 57 points (Must: 42; Should: 4; Could: 11). Priorities and estimates should be confirmed by the Product Owner and whole team before importing to Jira. The Jira issues SCEH-16 to SCEH-19 map to HUB-16 to HUB-19 respectively; the added point values remain candidate estimates until the team confirms them.

## Acceptance criteria

### HUB-01 — View a club page

- Given a club exists, when a student opens it, then its name and description are displayed.
- Given an unknown club identifier, when a student opens its page, then a not-found message is shown.

### HUB-02 — Browse upcoming approved events

- Given approved future events exist, when a student opens the event list, then those events are shown in date order.
- Given an event is rejected or still awaiting approval, when a student opens the public list, then that event is absent.
- Given no approved future events exist, when the list is opened, then an empty-state message is shown.

### HUB-03 — Submit an event for review

- Given a club admin supplies a title, description, future date, venue and positive capacity, when they submit, then a pending event is created.
- Given a required field is missing or capacity is not positive, when the admin submits, then validation identifies the invalid field and no event is created.
- Given a student is not a club admin, when they attempt submission, then access is denied and no event is created.

### HUB-04 — Approve or reject an event

- Given an event is pending, when an authorised officer approves it, then its status becomes approved.
- Given an event is pending, when an authorised officer rejects it, then its status becomes rejected and it remains unpublished.
- Given a non-officer attempts either decision, when the action is submitted, then it is denied and the status is unchanged.

### HUB-05 — Publish approved events only

- Given approved and pending events exist, when a student views the public event list, then only approved events appear.
- Given an approved event is cancelled, when the list is refreshed, then it is no longer offered for RSVP.

### HUB-06 — RSVP when a seat is available

- Given an approved event has a free seat and the student has no RSVP for it, when the student RSVPs, then their status is confirmed and the available-seat count decreases by one.
- Given the student already has a confirmed RSVP, when they submit another RSVP, then no duplicate is created and the seat count does not change.
- Given an event is not approved, when a student attempts to RSVP, then the request is rejected.

### HUB-07 — Join a full event's waiting list

- Given an approved event has zero free seats, when a student RSVPs, then they receive waiting-list status and the confirmed-seat count does not exceed capacity.
- Given a student already has an active RSVP for the event, when they try again, then no duplicate waiting-list entry is created.

### HUB-08 — Promote the first person waiting after cancellation

- Given a confirmed attendee cancels and the waiting list is non-empty, when cancellation is processed, then the earliest waiting entry becomes confirmed and later entries keep their order.
- Given a confirmed attendee cancels and the waiting list is empty, when cancellation is processed, then one seat becomes available.
- Given a waiting student cancels, when cancellation is processed, then that entry is removed and no other student is promoted solely because of that cancellation.
- Given the same cancellation request is repeated, when it is processed again, then no second promotion or extra seat is created.

### HUB-09 — View My Events

- Given a student has confirmed and waiting-list RSVPs, when they open My Events, then each event appears with its current RSVP status.
- Given another student has an RSVP, when the first student opens My Events, then the other student's RSVP is not shown.

### HUB-10 — Edit or cancel an event

- Given a club admin owns a pending event, when they edit valid details, then the revised details are saved.
- Given a different club admin attempts to edit that event, when the change is submitted, then it is denied.
- Given an authorised club admin cancels an event, when a student opens the event list, then the event is no longer available for RSVP.

### HUB-11 — Filter events by club

- Given events from multiple clubs are listed, when a student selects one club filter, then only that club's approved upcoming events remain visible.
- Given no event matches the selected club, when the filter is applied, then an empty-state message is shown.

### HUB-12 — See event details and remaining seats

- Given an approved event is listed, when a student views its summary, then the date, venue and remaining confirmed seats are shown.
- Given the event is full, when its summary is shown, then remaining seats are shown as zero and the student can identify that RSVP will join a waiting list.

### HUB-13 — Record event check-in

- Given a student has a confirmed RSVP, when an authorised officer checks them in, then attendance is recorded once.
- Given a student has no confirmed RSVP, when an officer attempts check-in, then attendance is not recorded.

### HUB-14 — Request club membership

- Given a student is not already a member and has no pending request, when they request membership, then one pending request is recorded.
- Given a duplicate request is submitted, when it is processed, then a second pending request is not created.
- Given a student is not an approved member of a club, when they browse its events, then those events are hidden and the page explains that approved membership is required.
- Given a student’s request is pending or declined, when they browse that club’s events, then its events remain hidden until the request is approved.
- Given a student’s membership is approved, when they browse the club and Discover, then its approved upcoming events are visible and can be RSVP’d to.

### HUB-15 — Send an event reminder

- Given a student has a confirmed RSVP for an event and the reminder time is reached, when reminders are processed, then one reminder is sent for that event.
- Given a student is only on the waiting list, when reminders are processed, then no confirmed-attendee reminder is sent.

### HUB-16 — Sign out securely

- Given I am signed in, when I choose Sign out, then the app requests logout, revokes my active session, and clears the session cookie.
- Given logout succeeds, when I request protected information with the old session, then the server returns 401 Unauthorized.
- Given logout fails, when the app receives the error, then I remain signed in and see an error message.

### HUB-17 — Confirm sign out and return to sign in

- Given my logout request succeeds, when the signed-out screen appears, then it confirms that I am signed out and does not show private account or event data.
- Given I am on the signed-out screen, when I select Sign in again, then the sign-in form appears.
- Given I return to the sign-in form, when I enter valid credentials, then I can sign in again and see only the views permitted for my role.

### HUB-18 — Sign in with a demo account

- Given an active demo account exists, when the user enters the correct username and password, then the app creates an authenticated session and shows the app for that user's role.
- Given the user enters an unknown username or incorrect password, when sign-in is submitted, then access is denied, an error is shown, and no authenticated session is created.
- Given the user has an active session, when they refresh the app, then the session is restored; given no active session, when they open the app, then protected app features remain unavailable until sign-in.

### HUB-19 — Register a student account

- Given a new student enters a valid name, email address and password, when they submit registration, then a unique student account is created and they are signed in with student-only access.
- Given an email address is already registered or a field is invalid, when registration is submitted, then a clear error is shown and no account is created.
- Given a student account has been registered, when the student signs out and returns with that email and password, then their account is authenticated and student access is restored.

## Jira entry checklist

Create one Jira issue per HUB ID; use the title from the user story, put the story and acceptance criteria in the description, and set the listed story points and priority. Keep the same backlog order. The Jira screenshot must be captured from the real project after the issues and estimates are visible; do not use this document as a substitute for that screenshot.
