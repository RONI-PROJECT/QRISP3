/**
 * Smoke test jalur mutasi per-akun (jalankan dengan PGlite, tanpa Postgres):
 *   1. boot server di PORT 3999 (PGLITE_DIR terpisah)
 *   2. register + login user
 *   3. buat akun mutasi → dapat token mut_...
 *   4. /api/mutasi/test (parsing)
 *   5. buat transaksi user (charge) → /api/mutasi/in dengan teks notifikasi
 *   6. cek transaksi jadi PAID + event tercatat di /api/user/mutasi/events
 *   7. isolasi: token user ini TIDAK boleh match transaksi user lain
 *   8. key global (MUTASI_SECRET) tetap match lintas merchant
 */
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 3999;
const BASE = `http://127.0.0.1:${PORT}`;

const tlv = ([tag, value]) => tag + String(value.length).padStart(2, '0') + value;
// QRIS statis dummy yang valid (punya tag 58) — hanya buat generator QR lokal
const QRIS_STRING = [
  ['00', '01'], ['01', '12'],
  ['26', '0014COM.GO-JEK.WWW02181234567890123456'],
  ['52', '0000'], ['53', '360'], ['54', '25000'],
  ['58', 'ID'], ['59', 'G2CS TEST'], ['60', 'JAKARTA'],
].map(tlv).join('');

rmSync('/tmp/pglite-smoke', { recursive: true, force: true });

