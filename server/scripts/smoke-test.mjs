#!/usr/bin/env node
// End-to-end smoke test against a RUNNING API + seeded database.
//   API_URL=http://localhost:4000 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run test:smoke
const API = process.env.API_URL || 'http://localhost:4000';
const EMAIL = process.env.ADMIN_EMAIL;
const PASSWORD = process.env.ADMIN_PASSWORD;

if (!EMAIL || !PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running the smoke test.');
  process.exit(1);
}

let passed = 0, failed = 0;
const check = (name, ok, extra = '') => {
  ok ? passed++ : failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + extra}`);
};
async function call(method, path, { body, token } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
}
const tomorrow = () => new Date(Date.now() + 36 * 3600e3).toISOString().slice(0, 10);

const health = await call('GET', '/health');
check('health endpoint reports database up', health.status === 200 && health.data?.database === 'up', JSON.stringify(health));

// 1. admin login
const bad = await call('POST', '/auth/login', { body: { email: EMAIL, password: 'wrong-password' } });
check('login rejects wrong password (401)', bad.status === 401, bad.status);
const login = await call('POST', '/auth/login', { body: { email: EMAIL, password: PASSWORD } });
const token = login.data?.accessToken;
check('1. administrator can log in', login.status === 200 && !!token, JSON.stringify(login));
const me = await call('GET', '/auth/me', { token });
check('GET /auth/me returns the admin', me.status === 200 && me.data?.email === EMAIL);
check('admin routes reject missing token (401)', (await call('GET', '/admin/dashboard')).status === 401);
check('admin routes reject garbage token (401)', (await call('GET', '/admin/dashboard', { token: 'abc.def.ghi' })).status === 401);

// 2. public services
const svc = await call('GET', '/services');
check('2. public services load from backend', svc.status === 200 && Array.isArray(svc.data) && svc.data.length >= 5, JSON.stringify(svc).slice(0, 200));
const serviceId = svc.data?.[0]?.id;

// 3-4. appointment
const appt = {
  customerName: 'Test Customer', phone: '+254 700 000 111', vehicleMake: 'Toyota', vehicleModel: 'Axio',
  registrationNumber: 'kaa 000a', serviceId, preferredDate: tomorrow(), preferredTime: '10:00',
  description: 'Scratches on the rear bumper and a faded bonnet.',
};
const created = await call('POST', '/appointments', { body: appt });
check('3. customer can submit an appointment request', created.status === 201 && created.data?.status === 'PENDING', JSON.stringify(created));
check('past dates are rejected (400)', (await call('POST', '/appointments', { body: { ...appt, preferredDate: '2020-01-01' } })).status === 400);
check('missing fields are rejected (400)', (await call('POST', '/appointments', { body: { customerName: 'x' } })).status === 400);
check('unexpected fields are rejected (400)', (await call('POST', '/appointments', { body: { ...appt, status: 'COMPLETED' } })).status === 400);
check('honeypot spam is rejected (400)', (await call('POST', '/appointments', { body: { ...appt, website: 'http://spam' } })).status === 400);

// 5. admin views it
const list = await call('GET', '/admin/appointments?search=Test%20Customer&status=PENDING', { token });
const found = list.data?.items?.find((a) => a.id === created.data?.id);
check('4/5. appointment is saved and visible to the admin', list.status === 200 && !!found, JSON.stringify(list).slice(0, 200));
check('appointment registration stored upper-case', found?.registrationNumber === 'KAA 000A');

// 6. status changes
const skip = await call('PATCH', `/admin/appointments/${created.data?.id}/status`, { token, body: { status: 'COMPLETED' } });
check('invalid status jump is rejected (400)', skip.status === 400);
let ok = true;
for (const status of ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED']) {
  const r = await call('PATCH', `/admin/appointments/${created.data?.id}/status`, { token, body: { status } });
  ok = ok && r.status === 200 && r.data?.status === status;
}
check('6. admin can move appointment PENDING→CONFIRMED→IN_PROGRESS→COMPLETED', ok);

// 7. enquiry
const enq = await call('POST', '/enquiries', { body: { name: 'Test Person', email: 'test@example.com', subject: 'Quote question', message: 'Can you tell me about a respray?' } });
check('7. customer can submit an enquiry', enq.status === 201 && !!enq.data?.id, JSON.stringify(enq));
const enqList = await call('GET', '/admin/enquiries?isRead=false', { token });
check('admin sees the enquiry in unread list', enqList.data?.items?.some((e) => e.id === enq.data?.id));
const read = await call('PATCH', `/admin/enquiries/${enq.data?.id}/read`, { token });
check('admin can mark enquiry read', read.status === 200 && read.data?.isRead === true);

// 8. service management
const newSvc = await call('POST', '/admin/services', { token, body: { name: 'Smoke Test Service', description: 'Temporary service created by the smoke test.', category: 'DETAILING', startingPrice: 1500, features: ['A', 'B'], benefits: ['C'] } });
check('8a. admin can create a service', newSvc.status === 201 && newSvc.data?.slug === 'smoke-test-service', JSON.stringify(newSvc));
const upd = await call('PATCH', `/admin/services/${newSvc.data?.id}`, { token, body: { isActive: false } });
check('8b. admin can deactivate a service', upd.status === 200 && upd.data?.isActive === false);
const pub = await call('GET', '/services');
check('inactive service is hidden from the public list', !pub.data?.some((s) => s.id === newSvc.data?.id));
const del = await call('DELETE', `/admin/services/${newSvc.data?.id}`, { token });
check('8c. admin can delete a service', del.status === 200 && del.data?.deleted === true);
check('unknown service returns 404', (await call('GET', '/services/does-not-exist')).status === 404);

// 9. gallery
const gal = await call('GET', '/gallery?category=BODY_WORKS');
check('9a. public gallery loads and filters by category', gal.status === 200 && gal.data?.length > 0 && gal.data.every((g) => g.category === 'BODY_WORKS'));
const g = await call('POST', '/admin/gallery', { token, body: { title: 'Smoke item', category: 'BODY_WORKS', imageUrl: 'https://example.com/a.jpg' } });
check('9b. admin can add a gallery entry', g.status === 201);
check('9c. admin can edit then delete it', (await call('PATCH', `/admin/gallery/${g.data?.id}`, { token, body: { title: 'Smoke item 2' } })).data?.title === 'Smoke item 2'
  && (await call('DELETE', `/admin/gallery/${g.data?.id}`, { token })).status === 200);

// settings
const set = await call('GET', '/settings');
check('public settings load (no AI secrets/info exposed)', set.status === 200 && set.data?.businessName && !('aiBusinessInfo' in set.data));
const setU = await call('PATCH', '/admin/settings', { token, body: { tagline: set.data.tagline } });
check('admin can update settings', setU.status === 200);
check('settings validation rejects bad whatsapp (400)', (await call('PATCH', '/admin/settings', { token, body: { whatsapp: '+254 abc' } })).status === 400);

// 10. chat
const chat = await call('POST', '/chat/message', { body: { messages: [{ role: 'user', content: 'What is the difference between body works and spray painting?' }] } });
check(`10. AI assistant replies (mode: ${chat.data?.mode})`, chat.status === 200 && !!chat.data?.reply && ['ai', 'fallback'].includes(chat.data?.mode), JSON.stringify(chat));
const price = await call('POST', '/chat/message', { body: { messages: [{ role: 'user', content: 'how much for a respray?' }] } });
check('assistant does not invent a price', !/KES\s?\d/.test(price.data?.reply ?? '') || /starting/i.test(price.data?.reply ?? ''));
check('chat rejects oversize message (400)', (await call('POST', '/chat/message', { body: { messages: [{ role: 'user', content: 'x'.repeat(1500) }] } })).status === 400);
const ai = await call('GET', '/admin/ai-settings', { token });
check('AI settings status never exposes the API key', ai.status === 200 && !JSON.stringify(ai.data).includes('sk-'));

const dash = await call('GET', '/admin/dashboard', { token });
check('dashboard returns real counts', dash.status === 200 && dash.data?.stats?.totalAppointments >= 1 && dash.data?.stats?.activeServices >= 5);

// cleanup: remove the test appointment + enquiry
await call('DELETE', `/admin/appointments/${created.data?.id}`, { token });
await call('DELETE', `/admin/enquiries/${enq.data?.id}`, { token });

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
