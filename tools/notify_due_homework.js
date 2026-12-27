#!/usr/bin/env node
/* Daily homework-due reminder via ntfy.sh (zero external dependencies, Node 20+).
   Reads RTDB school/assign and school/pastPapers using a Firebase Service Account JSON
   stored in FIREBASE_SERVICE_ACCOUNT, and sends an ntfy push notification to NTFY_TOPIC
   ONLY when at least one non-archived Set Work item or Year 11 Past Paper is due today.

   Environment variables:
     FIREBASE_SERVICE_ACCOUNT  JSON string of a Firebase service account key (GitHub Secret)
     NTFY_TOPIC                Private ntfy topic name (GitHub Secret; never logged)
     NTFY_SERVER               Optional server base URL (default: https://ntfy.sh)
     NTFY_TOKEN                Optional Bearer token for protected ntfy topics
     REMINDER_TZ               IANA timezone (default: Europe/Madrid — CET/CEST)
     CRON_SCHEDULE             Set by GitHub Actions (${{ github.event.schedule }}) for DST gating
     EVENT_NAME                Set by GitHub Actions (${{ github.event_name }})
     FORCE_TEST                'true' to send a test notification even when nothing is due today
     OVERRIDE_TODAY            Optional YYYY-MM-DD override for manual testing
*/
'use strict';

const crypto = require('crypto');

const RTDB_URL = 'https://elevenstudents-76f31-default-rtdb.europe-west1.firebasedatabase.app';
const ADMIN_URL = 'https://cakebreadscience.com/admin/';
const SUBJ_NAME = { B: 'Biology', C: 'Chemistry', P: 'Physics' };

/* Return { ymd: 'YYYY-MM-DD', offsetMin: number } for a Date in the given IANA timezone. */
function localDateInfo(date, tz) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(date).map(p => [p.type, p.value])
  );
  const ymd = `${parts.year}-${parts.month}-${parts.day}`;
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  const offsetMin = Math.round((asUtc - date.getTime()) / 60000);
  return { ymd, offsetMin };
}

/* DST gate so our dual-slot cron (05:45 UTC & 06:45 UTC) fires once at 07:45 local CET/CEST
   all year round, immune to GitHub Actions cron jitter. */
function shouldSkipDstSlot(cronSchedule, offsetMin) {
  if (!cronSchedule) return false;
  const s = String(cronSchedule).trim();
  if (s === '45 5 * * *') return offsetMin !== 120; // Summer CEST (UTC+2) slot
  if (s === '45 6 * * *') return offsetMin !== 60;  // Winter CET  (UTC+1) slot
  return false;
}

function b64url(input) {
  return Buffer.from(input).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function buildJwt(sa, scope, nowSec) {
  const iat = nowSec || Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email,
    scope,
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat,
    exp: iat + 3600
  }));
  const body = `${header}.${claim}`;
  const sig = crypto.createSign('RSA-SHA256').update(body).sign(sa.private_key);
  return `${body}.${b64url(sig)}`;
}

