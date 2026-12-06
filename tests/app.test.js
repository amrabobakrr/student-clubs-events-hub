import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import request from 'supertest';

const dataDirectory = mkdtempSync(path.join(tmpdir(), 'clubs-hub-test-'));
process.env.NODE_ENV = 'test';
process.env.RUN_AS_LIBRARY = '1';
process.env.DATA_FILE = path.join(dataDirectory, 'data.json');
const { default: app } = await import('../server/index.js');

const student = request.agent(app);
const secondStudent = request.agent(app);
const nonMember = request.agent(app);
const amrAdmin = request.agent(app);
const doaaAdmin = request.agent(app);
const officer = request.agent(app);

before(async () => {
  await student.post('/api/auth/login').send({ username: 'mohab', password: 'student-demo-26' }).expect(200);
  await secondStudent.post('/api/auth/login').send({ username: 'yassin', password: 'student5-demo-26' }).expect(200);
  await nonMember.post('/api/auth/login').send({ username: 'moamen', password: 'student7-demo-26' }).expect(200);
  await amrAdmin.post('/api/auth/login').send({ username: 'amr.admin', password: 'amr-admin-demo-26' }).expect(200);
  await doaaAdmin.post('/api/auth/login').send({ username: 'doaa.admin', password: 'doaa-admin-demo-26' }).expect(200);
  await officer.post('/api/auth/login').send({ username: 'cherry.officer', password: 'cherry-officer-demo-26' }).expect(200);
  await secondStudent.post('/api/clubs/c1/membership').expect(201);
  const requestRecord = (await amrAdmin.get('/api/clubs/c1').expect(200)).body.membershipRequests
    .find((item) => item.userId === 's5');
  await amrAdmin.post(`/api/memberships/${requestRecord.id}/decide`).send({ decision: 'approve' }).expect(200);
});

after(() => rmSync(dataDirectory, { recursive: true, force: true }));

let eventSequence = 0;
function eventDetails(overrides = {}) {
  eventSequence += 1;
  const start = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
  return {
    title: 'Student test event',
    description: 'A temporary event for automated acceptance checks.',
    start,
    durationMin: 60,
    venue: `Test Room ${eventSequence}`,
    capacity: 1,
    ...overrides
  };
}

async function createApprovedEvent(overrides = {}) {
  const created = await amrAdmin.post('/api/events').send(eventDetails(overrides)).expect(201);
  await officer.post(`/api/events/${created.body.id}/approve`).expect(200);
  return created.body.id;
}

test('health and public discovery return usable sample content', async () => {
  await request(app).get('/api/health').expect(200, { ok: true });
  const clubs = await student.get('/api/clubs').expect(200);
  assert.ok(clubs.body.some((club) => club.name === 'Robotics Club'));
  await student.get('/api/clubs/unknown').expect(404);
  const signedOutEvents = await request(app).get('/api/events').expect(200);
  assert.deepEqual(signedOutEvents.body, []);
  const events = await student.get('/api/events').expect(200);
  assert.ok(events.body.some((event) => event.id === 'e1'));
  assert.ok(events.body.every((event) => event.status === 'approved'));
  assert.ok(!events.body.some((event) => event.id === 'e2'));
  assert.ok(!events.body.some((event) => event.id === 'e4'));
});

test('login rejects bad credentials, identifies the user, and logout clears the session', async () => {
  await request(app).post('/api/auth/login').send({ username: 'mohab', password: 'wrong' }).expect(401);
  const signedOut = request.agent(app);
  await signedOut.get('/api/auth/me').expect(401);
  await signedOut.post('/api/auth/login').send({ username: 'amr.admin', password: 'amr-admin-demo-26' }).expect(200);
  const me = await signedOut.get('/api/auth/me').expect(200);
  assert.equal(me.body.user.name, 'Amr Abobakr (Robotics admin)');
  await signedOut.post('/api/auth/logout').expect(200);
  await signedOut.get('/api/auth/me').expect(401);
  await signedOut.get('/api/events/pending').expect(401);
});

test('client-supplied user IDs cannot bypass role checks', async () => {
  await request(app).get('/api/events/pending').set('x-user-id', 'o1').expect(401);
  await student.get('/api/events/pending').expect(403);
  const pending = await officer.get('/api/events/pending').expect(200);
  assert.ok(pending.body.some((event) => event.id === 'e4'));
});

