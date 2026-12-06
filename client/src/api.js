async function req(method, url, body) {
  const response = await fetch('/api' + url, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong. Try again.');
    error.fields = data.fields;
    throw error;
  }
  return data;
}

export const api = {
  login: (username, password) => req('POST', '/auth/login', { username, password }),
  register: (name, email, password) => req('POST', '/auth/register', { name, email, password }),
  me: () => req('GET', '/auth/me'),
  logout: () => req('POST', '/auth/logout'),
  clubs: () => req('GET', '/clubs'),
  club: (id) => req('GET', `/clubs/${id}`),
  events: (clubId) => req('GET', '/events' + (clubId ? `?clubId=${clubId}` : '')),
  myEvents: () => req('GET', '/me/events'),
  pending: () => req('GET', '/events/pending'),
  createEvent: (body) => req('POST', '/events', body),
  editEvent: (id, body) => req('PATCH', `/events/${id}`, body),
  cancelEvent: (id) => req('POST', `/events/${id}/cancel`),
  approve: (id) => req('POST', `/events/${id}/approve`),
  reject: (id) => req('POST', `/events/${id}/reject`),
  rsvp: (id) => req('POST', `/events/${id}/rsvp`),
  cancel: (id) => req('DELETE', `/events/${id}/rsvp`),
  checkin: (id, userId) => req('POST', `/events/${id}/checkin/${userId}`),
  requestMembership: (clubId) => req('POST', `/clubs/${clubId}/membership`),
  decideMembership: (id, decision) => req('POST', `/memberships/${id}/decide`, { decision }),
  notifications: () => req('GET', '/me/notifications'),
  markRead: () => req('POST', '/me/notifications/read')
};
