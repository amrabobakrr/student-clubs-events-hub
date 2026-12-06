import { useEffect, useState, useCallback } from 'react';
import { api } from './api';

const fmtDay = (iso) => new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const fmtTime = (iso, mins) => {
  const s = new Date(iso), e = new Date(s.getTime() + mins * 60000);
  const t = (d) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${t(s)} to ${t(e)}`;
};
const toLocalInput = (iso) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

/* One square per seat: filled = taken. Falls back to a bar for large rooms. */
function SeatMeter({ going, capacity }) {
  if (capacity > 40)
    return <div className="bar" role="img" aria-label={`${going} of ${capacity} seats taken`}><span style={{ width: `${(going / capacity) * 100}%` }} /></div>;
  return (
    <div className="pips" role="img" aria-label={`${going} of ${capacity} seats taken`}>
      {Array.from({ length: capacity }, (_, i) => <i key={i} className={i < going ? 'on' : ''} />)}
    </div>
  );
}

function EventCard({ e, me, act, showClub = true, onClub, children }) {
  const d = new Date(e.start);
  const full = e.seatsLeft === 0;
  const live = e.status === 'approved';
  return (
    <article className={`event ${live ? '' : 'muted'}`}>
      <div className="date"><b>{d.getDate()}</b><span>{d.toLocaleDateString(undefined, { month: 'short' })}</span></div>
      <div className="body">
        <h3>{e.title}</h3>
        <p className="meta">
          {showClub && <><button className="link" onClick={() => onClub?.(e.clubId)}>{e.clubName}</button>, </>}
          {fmtDay(e.start)}, {fmtTime(e.start, e.durationMin)}, {e.venue}
        </p>
        {e.description && <p className="desc">{e.description}</p>}
        {e.status !== 'cancelled' && (
          <>
            <SeatMeter going={e.going} capacity={e.capacity} />
            <p className="seats">
              {full ? `0 seats left, ${e.waitlist} on the waiting list. New RSVPs join the waiting list.` : `${e.seatsLeft} of ${e.capacity} seats left`}
            </p>
          </>
        )}
        {children}
      </div>
      <div className="side">
        {e.status === 'pending' && <span className="tag wait">Awaiting approval</span>}
        {e.status === 'rejected' && <span className="tag bad">Rejected</span>}
        {e.status === 'cancelled' && <span className="tag bad">Cancelled</span>}
        {me?.role === 'student' && live && (
          e.myStatus === 'going' ? (
            <><span className="tag ok">Seat reserved</span><button className="ghost" onClick={() => act(() => api.cancel(e.id), 'RSVP cancelled')}>Cancel RSVP</button></>
          ) : e.myStatus === 'waitlist' ? (
            <><span className="tag wait">Waiting list #{e.myWaitlistPosition}</span><button className="ghost" onClick={() => act(() => api.cancel(e.id), 'Left the waiting list')}>Leave list</button></>
          ) : (
            <button className="primary" onClick={() => act(() => api.rsvp(e.id), full ? 'Added to the waiting list' : 'Seat reserved')}>
              {full ? 'Join waiting list' : 'Reserve a seat'}
            </button>
          )
        )}
      </div>
    </article>
  );
}

function Attendees({ e, act }) {
  if (!e.attendees?.length) return null;
  return (
    <ul className="attendees">
      {e.attendees.map((a) => (
        <li key={a.userId}>
          <span>{a.name}</span>
          {a.status === 'waitlist' ? <em className="tag wait">Waiting</em> : (
            <label className="check">
              <input type="checkbox" checked={a.checkedIn} disabled={a.checkedIn}
                onChange={() => act(() => api.checkin(e.id, a.userId), 'Checked in')} />
              {a.checkedIn ? 'Checked in' : 'Check in'}
            </label>
          )}
        </li>
      ))}
    </ul>
  );
}

function Empty({ children }) { return <p className="empty">{children}</p>; }

function Discover({ me, act, openClub, tick }) {
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('');
  const selectedClub = clubs.find((club) => club.id === filter);
  useEffect(() => { api.clubs().then(setClubs); }, [tick]);
  useEffect(() => { api.events(filter).then(setEvents); }, [tick, me?.id, filter]);
  return (
    <>
      <h2>Clubs</h2>
      <div className="clubs">
        {clubs.map((c) => (
          <button key={c.id} className="club" onClick={() => openClub(c.id)}>
            <strong>{c.name}</strong><span>{c.upcoming} upcoming</span>
          </button>
        ))}
      </div>
      <h2>Upcoming events</h2>
      <div className="chips" role="group" aria-label="Filter events by club">
        <button className={`chip ${filter === '' ? 'active' : ''}`} aria-pressed={filter === ''} onClick={() => setFilter('')}>All clubs</button>
        {clubs.map((c) => (
          <button key={c.id} className={`chip ${filter === c.id ? 'active' : ''}`} aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>{c.name}</button>
        ))}
      </div>
      {events.length === 0
        ? <Empty>
          {me.role === 'student' && filter && selectedClub?.myMembership !== 'member'
            ? selectedClub?.myMembership === 'pending'
              ? 'Your membership request is pending. Club events will appear here after approval.'
              : 'Request membership in this club to see its events.'
            : filter ? 'This club has no approved upcoming events.' : 'No approved events for your club memberships yet.'}
        </Empty>
        : events.map((e) => <EventCard key={e.id} e={e} me={me} act={act} onClub={openClub} />)}
    </>
  );
}

function ClubPage({ id, me, act, back, tick }) {
  const [club, setClub] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { setMissing(false); api.club(id).then(setClub).catch(() => setMissing(true)); }, [id, tick, me?.id]);
  if (missing) return <><button className="link" onClick={back}>Back to all clubs</button><Empty>We could not find that club.</Empty></>;
  if (!club) return null;
  const m = club.myMembership;
  return (
    <>
      <button className="link" onClick={back}>Back to all clubs</button>
      <h2 className="club-title">{club.name}</h2>
      <p className="lead">{club.description}</p>
      {me.role === 'student' && (
        <p className="member">
          {m === 'member' && <span className="tag ok">You are a member</span>}
          {m === 'pending' && <span className="tag wait">Membership request pending</span>}
          {(m === null || m === 'declined') && (
            <button className="ghost" onClick={() => act(() => api.requestMembership(club.id), 'Membership request sent')}>
              {m === 'declined' ? 'Request membership again' : 'Request membership'}
            </button>
          )}
        </p>
      )}
      <h2>Upcoming events</h2>
      {club.eventsRequireMembership ? (
        <Empty>
          {m === 'pending'
            ? 'Your membership request is pending. Club events will appear here after approval.'
            : 'Approved club events are visible to members. Request membership to see them.'}
        </Empty>
      ) : club.events.length === 0 ? <Empty>This club has no upcoming events.</Empty> :
        club.events.map((e) => <EventCard key={e.id} e={e} me={me} act={act} showClub={false} />)}
    </>
  );
}

function MyEvents({ me, act, tick, openClub }) {
  const [events, setEvents] = useState([]);
  const [notes, setNotes] = useState([]);
  useEffect(() => { api.myEvents().then(setEvents); api.notifications().then(setNotes); }, [tick, me?.id]);
  const unread = notes.filter((n) => !n.read).length;
  const groups = {};
  events.forEach((e) => {
    const k = new Date(e.start).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    (groups[k] ||= []).push(e);
  });
  return (
    <>
      {notes.length > 0 && (
        <section>
          <h2>Notifications</h2>
          <ul className="notes">
            {notes.slice(0, 5).map((n) => <li key={n.id} className={n.read ? '' : 'unread'}>{n.message}</li>)}
          </ul>
          {unread > 0 && <button className="ghost" onClick={() => act(() => api.markRead())}>Mark all as read</button>}
        </section>
      )}
      {!events.length ? <Empty>You have no events yet. Reserve a seat from Discover and it will show up here.</Empty> :
        Object.entries(groups).map(([month, list]) => (
          <section key={month}>
            <h2>{month}</h2>
            {list.map((e) => <EventCard key={e.id} e={e} me={me} act={act} onClub={openClub} />)}
          </section>
        ))}
    </>
  );
}

const BLANK = { title: '', description: '', start: '', durationMin: 60, venue: '', capacity: 20 };

function ManageClub({ me, act, tick }) {
  const [club, setClub] = useState(null);
  const [f, setF] = useState(BLANK);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  useEffect(() => { api.club(me.clubId).then(setClub); }, [tick, me.clubId]);
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value });
  const reset = () => { setF(BLANK); setEditing(null); setErrors({}); };
  const submit = async (ev) => {
    ev.preventDefault();
    const body = { ...f, start: f.start ? new Date(f.start).toISOString() : '' };
    const r = editing
      ? await act(() => api.editEvent(editing, body), 'Changes saved and sent for approval')
      : await act(() => api.createEvent(body), 'Sent to Student Affairs for approval');
    if (r.ok) reset(); else setErrors(r.err.fields || {});
  };
  const startEdit = (e) => {
    setEditing(e.id);
    setErrors({});
    setF({ title: e.title, description: e.description, start: toLocalInput(e.start), durationMin: e.durationMin, venue: e.venue, capacity: e.capacity });
    window.scrollTo(0, 0);
  };
  const field = (k, label, props = {}) => (
    <label>{label}
      <input value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <small className="err">{errors[k]}</small>}
    </label>
  );
  return (
    <>
      <h2>{editing ? 'Edit event' : 'Create an event'}</h2>
      <form className="form" onSubmit={submit} noValidate>
        {field('title', 'Title')}
        <label>Description
          <textarea rows="2" value={f.description} onChange={set('description')} aria-invalid={!!errors.description} />
          {errors.description && <small className="err">{errors.description}</small>}
        </label>
        <div className="row">
          {field('start', 'Starts', { type: 'datetime-local' })}
          {field('durationMin', 'Duration (minutes)', { type: 'number', min: 15, step: 15 })}
        </div>
        <div className="row">
          {field('venue', 'Venue')}
          {field('capacity', 'Seats', { type: 'number', min: 1 })}
        </div>
        <div className="actions">
          <button className="primary">{editing ? 'Save and resubmit' : 'Submit for approval'}</button>
          {editing && <button type="button" className="ghost" onClick={reset}>Discard changes</button>}
        </div>
      </form>

      {club?.membershipRequests?.length > 0 && (
        <>
          <h2>Membership requests</h2>
          <ul className="attendees card">
            {club.membershipRequests.map((m) => (
              <li key={m.id}>
                <span>{m.name}</span>
                <span className="actions">
                  <button className="primary" onClick={() => act(() => api.decideMembership(m.id, 'approve'), 'Member approved')}>Approve</button>
                  <button className="ghost" onClick={() => act(() => api.decideMembership(m.id, 'decline'), 'Request declined')}>Decline</button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>{club?.name} events</h2>
      {club?.events.length === 0 && <Empty>No events yet. Create one above.</Empty>}
      {club?.events.map((e) => (
        <EventCard key={e.id} e={e} me={me} act={act} showClub={false}>
          <Attendees e={e} act={act} />
          {['pending', 'rejected', 'approved'].includes(e.status) && (
            <div className="actions">
              {e.status !== 'approved' && <button className="ghost" onClick={() => startEdit(e)}>Edit</button>}
              <button className="ghost danger" onClick={() => window.confirm(`Cancel "${e.title}"? Students with an RSVP will be notified.`) && act(() => api.cancelEvent(e.id), 'Event cancelled')}>Cancel event</button>
            </div>
          )}
        </EventCard>
      ))}
    </>
  );
}

function Approvals({ me, act, tick }) {
  const [events, setEvents] = useState([]);
  useEffect(() => { api.pending().then(setEvents); }, [tick]);
  if (!events.length) return <Empty>Nothing waiting for approval.</Empty>;
  return events.map((e) => (
    <EventCard key={e.id} e={e} me={me} act={act}>
      <div className="actions">
        <button className="primary" onClick={() => act(() => api.approve(e.id), 'Event approved and published')}>Approve</button>
        <button className="ghost" onClick={() => act(() => api.reject(e.id), 'Event rejected')}>Reject</button>
      </div>
    </EventCard>
  ));
}

function CheckIn({ me, act, tick }) {
  const [events, setEvents] = useState([]);
  useEffect(() => { api.events().then(setEvents); }, [tick, me.id]);
  if (!events.length) return <Empty>No approved events to check people into.</Empty>;
  return events.map((e) => (
    <EventCard key={e.id} e={e} me={me} act={act}>
      {e.attendees?.length ? <Attendees e={e} act={act} /> : <p className="seats">No RSVPs yet.</p>}
    </EventCard>
  ));
}

function PasswordVisibilityButton({ visible, onToggle, label }) {
  return (
    <button
      className="password-toggle"
      type="button"
      aria-label={`${visible ? 'Hide' : 'Show'} ${label}`}
      aria-pressed={visible}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        {!visible && <path d="m3 3 18 18" />}
      </svg>
    </button>
  );
}

function LoginPage({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const demoAccounts = [
    { label: 'Mohab', username: 'mohab', password: 'student-demo-26' },
    { label: 'Yassin', username: 'yassin', password: 'student5-demo-26' },
    { label: 'Adham', username: 'adham', password: 'student6-demo-26' },
    { label: 'Moamen', username: 'moamen', password: 'student7-demo-26' },
    { label: 'Club Admin — Amr', username: 'amr.admin', password: 'amr-admin-demo-26' },
    { label: 'Club Admin — Dr Doaa', username: 'doaa.admin', password: 'doaa-admin-demo-26' },
    { label: 'Student Affairs — Dr Cherry', username: 'cherry.officer', password: 'cherry-officer-demo-26' }
  ];

  const submit = async (event) => {
    event.preventDefault();
    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = isRegistering
        ? await api.register(name, email, password)
        : await api.login(username, password);
      onLogin(result.user);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <p className="eyebrow">Student Clubs &amp; Events Hub</p>
        <h1 id="login-title">{isRegistering ? 'Create a student account' : 'Sign in'}</h1>
        <p className="lead">
          {isRegistering
            ? 'Register with your student email. New accounts receive student access.'
            : 'Sign in with your account to discover events or manage a club.'}
        </p>
        <form className="form login-form" onSubmit={submit}>
          {isRegistering ? (
            <>
              <label htmlFor="registration-name">Full name
                <input id="registration-name" autoComplete="name" minLength={2} maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label htmlFor="registration-email">Student email
                <input id="registration-email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label htmlFor="registration-password">Password
                <span className="password-field">
                  <input id="registration-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} />
                  <PasswordVisibilityButton visible={showPassword} onToggle={() => setShowPassword(!showPassword)} label="password" />
                </span>
              </label>
              <label htmlFor="confirm-password">Confirm password
                <span className="password-field">
                  <input id="confirm-password" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
                  <PasswordVisibilityButton visible={showConfirmPassword} onToggle={() => setShowConfirmPassword(!showConfirmPassword)} label="confirm password" />
                </span>
              </label>
            </>
          ) : (
            <>
              <label htmlFor="username">Username or student email
                <input id="username" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} />
              </label>
              <label htmlFor="password">Password
                <span className="password-field">
                  <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
                  <PasswordVisibilityButton visible={showPassword} onToggle={() => setShowPassword(!showPassword)} label="password" />
                </span>
              </label>
            </>
          )}
          {error && <p className="err" role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy ? (isRegistering ? 'Creating account…' : 'Signing in…') : (isRegistering ? 'Create account' : 'Sign in')}
          </button>
        </form>
        <p className="auth-switch">
          {isRegistering ? 'Already registered?' : 'New student?'}
          {' '}
          <button className="link" type="button" onClick={() => { setIsRegistering(!isRegistering); setError(''); }}>
            {isRegistering ? 'Back to sign in' : 'Create an account'}
          </button>
        </p>
        {!isRegistering && (
          <div className="demo-accounts">
            <h2>Demo accounts</h2>
            <div className="actions">
              {demoAccounts.map((account) => (
                <button key={account.username} className="ghost" type="button" onClick={() => { setUsername(account.username); setPassword(account.password); setError(''); }}>
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function SignedOutPage({ onSignIn }) {
  return (
    <main className="login-shell">
      <section className="login-card signed-out-card" aria-labelledby="signed-out-title">
        <p className="eyebrow">Student Clubs &amp; Events Hub</p>
        <h1 id="signed-out-title">You are signed out</h1>
        <p className="lead">Your session has ended. Sign in again when you are ready to continue.</p>
        <button className="primary" onClick={onSignIn}>Sign in again</button>
      </section>
    </main>
  );
}

export default function App() {
  const [me, setMe] = useState(undefined);
  const [checkingSession, setCheckingSession] = useState(true);
  const [signedOut, setSignedOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [tab, setTab] = useState('discover');
  const [clubId, setClubId] = useState(null);
  const [tick, setTick] = useState(0);
  const [toast, setToast] = useState(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    api.me()
      .then((result) => setMe(result.user))
      .catch(() => setMe(null))
      .finally(() => setCheckingSession(false));
  }, []);
  useEffect(() => {
    if (me?.role === 'student') api.notifications().then((n) => setUnread(n.filter((x) => !x.read).length)).catch(() => {});
  }, [me, tick]);

  const flash = (msg, bad) => { setToast({ msg, bad }); setTimeout(() => setToast(null), 3500); };
  const act = useCallback(async (fn, okMsg) => {
    try { const data = await fn(); if (okMsg) flash(okMsg); setTick((t) => t + 1); return { ok: true, data }; }
    catch (err) { flash(err.message, true); return { ok: false, err }; }
  }, []);

  const openClub = (id) => { setTab('discover'); setClubId(id); window.scrollTo(0, 0); };
  const signOut = async () => {
    setSigningOut(true);
    try {
      await api.logout();
      setMe(null);
      setSignedOut(true);
      setUnread(0);
      setTab('discover');
      setClubId(null);
    } catch (error) {
      flash(error.message, true);
    } finally {
      setSigningOut(false);
    }
  };
  if (checkingSession) return <main className="login-shell"><p role="status">Checking your session…</p></main>;
  if (!me) {
    if (signedOut) return <SignedOutPage onSignIn={() => setSignedOut(false)} />;
    return <LoginPage onLogin={(user) => { setMe(user); setSignedOut(false); setTab('discover'); }} />;
  }

  const tabs = [['discover', 'Discover'],
    ...(me.role === 'student' ? [['mine', unread ? `My events (${unread})` : 'My events']] : []),
    ...(me.role === 'admin' ? [['manage', 'Manage club']] : []),
    ...(me.role === 'officer' ? [['approvals', 'Approvals'], ['checkin', 'Check-in']] : [])];

  return (
    <>
      <header>
        <div className="brand">Campus Clubs</div>
        <div className="who"><span>Signed in as <strong>{me.name}</strong></span><button className="header-signout" onClick={signOut} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button></div>
      </header>
      <nav>
        {tabs.map(([k, label]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => { setTab(k); setClubId(null); }}>{label}</button>
        ))}
      </nav>
      <main>
        {tab === 'discover' && (clubId
          ? <ClubPage id={clubId} me={me} act={act} tick={tick} back={() => setClubId(null)} />
          : <Discover me={me} act={act} tick={tick} openClub={openClub} />)}
        {tab === 'mine' && <MyEvents me={me} act={act} tick={tick} openClub={openClub} />}
        {tab === 'manage' && <ManageClub me={me} act={act} tick={tick} />}
        {tab === 'approvals' && <Approvals me={me} act={act} tick={tick} />}
        {tab === 'checkin' && <CheckIn me={me} act={act} tick={tick} />}
      </main>
      {toast && <div className={`toast ${toast.bad ? 'bad' : ''}`} role="status">{toast.msg}</div>}
    </>
  );
}
