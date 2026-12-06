from datetime import datetime, timedelta, timezone

from behave import given, when, then


def signed_in(context, username="mohab"):
    status, body = context.api.login(username)
    assert status == 200, body


@given("I am signed in as a student")
def student_signed_in(context):
    signed_in(context)


@given('I am signed in as club admin "{username}"')
def admin_signed_in(context, username):
    signed_in(context, username)


@when("I browse the events")
def browse_events(context):
    context.last = context.api.request("GET", "/api/events")


@then("approved events are listed")
def approved_events_listed(context):
    status, events = context.last
    assert status == 200 and events
    assert all(event["status"] == "approved" for event in events)


@then('pending event "{title}" is not listed')
def pending_not_listed(context, title):
    assert title not in [event["title"] for event in context.last[1]]


@when('I submit a valid event called "{title}"')
def submit_event(context, title):
    start = (datetime.now(timezone.utc) + timedelta(days=15)).isoformat()
    context.last = context.api.request("POST", "/api/events", {"title": title, "description": "BDD event", "start": start,
        "durationMin": 60, "venue": "BDD Test Room", "capacity": 5})
    context.event_id = context.last[1]["id"]


@then("the event is pending")
def event_pending(context):
    assert context.last[0] == 201 and context.last[1]["status"] == "pending"


@when("Student Affairs approves the event")
def approve_event(context):
    signed_in(context, "cherry.officer")
    context.last = context.api.request("POST", f"/api/events/{context.event_id}/approve")


@then("the event appears in public discovery")
def event_public(context):
    assert context.last[0] == 200
    _, events = context.api.request("GET", "/api/events")
    assert any(event["id"] == context.event_id for event in events)


@when('I RSVP to event "{title}"')
def rsvp_named_event(context, title):
    _, events = context.api.request("GET", "/api/events")
    event = next(event for event in events if event["title"] == title)
    context.event_id = event["id"]
    context.last = context.api.request("POST", f"/api/events/{context.event_id}/rsvp")


@then('my RSVP status is "{status}"')
def rsvp_status(context, status):
    assert context.last[0] == 201 and context.last[1]["myStatus"] == status


@given("I have created a one-seat approved event")
def one_seat_event(context):
    signed_in(context, "amr.admin")
    start = (datetime.now(timezone.utc) + timedelta(days=20)).isoformat()
    status, event = context.api.request("POST", "/api/events", {"title": "FIFO BDD event", "description": "Waitlist check", "start": start,
        "durationMin": 60, "venue": "FIFO Room", "capacity": 1})
    assert status == 201, event
    context.event_id = event["id"]
    signed_in(context, "cherry.officer")
    context.api.request("POST", f"/api/events/{context.event_id}/approve")


@when('student "{first}" RSVPs and student "{second}" joins the waitlist')
def first_and_second_rsvp(context, first, second):
    signed_in(context, first)
    context.api.request("POST", f"/api/events/{context.event_id}/rsvp")
    signed_in(context, second)
    context.last = context.api.request("POST", f"/api/events/{context.event_id}/rsvp")
    assert context.last[1]["myStatus"] == "waitlist"


@when("the confirmed student cancels")
def confirmed_cancels(context):
    signed_in(context, "mohab")
    context.api.request("DELETE", f"/api/events/{context.event_id}/rsvp")
    signed_in(context, "yassin")
    context.last = context.api.request("GET", "/api/me/events")


@then('the waiting student is promoted to "{status}"')
def promoted(context, status):
    event = next(event for event in context.last[1] if event["id"] == context.event_id)
    assert event["myStatus"] == status


@then('My Events contains "{title}"')
def my_events_contains(context, title):
    status, events = context.api.request("GET", "/api/me/events")
    assert status == 200 and any(event["title"] == title for event in events)


@when("I request the pending events queue")
def request_pending(context):
    context.last = context.api.request("GET", "/api/events/pending")


@then("access is denied")
def access_denied(context):
    assert context.last[0] == 403


@when("I sign out")
def sign_out(context):
    context.last = context.api.request("POST", "/api/auth/logout")


@then("my session is ended")
def session_ended(context):
    assert context.last[0] == 200
    assert context.api.request("GET", "/api/auth/me")[0] == 401
    assert context.api.request("GET", "/api/events/pending")[0] == 401