const child = spawn('node', ['scripts/run-server.mjs'], {
  cwd: ROOT,
  env: {
    ...process.env,
    PORT: String(PORT),
    PGLITE_DIR: '/tmp/pglite-smoke',
    DATABASE_URL: '',            // paksa PGlite
    QRIS_STRING,
    API_KEY: 'test-key-123',
    MUTASI_SECRET: 'global-secret',
    WEBHOOK_SECRET: 'test-webhook-secret',
    UNIQUE_AMOUNT: '0',          // nominal persis biar gampang dipasangkan
    EXPIRE_MINUTES: '30',
    TURNSTILE_SECRET_KEY: '',    // captcha dilewati di smoke test
    TURNSTILE_SITE_KEY: '',
    PUBLIC_URL: `http://127.0.0.1:${PORT}`,
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
child.stdout.on('data', (d) => process.stdout.write('[srv] ' + d));
child.stderr.on('data', (d) => process.stdout.write('[srv-err] ' + d));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`).catch(() => null);
      if (r && r.ok) return true;
    } catch {}
    await sleep(500);
  }
  throw new Error('server tidak mau naik');
}

async function api(method, url, { body, cookie } = {}) {
  const res = await fetch(BASE + url, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: `session=${cookie}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json, setCookie: res.headers.get('set-cookie') };
}

let failures = 0;
function check(name, cond, extra = '') {
  const ok = !!cond;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  → ' + extra : ''}`);
  if (!ok) failures++;
}

try {
  await waitUp();

  // 1. settings endpoint hidup
  const s = await api('GET', '/api/public/settings');
  check('GET /api/public/settings', s.json?.success === true);

  // 2. register + login
  const email = `smoke-${Date.now()}@test.id`;
  const reg = await api('POST', '/api/auth/register', { body: { email, password: 'rahasia123', name: 'Toko Uji', phone: '081234567890', storeName: 'Toko Uji Coba' } });
  check('POST /api/auth/register', reg.status === 200 || reg.status === 201, JSON.stringify(reg.json).slice(0, 120));
  const cookie = (reg.setCookie || '').match(/session=([^;]+)/)?.[1]
    || (await api('POST', '/api/auth/login', { body: { email, password: 'rahasia123' } })).setCookie?.match(/session=([^;]+)/)?.[1];
  if (!cookie) throw new Error('cookie session tidak didapat');
  check('login (cookie session)', !!cookie);

  // 3. buat akun mutasi
  const acc = await api('POST', '/api/user/mutasi/accounts', { cookie, body: { bank: 'BCA', accountNumber: '1234567890', accountName: 'Budi Santoso', label: 'Toko A' } });
  check('POST /api/user/mutasi/accounts', acc.status === 201 && !!acc.json?.data?.token, acc.json?.data?.token || JSON.stringify(acc.json).slice(0, 120));
  const token = acc.json.data.token;
  check('token berformat mut_', token.startsWith('mut_'));

  // daftar akun
  const list = await api('GET', '/api/user/mutasi/accounts', { cookie });
  check('GET /api/user/mutasi/accounts (1 akun)', list.json?.data?.length === 1);

  // 4. parsing
  const test = await api('POST', `/api/mutasi/test?key=${encodeURIComponent(token)}`, { body: { text: 'BCA: Anda menerima transfer masuk dari BUDI sebesar Rp25.037 pada 21/12 14:02' } });
  check('POST /api/mutasi/test parse 25037', test.json?.parsed?.includes(25037), JSON.stringify(test.json));

  // 5. buat transaksi user lalu kirim notif mutasi (nominal unik biar tidak tabrakan)
  const charge = await api('POST', '/api/user/payment/create', { cookie, body: { amount: 25037 } });
  check('POST /api/user/payment/create', charge.json?.data?.amountToPay === 25037, 'amountToPay=' + charge.json?.data?.amountToPay);

  const inRes = await api('POST', `/api/mutasi/in?key=${encodeURIComponent(token)}`, { body: { text: 'BCA: Anda menerima transfer masuk dari BUDI sebesar Rp25.037 pada 21/12 14:02', from: 'BCA' } });
  check('POST /api/mutasi/in match', inRes.json?.matched === true && inRes.json?.trxId === charge.json.data.trxId, JSON.stringify(inRes.json).slice(0, 160));

  // dedup: notif sama dikirim lagi TIDAK boleh match ulang (trx sudah PAID / hash sudah diklaim)
  const dup = await api('POST', `/api/mutasi/in?key=${encodeURIComponent(token)}`, { body: { text: 'BCA: Anda menerima transfer masuk dari BUDI sebesar Rp25.037 pada 21/12 14:02', from: 'BCA' } });
  check('notifikasi dobel ditolak', dup.json?.matched === false, JSON.stringify(dup.json).slice(0, 160));

  // 6. event tercatat
  const ev = await api('GET', '/api/user/mutasi/events', { cookie });
  const found = ev.json?.data?.find((e) => e.trxId === charge.json.data.trxId);
  check('GET /api/user/mutasi/events ada entrinya', !!found && found.entry?.raw?.source === 'mutasi' && found.entry?.raw?.bank === 'BCA');
  const accAfter = (await api('GET', '/api/user/mutasi/accounts', { cookie })).json.data[0];
  check('matched_count akun naik', Number(accAfter.matchedCount) === 1, 'matchedCount=' + accAfter.matchedCount);

  // 7. isolasi antar merchant: user kedua + transaksinya, token user A tidak boleh match
  const email2 = `smoke2-${Date.now()}@test.id`;
  const reg2 = await api('POST', '/api/auth/register', { body: { email: email2, password: 'rahasia123', name: 'Toko Lain', phone: '081234567891', storeName: 'Toko Lain Juga' } });
  const cookie2 = (reg2.setCookie || '').match(/session=([^;]+)/)?.[1];
  const acc2 = await api('POST', '/api/user/mutasi/accounts', { cookie: cookie2, body: { bank: 'BRI', accountNumber: '9876543210', label: 'Toko B' } });
  const ch2 = await api('POST', '/api/user/payment/create', { cookie: cookie2, body: { amount: 25423 } });
  const iso = await api('POST', `/api/mutasi/in?key=${encodeURIComponent(token)}`, { body: { text: `Transfer masuk Rp25.423` } });
  check('token user A tidak match transaksi user B', iso.json?.matched === false, JSON.stringify(iso.json).slice(0, 120));
  const iso2 = await api('POST', `/api/mutasi/in?key=${encodeURIComponent(acc2.json.data.token)}`, { body: { text: `Transfer masuk Rp25.423` } });
  check('token user B match transaksinya sendiri', iso2.json?.matched === true && iso2.json?.trxId === ch2.json.data.trxId, JSON.stringify(iso2.json).slice(0, 120));

  // 8. key global match lintas merchant
  const ch3 = await api('POST', '/api/user/payment/create', { cookie: cookie2, body: { amount: 50777 } });
  const glob = await api('POST', `/api/mutasi/in?key=global-secret`, { body: { text: `Transfer masuk Rp50.777` } });
  check('key global (MUTASI_SECRET) match lintas merchant', glob.json?.matched === true, JSON.stringify(glob.json).slice(0, 120));

  // token salah ditolak
  const bad = await api('POST', `/api/mutasi/in?key=mut_tidak-ada`, { body: { text: 'transfer Rp10.000' } });
  check('token tidak dikenal → 401', bad.status === 401);

  // pause akun → 403
  await api('POST', `/api/user/mutasi/accounts/${acc.json.data.id}/toggle`, { cookie });
  const paused = await api('POST', `/api/mutasi/in?key=${encodeURIComponent(token)}`, { body: { text: 'transfer Rp99.999' } });
  check('akun pause → 403', paused.status === 403, JSON.stringify(paused.json).slice(0, 120));

  // rotasi token → token lama mati
  await api('POST', `/api/user/mutasi/accounts/${acc.json.data.id}/toggle`, { cookie }); // aktifkan lagi
  const rot = await api('POST', `/api/user/mutasi/accounts/${acc.json.data.id}/rotate`, { cookie });
  const oldTok = await api('POST', `/api/mutasi/in?key=${encodeURIComponent(token)}`, { body: { text: 'transfer Rp99.999' } });
  check('token lama mati setelah rotasi', oldTok.status === 401);
  const newTok = await api('POST', `/api/mutasi/in?key=${encodeURIComponent(rot.json.data.token)}`, { body: { text: 'transfer Rp99.999' } });
  check('token baru jalan', newTok.status === 200 && newTok.json?.success === true, JSON.stringify(newTok.json).slice(0, 120));

  // hapus akun
  const del = await api('DELETE', `/api/user/mutasi/accounts/${acc.json.data.id}`, { cookie });
  const afterDel = await api('GET', '/api/user/mutasi/accounts', { cookie });
  check('DELETE akun mutasi', del.json?.success === true && afterDel.json.data.length === 0);

} catch (e) {
  failures++;
  console.error('SMOKE ERROR:', e.message);
} finally {
  child.kill('SIGTERM');
  await sleep(300);
  child.kill('SIGKILL');
}

console.log(failures === 0 ? '\nSEMUA CHECK PASS' : `\n${failures} CHECK GAGAL`);
process.exit(failures === 0 ? 0 : 1);