async function getAccessToken(sa, fetchFn = fetch) {
  const scope = 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email';
  const assertion = buildJwt(sa, scope);
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const res = await fetchFn(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    }),
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Google OAuth token exchange failed (HTTP ${res.status}): ${txt.slice(0, 160)}`);
  }
  const data = await res.json();
  if (!data || !data.access_token) throw new Error('Google OAuth response missing access_token');
  return data.access_token;
}

async function rtdbGet(path, accessToken, fetchFn = fetch) {
  const url = `${RTDB_URL}/${path}.json?access_token=${encodeURIComponent(accessToken)}`;
  const res = await fetchFn(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) {
    throw new Error(`RTDB read ${path} failed (HTTP ${res.status})`);
  }
  return res.json();
}

function formatAudience(a) {
  const yrs = Object.keys((a && a.years) || {}).filter(k => a.years[k]).sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)));
  const nStu = Object.keys((a && a.students) || {}).filter(k => a.students[k]).length;
  const bits = yrs.slice();
  if (nStu) bits.push(nStu === 1 ? '1 student' : `${nStu} students`);
  return bits.length ? bits.join(', ') : 'Set work';
}

function collectItems(assignMap, papersMap, todayYmd) {
  const dueToday = [];
  const upcoming = [];

  for (const [id, a] of Object.entries(assignMap || {})) {
    try {
      if (!a || typeof a !== 'object' || a.archived || !a.due) continue;
      const due = String(a.due).trim();
      const kind = a.type === 'test' ? 'test' : a.type === 'spaced' ? 'spaced' : 'practise';
      const line = `[${formatAudience(a)}] ${a.title || 'Untitled work'} (${kind})${a.note ? ' — ' + String(a.note).trim() : ''}`;
      if (due === todayYmd) dueToday.push({ id, due, kind: 'work', line });
      else if (due > todayYmd) upcoming.push({ id, due, kind: 'work', line });
    } catch (_) {}
  }

  for (const [id, p] of Object.entries(papersMap || {})) {
    try {
      if (!p || typeof p !== 'object' || p.archived || !p.due || !p.title) continue;
      const due = String(p.due).trim();
      const subj = SUBJ_NAME[p.subj] || p.subj || 'Science';
      const line = `[Y11 ${subj} Past Paper] ${p.title}${p.note ? ' — ' + String(p.note).trim() : ''}`;
      if (due === todayYmd) dueToday.push({ id, due, kind: 'pastPaper', line });
      else if (due > todayYmd) upcoming.push({ id, due, kind: 'pastPaper', line });
    } catch (_) {}
  }

  upcoming.sort((a, b) => a.due.localeCompare(b.due));
  return { dueToday, upcoming };
}

function buildMessage({ dueToday, upcoming, todayYmd, forceTest }) {
  if (dueToday.length > 0) {
    const n = dueToday.length;
    const title = n === 1 ? 'Homework due today' : `Homework due today (${n} items)`;
    const lines = dueToday.map(x => `• ${x.line}`);
    lines.push('', 'Tap to open Cakebread Science Admin.');
    return { title, body: lines.join('\n'), tags: 'books', priority: 'default' };
  }
  if (forceTest) {
    const lines = [
      'ntfy homework reminders are connected!',
      '',
      `Due today (${todayYmd}): none.`
    ];
    if (upcoming.length) {
      lines.push('', 'Next upcoming:');
      upcoming.slice(0, 4).forEach(x => lines.push(`• ${x.due} — ${x.line}`));
    }
    return { title: 'Cakebread Science test reminder', body: lines.join('\n'), tags: 'white_check_mark', priority: 'default' };
  }
  return null;
}

async function sendNtfy({ server, topic, token, title, body, tags, priority }, fetchFn = fetch) {
  const base = String(server || 'https://ntfy.sh').replace(/\/+$/, '');
  const cleanTopic = String(topic || '').trim().replace(/^\/+/, '');
  if (!cleanTopic) throw new Error('NTFY_TOPIC is empty');
  const prioMap = { min: 1, low: 2, default: 3, high: 4, urgent: 5, max: 5 };
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (token) headers['Authorization'] = `Bearer ${String(token).trim()}`;
  const payload = JSON.stringify({
    topic: cleanTopic,
    title: String(title || 'Homework due today'),
    message: String(body || ''),
    tags: String(tags || 'books').split(',').map(s => s.trim()).filter(Boolean),
    priority: prioMap[String(priority || 'default').toLowerCase()] || 3,
    click: ADMIN_URL
  });
  const res = await fetchFn(base, {
    method: 'POST',
    headers,
    body: payload,
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`ntfy delivery failed (HTTP ${res.status}): ${txt.slice(0, 120)}`);
  }
}

async function main() {
  const tz = process.env.REMINDER_TZ || 'Europe/Madrid';
  const eventName = process.env.EVENT_NAME || '';
  const cronSchedule = process.env.CRON_SCHEDULE || '';
  const forceTest = String(process.env.FORCE_TEST || '').toLowerCase() === 'true';
  const { ymd, offsetMin } = localDateInfo(new Date(), tz);
  const todayYmd = /^\d{4}-\d{2}-\d{2}$/.test(process.env.OVERRIDE_TODAY || '') ? process.env.OVERRIDE_TODAY : ymd;

  if (eventName === 'schedule' && shouldSkipDstSlot(cronSchedule, offsetMin)) {
    console.log(`Skipping off-season DST cron slot (${cronSchedule}, local ${tz} offset=${offsetMin}m).`);
    return;
  }

  const saRaw = (process.env.FIREBASE_SERVICE_ACCOUNT || '').trim();
  const topic = (process.env.NTFY_TOPIC || '').trim();
  if (!saRaw || !topic) {
    const missing = [!saRaw && 'FIREBASE_SERVICE_ACCOUNT', !topic && 'NTFY_TOPIC'].filter(Boolean).join(', ');
    if (eventName === 'schedule') {
      console.log(`Reminder not configured yet (missing GitHub Secret: ${missing}). Skipping silently.`);
      return;
    }
    throw new Error(`Missing required GitHub Secret(s): ${missing}`);
  }

  let sa;
  try { sa = JSON.parse(saRaw); }
  catch (e) { throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON'); }
  if (!sa.client_email || !sa.private_key) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT JSON must include client_email and private_key');
  }

  const accessToken = await getAccessToken(sa);
  const [assignMap, papersMap] = await Promise.all([
    rtdbGet('school/assign', accessToken),
    rtdbGet('school/pastPapers', accessToken)
  ]);

  const { dueToday, upcoming } = collectItems(assignMap, papersMap, todayYmd);
  console.log(`Checked ${todayYmd} (${tz}): ${dueToday.length} due today, ${upcoming.length} upcoming.`);

  const msg = buildMessage({ dueToday, upcoming, todayYmd, forceTest });
  if (!msg) {
    console.log('Nothing due today — no notification sent.');
    return;
  }

  await sendNtfy({
    server: process.env.NTFY_SERVER || 'https://ntfy.sh',
    topic,
    token: process.env.NTFY_TOKEN || '',
    ...msg
  });
  console.log(`Notification sent via ntfy (${dueToday.length} due item(s)${forceTest ? ', test mode' : ''}).`);
}

if (require.main === module) {
  main().catch(err => {
    console.error('Homework reminder error:', err && err.message ? err.message : err);
    process.exit(1);
  });
}

module.exports = { localDateInfo, shouldSkipDstSlot, buildJwt, collectItems, buildMessage, sendNtfy };