test('admins submit valid pending events and invalid event data is refused', async () => {
  await request(app).post('/api/events').send(eventDetails()).expect(401);
  await student.post('/api/events').send(eventDetails()).expect(403);
  const invalid = await amrAdmin.post('/api/events').send({ title: '', capacity: 0 }).expect(400);
  assert.ok(invalid.body.fields.title);
  assert.ok(invalid.body.fields.capacity);
  const created = await amrAdmin.post('/api/events').send(eventDetails()).expect(201);
  assert.equal(created.body.status, 'pending');
  assert.equal(created.body.clubId, 'c1');
});

test('officer approval publishes an event and prevents venue clashes', async () => {
  const created = await amrAdmin.post('/api/events').send(eventDetails()).expect(201);
  await amrAdmin.post(`/api/events/${created.body.id}/approve`).expect(403);
  await officer.post(`/api/events/${created.body.id}/approve`).expect(200);
  const publicEvents = await student.get('/api/events').expect(200);
  assert.ok(publicEvents.body.some((event) => event.id === created.body.id));
  await officer.post('/api/events/e5/approve').expect(409);
  await officer.post('/api/events/e4/reject').expect(200);
});

test('students RSVP to an open seat and duplicate RSVPs are refused', async () => {
  const eventId = await createApprovedEvent({ capacity: 20 });
  const response = await student.post(`/api/events/${eventId}/rsvp`).expect(201);
  assert.equal(response.body.myStatus, 'going');
  assert.equal(response.body.seatsLeft, 19);
  await student.post(`/api/events/${eventId}/rsvp`).expect(409);
  await student.delete(`/api/events/${eventId}/rsvp`).expect(200);
});

test('full events queue students and promote the first waiting student after cancellation', async () => {
  const eventId = await createApprovedEvent();
  const first = await student.post(`/api/events/${eventId}/rsvp`).expect(201);
  assert.equal(first.body.myStatus, 'going');
  const waiting = await secondStudent.post(`/api/events/${eventId}/rsvp`).expect(201);
  assert.equal(waiting.body.myStatus, 'waitlist');
  assert.equal(waiting.body.myWaitlistPosition, 1);
  await student.delete(`/api/events/${eventId}/rsvp`).expect(200);
  const myEvents = await secondStudent.get('/api/me/events').expect(200);
  assert.equal(myEvents.body.find((event) => event.id === eventId).myStatus, 'going');
  const notifications = await secondStudent.get('/api/me/notifications').expect(200);
  assert.ok(notifications.body.some((item) => item.type === 'promoted' && item.eventId === eventId));
});

test('club admins can only edit their own pending events and can cancel them', async () => {
  const created = await amrAdmin.post('/api/events').send(eventDetails()).expect(201);
  await doaaAdmin.patch(`/api/events/${created.body.id}`).send(eventDetails({ title: 'Change by other club' })).expect(403);
  const updated = await amrAdmin.patch(`/api/events/${created.body.id}`).send(eventDetails({ title: 'Updated event' })).expect(200);
  assert.equal(updated.body.title, 'Updated event');
  await amrAdmin.post(`/api/events/${created.body.id}/cancel`).expect(200);
});

test('students request club membership and club admins review their own requests', async () => {
  const response = await nonMember.post('/api/clubs/c1/membership').expect(201);
  assert.equal(response.body.status, 'pending');
  await nonMember.post('/api/clubs/c1/membership').expect(409);
  const club = await amrAdmin.get('/api/clubs/c1').expect(200);
  const membership = club.body.membershipRequests.find((item) => item.userId === 's7');
  assert.ok(membership);
  await doaaAdmin.post(`/api/memberships/${membership.id}/decide`).send({ decision: 'approve' }).expect(403);
  await amrAdmin.post(`/api/memberships/${membership.id}/decide`).send({ decision: 'approve' }).expect(200);
});

test('officers can check in a confirmed attendee and mark notifications read', async () => {
  const eventId = await createApprovedEvent({ capacity: 20 });
  await student.post(`/api/events/${eventId}/rsvp`).expect(201);
  await doaaAdmin.post(`/api/events/${eventId}/checkin/s1`).expect(403);
  const checkedIn = await officer.post(`/api/events/${eventId}/checkin/s1`).expect(200);
  assert.ok(checkedIn.body.attendees.find((attendee) => attendee.userId === 's1').checkedIn);
  await student.post('/api/me/notifications/read').expect(200);
});
