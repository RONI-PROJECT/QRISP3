<div align="center">

<img src="public/logo.svg" alt="QRISP3" width="300">

# QRISP3

### Payment Gateway QRIS self-hosted untuk merchant Indonesia

QRIS dinamis, auto-matching pembayaran, dashboard merchant, panel admin, dan API gaya Midtrans.
Dibangun di atas GoBiz (GoPay Merchant). **Bukan PJP resmi.**

<p>
  <img src="https://img.shields.io/badge/Nuxt%204-00DC82?style=for-the-badge&logo=nuxt.js&logoColor=white" alt="Nuxt 4">
  <img src="https://img.shields.io/badge/Vue%203-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/Node.js%2022%2B-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel">
  <img src="https://img.shields.io/badge/License-MIT-0d9488?style=for-the-badge" alt="MIT">
</p>

<img src="public/og-image.png" alt="QRISP3" width="720">

</div>

---

## Daftar Isi

- [Fitur](#fitur)
- [Cara Kerja](#cara-kerja)
- [Quick Start](#quick-start)
- [Deploy Vercel dan Neon](#deploy-vercel-dan-neon)
- [Deploy VPS Ubuntu](#deploy-vps-ubuntu)
- [Termux](#termux)
- [Kredensial API](#kredensial-api)
- [API v2](#api-v2)
- [Webhook](#webhook)
- [Sandbox](#sandbox)
- [Cron Auto-Poll](#cron-auto-poll)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)
- [Struktur Proyek](#struktur-proyek)
- [Lisensi](#lisensi)

---

## Fitur

| Fitur | Deskripsi |
| --- | --- |
| **QRIS Dinamis** | Nominal ter-encode di QR, pembayaran di-match otomatis lewat polling GoBiz. |
| **Dashboard Merchant** | Grafik volume 7/30/90 hari, saldo settled/pending, notifikasi real-time. |
| **1 Credential** | Satu API Key full akses, production dan sandbox terpisah. |
| **Penarikan Dana** | Fee persen + flat bisa diatur admin, bank picker 25+ bank, simpan rekening. |
| **2FA TOTP** | Google Authenticator, bisa aktif/nonaktif dari profil. |
| **Panel Admin** | User, ban/unban, transaksi, approval withdrawal, fee, branding, maintenance. |
| **Sandbox** | Tabel terpisah, tanpa polling GoBiz dan tanpa uang asli. |
| **Docs Interaktif** | `/docs` dengan contoh cURL, Node.js, PHP, Python. |
| **Maintenance Mode** | Halaman maintenance tanpa menghentikan pembayaran dan webhook. |
| **Notifikasi** | In-app dan email via Resend. |

---

## Cara Kerja

```text
Merchant Server
   │  POST /api/v2/charge  (X-API-Key)
   ▼
QRISP3 (Vercel / VPS) ──► qr_string / payment_url ──► Customer scan QRIS
   ▲                                                        │
   │  polling + auto-match                                  ▼
   └──────────────────────── GoBiz (GoPay Merchant) ◄── pembayaran
   │
   ▼  POST callback_url  (X-Signature: HMAC-SHA256)
Merchant Webhook
```

---

## Quick Start

Butuh **Node.js 22+** dan **PostgreSQL** (disarankan Neon).

```bash
git clone https://github.com/RONI-PROJECT/QRISP3.git
cd QRISP3
npm install
cp .env.example .env     # lalu isi nilainya
npm run migrate          # buat tabel (aman diulang)
npm run build
npm start
```

Aplikasi jalan di `http://localhost:3000`, panel admin di `/panel/login`.

---

## Deploy Vercel dan Neon

1. Buat database di [Neon](https://neon.tech/), salin connection string.
2. Jalankan `npm run migrate` dengan `DATABASE_URL` mengarah ke Neon, atau import `migrations/schema.sql` lewat Neon SQL Editor.
3. Import repo ini ke [Vercel](https://vercel.com/).
4. Isi environment variables di **Project → Settings → Environment Variables** (minimal):

```env
DATABASE_URL=postgresql://...
PUBLIC_URL=https://pay.domainmu.com
PUBLIC_API_BASE_URL=https://pay.domainmu.com
QRIS_STRING=...
GOPAY_EMAIL=...
GOPAY_PASSWORD=...
API_KEY=rp_live_xxxxxxxxxxxxxxxxxxxx
WEBHOOK_SECRET=...
ADMIN_USERNAME=...
ADMIN_PASSWORD=...
```

5. Klik **Deploy**.

---

## Deploy VPS Ubuntu

Ubuntu 22.04, Node.js 22+, PostgreSQL, Nginx.

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs postgresql nginx certbot python3-certbot-nginx

cd /var/www
git clone https://github.com/RONI-PROJECT/QRISP3.git
cd QRISP3
npm install
cp .env.example .env && nano .env
npm run migrate
npm run build
npm i -g pm2
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup
```

Nginx:

```nginx
server {
    listen 80;
    server_name pay.domainmu.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
nginx -t && systemctl reload nginx
certbot --nginx -d pay.domainmu.com
```

---

## Termux

Jalankan dari home Termux, bukan sdcard (sdcard punya masalah `noexec`).

```bash
pkg install nodejs git
cd ~
git clone https://github.com/RONI-PROJECT/QRISP3.git
cd QRISP3
npm install
npm run migrate
npm run build
npm start
```

---

## Kredensial API

Cukup **1 API Key** untuk full akses.

| Lingkungan | Prefix | Base path |
| --- | --- | --- |
| Production | `rp_live_...` | `/api/v2` |
| Sandbox | `SB-rp_live_...` | `/api/sandbox` |

Kirim sebagai HTTP Basic (API Key sebagai username, password kosong):

```bash
curl -u "$API_KEY:" "https://pay.domainmu.com/api/balance"
```

atau header:

```http
X-API-Key: rp_live_xxxxxxxxxxxxxxxxxxxx
```

Key lama berawalan `CSPay-Server-` tetap valid.

---

## API v2

Path lama `/api` dan `/api/v1` tetap jalan sebagai alias.

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| POST | `/api/v2/charge` | Buat transaksi QRIS |
| GET | `/api/v2/transaction/{order_id}/status` | Cek status |
| GET | `/api/v2/transaction/{order_id}/qr` | Gambar QR (PNG) |
| POST | `/api/v2/transaction/{order_id}/cancel` | Batalkan transaksi pending |
| POST | `/api/v2/transaction/{order_id}/notification/resend` | Kirim ulang notifikasi |

Buat transaksi:

```bash
curl -X POST "https://pay.domainmu.com/api/v2/charge" \
  -u "$API_KEY:" -H "Content-Type: application/json" \
  -d '{
    "payment_type": "qris",
    "transaction_details": { "order_id": "ORDER-123", "gross_amount": 25000 },
    "callback_url": "https://toko.com/webhook"
  }'
```

Response `201`:

```json
{
  "status_code": "201",
  "status_message": "Menunggu pembayaran",
  "order_id": "ORDER-123",
  "gross_amount": "25000.00",
  "fee_amount": "450.00",
  "net_amount": "24550.00",
  "currency": "IDR",
  "payment_type": "qris",
  "transaction_status": "pending",
  "qr_string": "00020101021126610...",
  "payment_url": "https://pay.domainmu.com/pay/xxxxxxxxxxxx"
}
```

- `payment_url`: halaman bayar siap pakai untuk customer.
- `qr_string`: string QRIS dinamis, bisa dirender sendiri.

---

## Webhook

Jika `callback_url` diberikan, webhook dikirim saat status menjadi `settlement` atau `expire`.

```json
{
  "event": "settlement",
  "data": {
    "reference": "ORDER-123",
    "status": "PAID",
    "payment_method": "QRIS",
    "amount": 50000,
    "fee": 900,
    "net": 49100,
    "currency": "IDR",
    "paid_at": "2026-10-15T07:05:00.000Z"
  }
}
```

Header: `X-Event`, `X-Reference`, `X-Signature` (`HMAC-SHA256(rawBody, WEBHOOK_SECRET)`, hex). Retry 12 kali dengan exponential backoff.

Verifikasi (Node.js):

```js
import crypto from 'crypto'

const expected = crypto
  .createHmac('sha256', process.env.WEBHOOK_SECRET)
  .update(req.body)
  .digest('hex')

if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(req.headers['x-signature'] || ''))) {
  return res.status(403).send('invalid signature')
}
```

> Pakai `express.raw({ type: 'application/json' })` supaya HMAC dihitung dari raw body yang sama persis.

---

## Sandbox

API Key `SB-rp_live_...`, base path `/api/sandbox`. Data di tabel `transactions_sandbox`, tanpa polling GoBiz dan tanpa uang asli.

| Method | Endpoint |
| --- | --- |
| POST | `/api/sandbox/charge` |
| GET | `/api/sandbox/transaction/{order_id}/status` |
| GET | `/api/sandbox/transaction/{order_id}/qr` |
| POST | `/api/sandbox/transaction/{order_id}/pay` |
| POST | `/api/sandbox/transaction/{order_id}/expire` |
| POST | `/api/sandbox/transaction/{order_id}/cancel` |
| POST | `/api/sandbox/transaction/{order_id}/notification/resend` |

Alat uji: `/test` dan menu Sandbox di dashboard.

---

## Cron Auto-Poll

Agar transaksi tetap ter-match walau halaman bayar tidak dibuka, panggil tiap 1 menit:

```bash
curl -s -X POST "https://pay.domainmu.com/api/admin/poll" \
  -H "X-API-Key: rp_live_xxxxxxxxxxxxxxxxxxxx"
```

Crontab VPS:

```cron
* * * * * curl -s -X POST "https://pay.domainmu.com/api/admin/poll" -H "X-API-Key: rp_live_xxxxxxxxxxxxxxxxxxxx" >/dev/null 2>&1
```

Tanpa cron, pembayaran tetap terdeteksi saat customer membuka halaman bayar (request-driven polling).

---

## Environment Variables

Wajib:

| Variable | Deskripsi |
| --- | --- |
| `DATABASE_URL` | Connection string PostgreSQL (Neon atau VPS). |
| `PUBLIC_URL` | URL publik aplikasi. |
| `PUBLIC_API_BASE_URL` | Base URL API publik. |
| `QRIS_STRING` | String QRIS statis GoBiz. |
| `GOPAY_EMAIL` / `GOPAY_PASSWORD` | Akun GoBiz. |
| `API_KEY` | Static key fallback. |
| `WEBHOOK_SECRET` | Secret HMAC webhook (`openssl rand -hex 32`). |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Login panel admin. |

Opsional:

| Variable | Deskripsi |
| --- | --- |
| `GOPAY_MERCHANT_ID` | Merchant ID GoBiz. |
| `NUXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile. |
| `EXPIRE_MINUTES` | Expiry default (menit). |
| `POLL_MIN_INTERVAL_MS` | Interval minimum polling (ms). |
| `SANDBOX_MODE` | `0` atau `1`. |
| `TRUST_PROXY` | `1` jika di belakang proxy. |
| `PORT` | Default `3000`. |
| `BACKGROUND_POLL` | `1` untuk polling di background. |

> Jangan commit `.env` ke repo public.

---

## Troubleshooting

| Masalah | Solusi |
| --- | --- |
| `FUNCTION_INVOCATION_FAILED` di Vercel | Cek `DATABASE_URL` dan `QRIS_STRING`. |
| `password authentication failed` saat migrate | Password/URL Neon salah, ambil connection string terbaru. |
| `unauthorized` | API key salah, expired, atau nonaktif. |
| `reference_already_exists` | Ganti `order_id` atau pakai header `idempotency-key` yang sama. |
| Pembayaran tidak ke-match | Pastikan cron polling jalan dan akun GoBiz valid. |
| Webhook tidak diterima | `callback_url` harus HTTPS publik, cek `X-Signature` dengan `WEBHOOK_SECRET` yang sama. |
| Session GoBiz expired | Re-auth otomatis, cek `/api/health`. |
| Build error di Termux | Pindahkan project ke home Termux, bukan sdcard. |

Health check: `https://pay.domainmu.com/api/health`

---

## Struktur Proyek

```text
QRISP3/
├── src/
│   ├── app.js            # Express + route mounting
│   ├── config.js         # Env config
│   ├── security.js       # Auth API key, rate limit, HMAC, SSRF guard
│   ├── routes/           # payments, public, auth, user-payments, admin, sandbox, user-mutasi
│   ├── services/         # payments, poller, webhooks, session, notifications
│   └── db/
├── migrations/           # schema.sql dan migrasi tambahan
├── scripts/              # migrate, run-server, smoke test
├── public/               # logo, favicon, og-image, sandbox tester (/test)
├── web/                  # Nuxt frontend (pages, components, composables)
└── ecosystem.config.cjs  # PM2
```

---

## Lisensi

MIT © 2026 QRISP3

<div align="center">

Dibuat untuk merchant Indonesia. Kalau berguna, kasih ⭐ di repo ini.

</div>
