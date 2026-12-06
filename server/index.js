import express from 'express';
import fs from 'fs';
import path from 'path';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = process.env.DATA_FILE || (process.env.VERCEL
  ? '/tmp/student-clubs-hub/data.json'
  : path.join(__dirname, 'data.json'));
const REMINDER_HOURS = 24;
const SESSION_COOKIE = 'clubs_hub_session';
const SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000;
const SESSION_SECRET = process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === 'production' ? null : 'local-development-session-secret');
const revokedSessions = new Map();

// Session data is signed into the cookie so Vercel instances can verify it
// without relying on a process-local session map.
function createSessionToken(userId) {
  if (!SESSION_SECRET) throw new Error('Session signing is not configured.');
  const session = {
    userId,
    id: randomBytes(16).toString('hex'),
    expiresAt: Date.now() + SESSION_LIFETIME_MS
  };
  const payload = Buffer.from(JSON.stringify(session)).toString('base64url');
  const signature = createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return payload + '.' + signature;
}

function sessionFrom(req) {
  const cookiePart = req.headers.cookie?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(SESSION_COOKIE + '='));
  const value = cookiePart?.slice(SESSION_COOKIE.length + 1);
  if (!value || !SESSION_SECRET) return null;

  let token;
  try {
    token = decodeURIComponent(value);
  } catch {
    return null;
  }
  const pieces = token.split('.');
  if (pieces.length !== 2 || !pieces[0] || !pieces[1]) return null;
  const [payload, signature] = pieces;

  const expected = createHmac('sha256', SESSION_SECRET).update(payload).digest();
  const supplied = Buffer.from(signature, 'base64url');
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;

  let session;
  try {
    session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!session.id || !session.userId || session.expiresAt <= Date.now()) return null;
  if (revokedSessions.has(session.id)) return null;

  req.session = session;
  return db.users.find((user) => user.id === session.userId) || null;
}
function setSessionCookie(res, token, maxAge = SESSION_LIFETIME_MS / 1000) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`);
}

const demoAccounts = [
  { username: 'mohab', password: 'student-demo-26', userId: 's1' },
  { username: 'yassin', password: 'student5-demo-26', userId: 's5' },
  { username: 'adham', password: 'student6-demo-26', userId: 's6' },
  { username: 'moamen', password: 'student7-demo-26', userId: 's7' },
  { username: 'amr.admin', password: 'amr-admin-demo-26', userId: 'a1' },
  { username: 'doaa.admin', password: 'doaa-admin-demo-26', userId: 'a2' },
  { username: 'cherry.officer', password: 'cherry-officer-demo-26', userId: 'o1' }
];

function safeUser(user) {
  if (!user) return null;
  const { id, name, role, clubId } = user;
  return { id, name, role, ...(clubId ? { clubId } : {}) };
}

/* ---------- tiny JSON-file database ---------- */
const atDay = (days, hour) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, 0, 0, 0); return d.toISOString(); };
const inHours = (h) => { const d = new Date(Date.now() + h * 3600e3); d.setMinutes(0, 0, 0); return d.toISOString(); };

function seed() {
  const ev = (id, clubId, title, description, start, mins, venue, capacity, status, rsvps = []) =>
    ({ id, clubId, title, description, start, durationMin: mins, venue, capacity, status, createdAt: new Date().toISOString(), rsvps });
  const r = (userId, status) => ({ userId, status, at: new Date().toISOString(), checkedIn: false, reminded: false });
  const e1Start = inHours(20); // inside the reminder window so the demo shows reminders
  return {
    nextId: 100,
    users: [
      { id: 's1', name: 'Mohab', role: 'student' },
      { id: 's2', name: 'Omar Khaled', role: 'student' },
      { id: 's3', name: 'Lina Samir', role: 'student' },
      { id: 's4', name: 'Karim Adel', role: 'student' },
      { id: 's5', name: 'Yassin', role: 'student' },
      { id: 's6', name: 'Adham', role: 'student' },
      { id: 's7', name: 'Moamen', role: 'student' },
      { id: 'a1', name: 'Amr Abobakr (Robotics admin)', role: 'admin', clubId: 'c1' },
      { id: 'a2', name: 'Dr Doaa Amin (Photography admin)', role: 'admin', clubId: 'c2' },
      { id: 'o1', name: 'Dr Cherry Aly (Student Affairs)', role: 'officer' }
    ],
    clubs: [
      { id: 'c1', name: 'Robotics Club', description: 'Build, wire and program robots. Weekly workshops for beginners and competition teams.' },
      { id: 'c2', name: 'Photography Society', description: 'Photo walks, editing sessions and an annual campus exhibition.' },
      { id: 'c3', name: 'Debate Union', description: 'Practice argument and public speaking in friendly weekly rounds.' }
    ],
    memberships: [
      { id: 'm-demo-s1', clubId: 'c1', userId: 's1', status: 'member', at: new Date().toISOString() },
      { id: 'm-demo-s2', clubId: 'c1', userId: 's2', status: 'member', at: new Date().toISOString() },
      { id: 'm-demo-s3', clubId: 'c1', userId: 's3', status: 'member', at: new Date().toISOString() },
      { id: 'm-demo-s4', clubId: 'c1', userId: 's4', status: 'member', at: new Date().toISOString() },
      { id: 'm1', clubId: 'c2', userId: 's3', status: 'pending', at: new Date().toISOString() }
    ],
    notifications: [],
    events: [
      ev('e1', 'c1', 'Arduino basics workshop', 'Bring a laptop. We provide the boards and parts.', e1Start, 120, 'Lab 204', 3, 'approved',
        [r('s2', 'going'), r('s3', 'going'), r('s4', 'going')]),
      ev('e2', 'c2', 'Golden hour photo walk', 'Meet at the main gate and shoot across campus.', atDay(4, 16), 90, 'Main Gate', 20, 'approved'),
      ev('e3', 'c3', 'Open debate night', 'Motion: this house believes exams should be open-book.', atDay(6, 18), 120, 'Hall B', 40, 'approved'),
      ev('e4', 'c1', 'Line-follower race', 'Teams race autonomous robots on the track.', atDay(9, 13), 180, 'Track Hall', 30, 'pending'),
      // Overlaps e1 in the same venue: approving it demonstrates the room-clash check.
      ev('e5', 'c2', 'Lightroom editing session', 'Learn a clean editing workflow.', new Date(new Date(e1Start).getTime() + 30 * 60000).toISOString(), 60, 'Lab 204', 25, 'pending')
    ]
  };
}
let db = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : seed();
// migrate older data files
db.memberships ||= [];
db.notifications ||= [];
[
  { id: 's5', name: 'Yassin', role: 'student' },
  { id: 's6', name: 'Adham', role: 'student' },
  { id: 's7', name: 'Moamen', role: 'student' }
].forEach((demoUser) => {
  const existing = db.users.find((user) => user.id === demoUser.id);
  if (existing) existing.name = demoUser.name;
  else db.users.push(demoUser);
});
const mohab = db.users.find((user) => user.id === 's1');
if (mohab) mohab.name = 'Mohab';
['s1', 's2', 's3', 's4'].forEach((userId) => {
  if (!db.memberships.some((membership) => membership.clubId === 'c1' && membership.userId === userId)) {
    db.memberships.push({ id: `m-demo-${userId}`, clubId: 'c1', userId, status: 'member', at: new Date().toISOString() });
  }
});
db.events.forEach((e) => { if (e.room && !e.venue) { e.venue = e.room; delete e.room; } });
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
save();

/* ---------- helpers ---------- */
const getEvent = (id) => db.events.find((e) => e.id === id);
const endOf = (e) => new Date(e.start).getTime() + e.durationMin * 60000;
const isUpcoming = (e) => endOf(e) > Date.now();
const nameOf = (id) => db.users.find((u) => u.id === id)?.name;
const isClubMember = (user, clubId) => user?.role === 'student' &&
  db.memberships.some((membership) => membership.clubId === clubId && membership.userId === user.id && membership.status === 'member');
const canViewClubEvents = (user, clubId) => Boolean(user) &&
  (user.role !== 'student' || isClubMember(user, clubId));
const when = (iso) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function notify(userId, eventId, type, message) {
  db.notifications.push({ id: 'n' + db.nextId++, userId, eventId, type, message, at: new Date().toISOString(), read: false });
}

function view(e, user) {
  const going = e.rsvps.filter((r) => r.status === 'going');
  const wait = e.rsvps.filter((r) => r.status === 'waitlist');
  const mine = user && e.rsvps.find((r) => r.userId === user.id);
  const club = db.clubs.find((c) => c.id === e.clubId);
  const canSee = user && (user.role === 'officer' || (user.role === 'admin' && user.clubId === e.clubId));
  const { rsvps, ...rest } = e;
  return {
    ...rest,
    clubName: club?.name,
    going: going.length,
    waitlist: wait.length,
    seatsLeft: Math.max(0, e.capacity - going.length),
    myStatus: mine?.status ?? null,
    myWaitlistPosition: mine?.status === 'waitlist' ? wait.findIndex((r) => r.userId === user.id) + 1 : null,
    attendees: canSee ? rsvps.map((r) => ({ userId: r.userId, name: nameOf(r.userId), status: r.status, checkedIn: r.checkedIn })) : undefined
  };
}

function validateEvent(b) {
  const f = {};
  const title = String(b.title ?? '').trim(), description = String(b.description ?? '').trim(), venue = String(b.venue ?? '').trim();
  if (!title) f.title = 'Enter a title.';
  if (!description) f.description = 'Enter a description.';
  if (!venue) f.venue = 'Enter a venue.';
  const start = new Date(b.start);
  if (!b.start || isNaN(start)) f.start = 'Choose a start date and time.';
  else if (start <= new Date()) f.start = 'Choose a time in the future.';
  const capacity = Number(b.capacity), durationMin = Number(b.durationMin);
  if (!Number.isInteger(capacity) || capacity < 1) f.capacity = 'Seats must be a whole number of at least 1.';
  if (!Number.isInteger(durationMin) || durationMin < 15) f.durationMin = 'Duration must be at least 15 minutes.';
  return { fields: f, clean: { title, description, venue, capacity, durationMin, start: isNaN(start) ? null : start.toISOString() } };
}

// One reminder per confirmed attendee, once the event is within REMINDER_HOURS.
function processReminders() {
  const now = Date.now();
  let changed = false;
  for (const e of db.events) {
    if (e.status !== 'approved') continue;
    const s = new Date(e.start).getTime();
    if (s <= now || s - now > REMINDER_HOURS * 3600e3) continue;
    for (const r of e.rsvps) {
      if (r.status === 'going' && !r.reminded) {
        r.reminded = true;
        notify(r.userId, e.id, 'reminder', `Reminder: ${e.title} starts ${when(e.start)} at ${e.venue}.`);
        changed = true;
      }
    }
  }
  if (changed) save();
}
if (process.env.NODE_ENV !== 'test' && process.env.RUN_AS_LIBRARY !== '1') {
  processReminders();
  setInterval(processReminders, 60000);
}

/* ---------- app ---------- */
const app = express();
app.use(express.json());

app.use((req, _res, next) => {
  req.user = sessionFrom(req);
  next();
});
const need = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Sign in first.' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'You are not allowed to do that.' });
  next();
};
const wrap = (fn) => (req, res) => { try { fn(req, res); } catch (e) { res.status(500).json({ error: e.message }); } };

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/auth/login', (req, res) => {
  const username = String(req.body?.username || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const account = demoAccounts.find((item) => item.username === username);
  const registeredUser = account ? null : db.users.find((item) => item.email?.toLowerCase() === username);
  const salt = account
    ? `student-clubs-hub:${username || 'unknown'}`
    : registeredUser?.passwordSalt || `student-clubs-hub:${username || 'unknown'}`;
  const candidate = scryptSync(password, salt, 64);
  const expected = account
    ? scryptSync(account.password, salt, 64)
    : registeredUser?.passwordHash
      ? Buffer.from(registeredUser.passwordHash, 'hex')
      : scryptSync('invalid-demo-password', salt, 64);
  const passwordMatches = expected.length === candidate.length && timingSafeEqual(candidate, expected);
  if ((!account && !registeredUser) || !passwordMatches) {
    return res.status(401).json({ error: 'Username or password is incorrect.' });
  }
  const user = account ? db.users.find((item) => item.id === account.userId) : registeredUser;
  if (!user) return res.status(401).json({ error: 'This demo account is unavailable.' });
  const token = createSessionToken(user.id);
  setSessionCookie(res, token);
  res.json({ user: safeUser(user) });
});

app.post('/api/auth/register', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const fields = {};
  if (name.length < 2 || name.length > 80) fields.name = 'Enter a name between 2 and 80 characters.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'Enter a valid student email address.';
  if (password.length < 8 || password.length > 128) fields.password = 'Use a password between 8 and 128 characters.';
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Check the registration details.', fields });
  if (db.users.some((user) => user.email?.toLowerCase() === email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordSalt = randomBytes(16).toString('hex');
  const passwordHash = scryptSync(password, passwordSalt, 64).toString('hex');
  const user = {
    id: `s${db.nextId++}`,
    name,
    email,
    role: 'student',
    passwordSalt,
    passwordHash
  };
  db.users.push(user);
  save();

  const token = createSessionToken(user.id);
  setSessionCookie(res, token);
  res.status(201).json({ user: safeUser(user) });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Sign in to continue.' });
  res.json({ user: safeUser(req.user) });
});

app.post('/api/auth/logout', (req, res) => {
  if (req.session?.id) {
    revokedSessions.set(req.session.id, req.session.expiresAt);
    for (const [id, expiresAt] of revokedSessions) {
      if (expiresAt <= Date.now()) revokedSessions.delete(id);
    }
  }
  setSessionCookie(res, '', 0);
  res.json({ ok: true });
});

/* ----- clubs ----- */
app.get('/api/clubs', (_req, res) =>
  res.json(db.clubs.map((c) => ({
    ...c,
    upcoming: db.events.filter((e) => e.clubId === c.id && e.status === 'approved' && isUpcoming(e)).length,
    myMembership: _req.user?.role === 'student'
      ? db.memberships.find((membership) => membership.clubId === c.id && membership.userId === _req.user.id)?.status ?? null
      : undefined
  }))));

app.get('/api/clubs/:id', (req, res) => {
  const club = db.clubs.find((c) => c.id === req.params.id);
  if (!club) return res.status(404).json({ error: 'Club not found.' });
  const isAdmin = req.user?.role === 'admin' && req.user.clubId === club.id;
  const mine = req.user?.role === 'student' && db.memberships.find((m) => m.clubId === club.id && m.userId === req.user.id);
  const canSeeEvents = canViewClubEvents(req.user, club.id);
  const events = db.events
    .filter((e) => e.clubId === club.id && isUpcoming(e) && ((e.status === 'approved' && canSeeEvents) || (isAdmin && e.status !== 'cancelled')))
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((e) => view(e, req.user));
  res.json({
    ...club,
    events,
    myMembership: mine?.status ?? null,
    eventsRequireMembership: req.user?.role === 'student' && mine?.status !== 'member',
    membershipRequests: isAdmin
      ? db.memberships.filter((m) => m.clubId === club.id && m.status === 'pending').map((m) => ({ ...m, name: nameOf(m.userId) }))
      : undefined
  });
});

// Membership requests
app.post('/api/clubs/:id/membership', need('student'), wrap((req, res) => {
  if (!db.clubs.some((c) => c.id === req.params.id)) return res.status(404).json({ error: 'Club not found.' });
  const m = db.memberships.find((x) => x.clubId === req.params.id && x.userId === req.user.id);
  if (m?.status === 'member') return res.status(409).json({ error: 'You are already a member of this club.' });
  if (m?.status === 'pending') return res.status(409).json({ error: 'Your request is already pending.' });
  if (m) { m.status = 'pending'; m.at = new Date().toISOString(); }
  else db.memberships.push({ id: 'm' + db.nextId++, clubId: req.params.id, userId: req.user.id, status: 'pending', at: new Date().toISOString() });
  save();
  res.status(201).json({ status: 'pending' });
}));
app.post('/api/memberships/:id/decide', need('admin'), wrap((req, res) => {
  const m = db.memberships.find((x) => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Request not found.' });
  if (m.clubId !== req.user.clubId) return res.status(403).json({ error: 'You can only review requests for your own club.' });
  if (m.status !== 'pending') return res.status(400).json({ error: 'This request was already reviewed.' });
  if (!['approve', 'decline'].includes(req.body.decision)) return res.status(400).json({ error: 'Decision must be approve or decline.' });
  m.status = req.body.decision === 'approve' ? 'member' : 'declined';
  save();
  res.json(m);
}));

/* ----- events ----- */
app.get('/api/events', (req, res) =>
  res.json(db.events
    .filter((e) => e.status === 'approved' && isUpcoming(e) && (!req.query.clubId || e.clubId === req.query.clubId) && canViewClubEvents(req.user, e.clubId))
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((e) => view(e, req.user))));

app.get('/api/events/pending', need('officer'), (req, res) =>
  res.json(db.events.filter((e) => e.status === 'pending').sort((a, b) => a.start.localeCompare(b.start)).map((e) => view(e, req.user))));

app.post('/api/events', need('admin'), wrap((req, res) => {
  const { fields, clean } = validateEvent(req.body);
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Fix the highlighted fields.', fields });
  const e = { id: 'e' + db.nextId++, clubId: req.user.clubId, ...clean, status: 'pending', createdAt: new Date().toISOString(), rsvps: [] };
  db.events.push(e);
  save();
  res.status(201).json(view(e, req.user));
}));

// Club admin edits an event of their own club (pending, or rejected to resubmit).
app.patch('/api/events/:id', need('admin'), wrap((req, res) => {
  const e = getEvent(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found.' });
  if (e.clubId !== req.user.clubId) return res.status(403).json({ error: "You can only edit your own club's events." });
  if (!['pending', 'rejected'].includes(e.status)) return res.status(400).json({ error: 'Only pending or rejected events can be edited.' });
  const { fields, clean } = validateEvent(req.body);
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Fix the highlighted fields.', fields });
  Object.assign(e, clean, { status: 'pending' });
  save();
  res.json(view(e, req.user));
}));

// Club admin cancels an event; everyone with an RSVP is notified.
app.post('/api/events/:id/cancel', need('admin'), wrap((req, res) => {
  const e = getEvent(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found.' });
  if (e.clubId !== req.user.clubId) return res.status(403).json({ error: "You can only cancel your own club's events." });
  if (!['pending', 'approved'].includes(e.status)) return res.status(400).json({ error: 'This event cannot be cancelled.' });
  e.status = 'cancelled';
  e.rsvps.forEach((r) => notify(r.userId, e.id, 'cancelled', `${e.title} on ${when(e.start)} was cancelled by the club.`));
  save();
  res.json(view(e, req.user));
}));

// Officer decisions. Approval is blocked when the venue is already booked.
app.post('/api/events/:id/approve', need('officer'), wrap((req, res) => {
  const e = getEvent(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found.' });
  if (e.status !== 'pending') return res.status(400).json({ error: 'Only pending events can be approved.' });
  const s = new Date(e.start).getTime(), en = endOf(e);
  const clash = db.events.find((o) => o.id !== e.id && o.status === 'approved' && o.venue.toLowerCase() === e.venue.toLowerCase() &&
    new Date(o.start).getTime() < en && endOf(o) > s);
  if (clash) return res.status(409).json({ error: `${e.venue} is already booked for "${clash.title}" at that time.` });
  e.status = 'approved';
  save();
  res.json(view(e, req.user));
}));
app.post('/api/events/:id/reject', need('officer'), wrap((req, res) => {
  const e = getEvent(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found.' });
  if (e.status !== 'pending') return res.status(400).json({ error: 'Only pending events can be rejected.' });
  e.status = 'rejected';
  save();
  res.json(view(e, req.user));
}));

// RSVP: seats first, then the waiting list.
app.post('/api/events/:id/rsvp', need('student'), wrap((req, res) => {
  const e = getEvent(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found.' });
  if (!isClubMember(req.user, e.clubId)) return res.status(403).json({ error: 'Approved club membership is required to RSVP to this event.' });
  if (e.status !== 'approved') return res.status(400).json({ error: 'This event is not open for RSVPs.' });
  if (!isUpcoming(e)) return res.status(400).json({ error: 'This event has already finished.' });
  if (e.rsvps.some((r) => r.userId === req.user.id)) return res.status(409).json({ error: 'You already have an RSVP for this event.' });
  const goingCount = e.rsvps.filter((r) => r.status === 'going').length;
  e.rsvps.push({ userId: req.user.id, status: goingCount < e.capacity ? 'going' : 'waitlist', at: new Date().toISOString(), checkedIn: false, reminded: false });
  save();
  processReminders();
  res.status(201).json(view(e, req.user));
}));

// Cancelling a confirmed seat promotes the first person on the waiting list.
app.delete('/api/events/:id/rsvp', need('student'), wrap((req, res) => {
  const e = getEvent(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found.' });
  const i = e.rsvps.findIndex((r) => r.userId === req.user.id);
  if (i === -1) return res.status(404).json({ error: 'You have no RSVP for this event.' });
  const wasGoing = e.rsvps[i].status === 'going';
  e.rsvps.splice(i, 1);
  if (wasGoing) {
    const next = e.rsvps.find((r) => r.status === 'waitlist');
    if (next) {
      next.status = 'going';
      notify(next.userId, e.id, 'promoted', `A seat opened up. You are confirmed for ${e.title} on ${when(e.start)}.`);
    }
  }
  save();
  processReminders();
  res.json(view(e, req.user));
}));

// Check-in at the door: recorded once, repeating the request changes nothing.
app.post('/api/events/:id/checkin/:userId', need('admin', 'officer'), wrap((req, res) => {
  const e = getEvent(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found.' });
  if (req.user.role === 'admin' && req.user.clubId !== e.clubId) return res.status(403).json({ error: 'Not your club.' });
  const r = e.rsvps.find((x) => x.userId === req.params.userId && x.status === 'going');
  if (!r) return res.status(404).json({ error: 'That student has no confirmed seat.' });
  if (!r.checkedIn) { r.checkedIn = true; r.checkedInAt = new Date().toISOString(); save(); }
  res.json(view(e, req.user));
}));

/* ----- student's own data ----- */
app.get('/api/me/events', need('student'), (req, res) =>
  res.json(db.events.filter((e) => e.rsvps.some((r) => r.userId === req.user.id) && isUpcoming(e) && isClubMember(req.user, e.clubId))
    .sort((a, b) => a.start.localeCompare(b.start)).map((e) => view(e, req.user))));

app.get('/api/me/notifications', need('student'), (req, res) => {
  processReminders();
  res.json(db.notifications.filter((n) => n.userId === req.user.id).sort((a, b) => b.at.localeCompare(a.at)));
});
app.post('/api/me/notifications/read', need('student'), (req, res) => {
  db.notifications.forEach((n) => { if (n.userId === req.user.id) n.read = true; });
  save();
  res.json({ ok: true });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));

const clientDist = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

export default app;

const PORT = process.env.PORT || 3001;
if (process.env.RUN_AS_LIBRARY !== '1' && !process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => console.log(`Student Clubs & Events Hub running on port ${PORT}`));
}
