<!-- pages/index.vue (landing) — hero 3D interaktif + produk populer + jenis bisnis + FAQ -->
<template>
  <div class="landing">
    <header class="nav" :class="{ 'nav-on': isScrolled }">
      <div class="nav-in">
        <NuxtLink to="/" class="brand"><SiteLogo /></NuxtLink>
        <nav class="links">
          <a href="#produk">Produk</a>
          <a href="#api">API</a>
          <a href="#fitur">Fitur</a>
          <a href="#bisnis">Bisnis</a>
          <a href="#biaya">Biaya</a>
          <a href="#faq">FAQ</a>
          <NuxtLink to="/docs">Docs</NuxtLink>
        </nav>
        <div class="cta-nav">
          <NuxtLink to="/login" class="btn-soft">Masuk</NuxtLink>
          <NuxtLink to="/register" class="btn-grad">Daftar</NuxtLink>
        </div>
      </div>
    </header>

    <!-- HERO 3D -->
    <section class="hero" ref="heroEl" @mousemove="onTilt" @mouseleave="onLeave">
      <div class="hero-grid" aria-hidden="true"></div>
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="orb orb-a" aria-hidden="true"></div>
      <div class="orb orb-b" aria-hidden="true"></div>
      <div class="wrap hero-in">
        <div class="hero-copy">
          <div class="chip"><i class="dot"></i> QRIS aktif, deteksi otomatis</div>
          <h1 class="h1">{{ titleParts[0] }}<span v-if="titleParts[1]" class="mark">{{ titleParts[1] }}</span>{{ titleParts[2] }}</h1>
          <p class="sub">{{ heroLead }}</p>
          <div class="hero-cta">
            <NuxtLink to="/register" class="btn-grad btn-xl">Buat akun sekarang</NuxtLink>
            <a href="#api" class="btn-ghost btn-xl">Lihat contoh API</a>
          </div>
          <dl class="hero-stats">
            <div><dt>{{ feeTransactionPercent }}%</dt><dd>Fee per transaksi</dd></div>
            <div><dt>7 dtk</dt><dd>Interval deteksi</dd></div>
            <div><dt>12x</dt><dd>Retry callback</dd></div>
          </dl>
        </div>

        <!-- Panggung 3D: kartu dashboard, QR, notif, koin — semua nanggung di sumbu Z -->
        <div class="stage-wrap" aria-hidden="true">
          <div class="stage">
            <div class="tilt" ref="tiltEl">
              <div class="floor"></div>

              <div class="floaty f-card">
                <div class="v-card">
                  <div class="v-top"><i></i><i></i><i></i><span>Dashboard</span></div>
                  <div class="v-bal">
                    <span>Saldo tersedia</span>
                    <b>Rp 4.820.000</b>
                    <em>+12,4% minggu ini</em>
                  </div>
                  <svg class="v-chart" viewBox="0 0 300 96" preserveAspectRatio="xMidYMid meet">
                    <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--vio-mid)" stop-opacity=".45"/><stop offset="1" style="stop-color:var(--vio-mid)" stop-opacity="0"/></linearGradient></defs>
                    <path d="M0 74 L40 60 L80 66 L120 38 L160 48 L200 22 L240 32 L300 8 L300 96 L0 96Z" fill="url(#vg)"/>
                    <path d="M0 74 L40 60 L80 66 L120 38 L160 48 L200 22 L240 32 L300 8" fill="none" style="stroke:var(--vio-2)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
                    <circle cx="200" cy="22" r="4" style="fill:var(--vio-2)"/>
                  </svg>
                </div>
              </div>

              <div class="floaty f-qr">
                <div class="v-qr">
                  <svg viewBox="0 0 25 25" shape-rendering="crispEdges"><path :d="qrPath" fill="currentColor" fill-rule="evenodd"/></svg>
                  <span>Scan QRIS</span>
                </div>
              </div>

              <div class="floaty f-paid">
                <div class="v-paid">
                  <div class="v-paid-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div><b>Pembayaran diterima</b><span>CSP-10001 &middot; Rp 25.000</span></div>
                </div>
              </div>

              <div class="floaty f-coin c1"><div class="v-coin"><span>QR</span></div></div>
              <div class="floaty f-coin c2"><div class="v-coin v-coin-b"><span>24/7</span></div></div>

              <div class="floaty f-tag">
                <div class="v-tag"><b>Mutasi otomatis</b><span>rekening kamu sendiri</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- MARQUEE BANK -->
    <section class="mq" v-if="marquee.length">
      <p class="mq-t">{{ marqueeText }}</p>
      <div class="mq-view">
        <div class="mq-track" :style="{ '--n': marquee.length }">
          <template v-for="r in 2" :key="r">
            <div v-for="b in marquee" :key="r + b.code" class="mq-item" :aria-hidden="r === 2">
              <img v-if="b.logo" class="mq-logo" :src="b.logo" :alt="b.name" decoding="async" height="48" />
              <span v-else class="mq-chip"><img class="mq-badge" :src="b.badge" :alt="b.name" width="40" height="40" decoding="async" /><b>{{ b.name }}</b></span>
            </div>
          </template>
        </div>
      </div>
    </section>

    <!-- PRODUK POPULER -->
    <section id="produk" class="sec">
      <div class="wrap">
        <div class="head" v-reveal>
          <span class="tag">PRODUK POPULER</span>
          <h2>Kanal bayar favorit, <em>fee jelas di depan</em></h2>
          <p>Satu QRIS dinamis mencakup semua aplikasi bayar. Pilih kanal, pasang, langsung jalan.</p>
        </div>
        <div class="prod-grid">
          <article v-for="p in products" :key="p.name" class="prod" :class="{ 'p-hot': p.hot }" v-reveal>
            <span v-if="p.badge" class="p-badge" :class="{ 'b-new': p.badge === 'Baru' }">{{ p.badge }}</span>
            <div class="p-ic"><img :src="p.icon" :alt="p.name" width="44" height="44" decoding="async" /></div>
            <h3>{{ p.name }}</h3>
            <p>{{ p.d }}</p>
            <div class="p-foot">
              <span class="p-fee">{{ p.fee }}</span>
              <NuxtLink to="/register" class="p-link">Pakai &rarr;</NuxtLink>
            </div>
          </article>
        </div>
        <div class="prod-svc">
          <article class="svc" v-reveal>
            <div class="svc-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-7 4 14 2-7h6"/></svg></div>
            <div><h3>Mutasi rekening sendiri</h3><p>Pasang webhook mutasi per akun bank/e-wallet milikmu. Setiap merchant pakai akun masing-masing, dana langsung masuk ke rekeningmu.</p></div>
            <span class="svc-price">Gratis<span class="svc-unit">/akun</span></span>
            <NuxtLink to="/docs#mutasi" class="p-link">Cara pasang &rarr;</NuxtLink>
          </article>
          <article class="svc" v-reveal>
            <div class="svc-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 6-6 6 6 6M16 6l6 6-6 6"/></svg></div>
            <div><h3>API + Webhook</h3><p>REST API kompatibel Midtrans, callback bertanda tangan SHA-512, retry 12x. Sandbox lengkap buat uji tanpa uang.</p></div>
            <span class="svc-price">Rp 0<span class="svc-unit">/bulan</span></span>
            <NuxtLink to="/docs" class="p-link">Baca docs &rarr;</NuxtLink>
          </article>
          <article class="svc" v-reveal>
            <div class="svc-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v14M6 11l6 6 6-6"/><path d="M4 21h16"/></svg></div>
            <div><h3>Penarikan dana</h3><p>Ajukan tarik kapan saja ke rekening tujuan. Fee tampil sebelum submit, status bisa dipantau di dashboard.</p></div>
            <span class="svc-price">{{ wdFeePercent }}%<span class="svc-unit">+ {{ rp(wdFeeFlat) }}</span></span>
            <NuxtLink to="/register" class="p-link">Mulai &rarr;</NuxtLink>
          </article>
        </div>
      </div>
    </section>

    <!-- API -->
    <section id="api" class="api">
      <div class="wrap">
        <div class="api-head" v-reveal>
          <div>
            <span class="tag">API</span>
            <h2>Integrasi <em>5 menit</em> beres</h2>
          </div>
          <NuxtLink to="/docs" class="btn-ghost-d">Baca dokumentasi</NuxtLink>
        </div>

        <div v-reveal>
          <Code :tabs="snippetTabs" />
        </div>

        <div class="api-grid">
          <div class="api-item" v-reveal>
            <span class="method post">POST</span><code>/api/v2/charge</code>
            <p>Buat QRIS dinamis dengan nominal bebas.</p>
          </div>
          <div class="api-item" v-reveal>
            <span class="method get">GET</span><code>/api/v1/transaction/{order_id}/status</code>
            <p>Cek status pembayaran real-time.</p>
          </div>
          <div class="api-item" v-reveal>
            <span class="method post">POST</span><code>/api/mutasi/in</code>
            <p>Terima notifikasi mutasi per akun bank kamu.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- FITUR -->
    <section id="fitur" class="sec">
      <div class="wrap">
        <div class="head" v-reveal>
          <span class="tag">FITUR</span>
          <h2>Bangun sistem bayar <em>tanpa drama</em></h2>
          <p>Satu API, semua kebutuhan payment merchant Indonesia.</p>
        </div>
        <div class="bento">
          <article v-for="f in features" :key="f.t" class="cell" :class="{ 'c-wide': f.wide }" v-reveal>
            <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="f.i"></svg></div>
            <h3>{{ f.t }}</h3>
            <p>{{ f.d }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- JENIS BISNIS -->
    <section id="bisnis" class="sec sec-alt">
      <div class="wrap">
        <div class="head" v-reveal>
          <span class="tag">JENIS BISNIS</span>
          <h2>Dipakai dari SaaS sampai <em>warung</em></h2>
          <p>Alurnya sama: QR dibuat, pelanggan bayar, sistem kamu dikabarin otomatis.</p>
        </div>
        <div class="biz-grid">
          <article v-for="b in businesses" :key="b.t" class="biz" v-reveal>
            <div class="biz-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="b.i"></svg></div>
            <h3>{{ b.t }}</h3>
            <p>{{ b.d }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- BIAYA -->
    <section id="biaya" class="sec">
      <div class="wrap">
        <div class="head" v-reveal>
          <span class="tag">BIAYA</span>
          <h2>Tarif jelas, <em>tanpa biaya bulanan</em></h2>
        </div>
        <div class="fees">
          <div class="fee" v-reveal><span>Transaksi QRIS</span><b>{{ feeTransactionPercent }}%</b><p>Dipotong dari nominal yang berhasil dibayar.</p></div>
          <div class="fee" v-reveal><span>Penarikan dana</span><b>{{ wdFeePercent }}% + {{ rp(wdFeeFlat) }}</b><p>Biaya ditampilkan di depan sebelum kamu mengajukan.</p></div>
          <div class="fee" v-reveal><span>Minimal tarik</span><b>{{ rp(wdMin) }}</b><p>Saldo di atas batas ini bisa ditarik kapan saja.</p></div>
        </div>
      </div>
    </section>

    <!-- ALUR -->
    <section id="alur" class="sec sec-alt">
      <div class="wrap">
        <div class="head" v-reveal>
          <span class="tag">ALUR</span>
          <h2>Empat langkah, langsung jalan</h2>
        </div>
        <div class="flow">
          <div class="fstep" v-reveal v-for="(st, i) in steps" :key="i">
            <span class="fnum">{{ st.n }}</span>
            <h3>{{ st.t }}</h3>
            <p>{{ st.d }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="sec">
      <div class="wrap faq-wrap">
        <div class="head" v-reveal>
          <span class="tag">FAQ</span>
          <h2>Pertanyaan yang <em>sering muncul</em></h2>
        </div>
        <details v-for="(q, i) in faqs" :key="i" class="qa" v-reveal :open="i === 0">
          <summary>{{ q.q }}<i class="qa-x"></i></summary>
          <p>{{ q.a }}</p>
        </details>
      </div>
    </section>

    <!-- CTA -->
    <section class="sec sec-last">
      <div class="wrap">
        <div class="cta-card" v-reveal>
          <div class="cta-glow" aria-hidden="true"></div>
          <h2>Mulai terima QRIS <em>hari ini</em></h2>
          <p>Gratis, tanpa biaya bulanan. Cukup daftar dan ambil API key.</p>
          <NuxtLink to="/register" class="btn-white-xl">Daftar sekarang, gratis</NuxtLink>
          <span class="cta-foot">Sekitar 30 detik sampai dashboard aktif</span>
        </div>
      </div>
    </section>

    <SiteCopyright />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

const config = useRuntimeConfig()

const apiBase = computed(() => {
  const url = config.public.publicUrl || config.public.apiBaseUrl || ''
  if (url) return String(url).replace(/\/+$/, '')
  if (typeof window !== 'undefined') return window.location.origin
  return ''
})

const { heroTitle, heroLead, marqueeText, marqueeItems, marqueeBanks, bankLogos, feeTransactionPercent, wdFeePercent, wdFeeFlat, wdMin, load: loadSettings } = useSiteSettings()

import { bankBadge } from '~/utils/bankLogo'
const BANK_NAMES: Record<string, string> = {
  BCA: 'BCA', BNI: 'BNI', BRI: 'BRI', MANDIRI: 'Mandiri', CIMB: 'CIMB Niaga', PERMATA: 'Permata', DANAMON: 'Danamon',
  BSI: 'BSI', BTN: 'BTN', OCBC: 'OCBC NISP', MAYBANK: 'Maybank', PANIN: 'Panin', MEGA: 'Mega', BJB: 'BJB', DKI: 'Bank DKI',
  JAGO: 'Jago', SEABANK: 'SeaBank', NEO: 'Neo Commerce', BLU: 'blu', JENIUS: 'Jenius', GOPAY: 'GoPay', OVO: 'OVO',
  DANA: 'DANA', SHOPEEPAY: 'ShopeePay', LINKAJA: 'LinkAja',
}
const marquee = computed(() => {
  let codes = marqueeBanks.value.split(',').map(x => x.trim().toUpperCase()).filter(Boolean)
  if (!codes.length) codes = Object.keys(bankLogos.value)
  if (!codes.length) codes = marqueeItems.value.split(',').map(x => x.trim().toUpperCase().replace(/\s+/g, '')).filter(Boolean)
  return codes.map(c => ({ code: c, name: BANK_NAMES[c] || c, logo: bankLogos.value[c] || '', badge: bankBadge(c) }))
})
const rp = (n: number) => 'Rp ' + Number(n || 0).toLocaleString('id-ID')
const titleParts = computed(() => {
  const t = heroTitle.value || 'Terima pembayaran QRIS tanpa ribet'
  const i = t.toUpperCase().indexOf('QRIS')
  return i < 0 ? [t, '', ''] : [t.slice(0, i), t.slice(i, i + 4), t.slice(i + 4)]
})

/* ── Produk populer: kanal bayar + layanan ─────────────────────────────── */
const qrIcon = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0f172a"/><g fill="#34d399"><rect x="12" y="12" width="14" height="14" rx="2"/><rect x="38" y="12" width="14" height="14" rx="2"/><rect x="12" y="38" width="14" height="14" rx="2"/><rect x="38" y="38" width="6" height="6" rx="1"/><rect x="46" y="38" width="6" height="6" rx="1"/><rect x="38" y="46" width="6" height="6" rx="1"/><rect x="46" y="46" width="6" height="6" rx="1"/></g></svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
})()

const products = computed(() => {
  const fee = feeTransactionPercent.value || 1.8
  return [
    { name: 'QRIS Dinamis', badge: 'Populer', hot: true, icon: qrIcon, d: 'Kode QR unik per transaksi. Scan dari aplikasi mana pun, match otomatis.', fee: `${fee}%` },
    { name: 'GoPay', badge: '', hot: false, icon: bankBadge('GOPAY'), d: 'Bayar dari aplikasi Gojek / GoPay lewat QRIS.', fee: `${fee}%` },
    { name: 'DANA', badge: '', hot: false, icon: bankBadge('DANA'), d: 'Saldo DANA langsung kena scan di QR yang sama.', fee: `${fee}%` },
    { name: 'OVO', badge: '', hot: false, icon: bankBadge('OVO'), d: 'Scan pakai OVO, dana masuk tanpa setting tambahan.', fee: `${fee}%` },
    { name: 'ShopeePay', badge: '', hot: false, icon: bankBadge('SHOPEEPAY'), d: 'ShopeePay ikut standar QRIS, tanpa registrasi kanal.', fee: `${fee}%` },
    { name: 'LinkAja', badge: '', hot: false, icon: bankBadge('LINKAJA'), d: 'LinkAja dan aplikasi QRIS lainnya langsung jalan.', fee: `${fee}%` },
    { name: 'm-Banking', badge: '', hot: false, icon: bankBadge('BCA'), d: 'BCA, BRI, Mandiri, BNI, BSI — semua aplikasi bank support QRIS.', fee: `${fee}%` },
    { name: 'QRIS Statis + Amount', badge: '', hot: false, icon: qrIcon, d: 'Buat QR sekali, sisipkan nominal unik tiap order dari server kamu.', fee: `${fee}%` },
  ]
})

/* ── 3D tilt ───────────────────────────────────────────────────────────── */
const heroEl = ref<HTMLElement | null>(null)
const tiltEl = ref<HTMLElement | null>(null)
const tiltOff = ref(true)
let raf = 0
const target = { x: 0, y: 0 }
const cur = { x: 0, y: 0 }
let idle = true
let t0 = 0

function onTilt(e: MouseEvent) {
  if (tiltOff.value || !heroEl.value) return
  idle = false
  const r = heroEl.value.getBoundingClientRect()
  const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) - 0.5
  const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) - 0.5
  target.x = py * -9
  target.y = px * 13
}
function onLeave() { idle = true }

function loop(now: number) {
  if (!tiltOff.value) {
    if (idle) {
      if (!t0) t0 = now
      const t = (now - t0) / 1000
      target.x = Math.sin(t * 0.5) * 2.2
      target.y = Math.cos(t * 0.38) * 3.4
    }
    cur.x += (target.x - cur.x) * 0.075
    cur.y += (target.y - cur.y) * 0.075
    if (tiltEl.value) tiltEl.value.style.transform = `rotateX(${cur.x.toFixed(2)}deg) rotateY(${cur.y.toFixed(2)}deg)`
  }
  raf = requestAnimationFrame(loop)
}

/* QR dekoratif (deterministik) */
const qrPath = (() => {
  const N = 25; let seed = 20261105
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9)
  let d = ''
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!inFinder(x, y) && rnd() > 0.52) d += `M${x} ${y}h1v1h-1z`
  }
  for (const [fx, fy] of [[0, 0], [N - 7, 0], [0, N - 7]]) {
    d += `M${fx} ${fy}h7v7h-7z M${fx + 1} ${fy + 1}v5h5v-5z M${fx + 2} ${fy + 2}h3v3h-3z`
  }
  return d
})()

const isScrolled = ref(false)
let scrollHandler: any = null

const snippetTabs = computed(() => Object.entries(snippets.value).map(([name, code]) => ({ name, code })))

const snippets = computed<Record<string, string>>(() => ({
  cURL: `curl -X POST ${apiBase.value}/api/v2/charge \\
  -u rp_live_xxxxxxxx: \\
  -H "Content-Type: application/json" \\
  -d '{
    "payment_type": "qris",
    "transaction_details": {
      "order_id": "ORDER-1001",
      "gross_amount": 25000
    },
    "callback_url": "https://tokoku.id/callback"
  }'`,

  Node: `const res = await fetch("${apiBase.value}/api/v2/charge", {
  method: "POST",
  headers: {
    Authorization: "Basic " + Buffer.from("rp_live_xxxxxxxx:").toString("base64"),
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    payment_type: "qris",
    transaction_details: { order_id: "ORDER-1001", gross_amount: 25000 },
  }),
});

const trx = await res.json();
console.log(trx.payment_url);`,

  PHP: `$ch = curl_init("${apiBase.value}/api/v2/charge");
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_USERPWD => "rp_live_xxxxxxxx:",
  CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
  CURLOPT_POSTFIELDS => json_encode([
    "payment_type" => "qris",
    "transaction_details" => ["order_id" => "ORDER-1001", "gross_amount" => 25000],
  ]),
]);
$trx = json_decode(curl_exec($ch), true);
echo $trx["payment_url"];`,

  Python: `import requests

r = requests.post(
  "${apiBase.value}/api/v2/charge",
  auth=("rp_live_xxxxxxxx", ""),
  json={
    "payment_type": "qris",
    "transaction_details": {"order_id": "ORDER-1001", "gross_amount": 25000},
  },
)
print(r.json()["payment_url"])`,
}))

const features = [
  { wide: true, t: 'QRIS Dinamis', d: 'Nominal bebas, kode unik per transaksi, terdeteksi otomatis lewat polling. Tidak ada saldo mengambang.', i: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M20 20h-3v-3"/>' },
  { t: 'Callback Otomatis', d: 'Notifikasi ke server kamu saat lunas, auto-retry sampai 12 kali kalau gagal.', i: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>' },
  { t: 'Mutasi per Akun', d: 'Webhook mutasi pakai akun bank masing-masing merchant. Key terpisah, gampang dicabut.', i: '<path d="M3 12h4l2-7 4 14 2-7h6"/>' },
  { t: 'Dashboard Live', d: 'Transaksi, grafik omzet, dan saldo yang diperbarui real-time.', i: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>' },
  { t: 'Multi API Key', d: 'Isolasi per project. Rotate key tanpa downtime.', i: '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2"/>' },
  { wide: true, t: 'Penarikan Dana', d: 'Ajukan withdraw kapan saja. Biaya jelas di depan, status jelas di dashboard.', i: '<path d="M12 3v14M6 11l6 6 6-6"/><path d="M4 21h16"/>' },
]

const businesses = [
  { t: 'SaaS & produk digital', d: 'Langganan aktif sendiri begitu webhook settlement masuk. Tidak perlu cek transfer manual tiap ada yang bayar.', i: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>' },
  { t: 'Toko online', d: 'Kirim order_id dari checkout, update status order otomatis lewat callback. Uang masuk dan stok tercatat rapi.', i: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  { t: 'Toko fisik & kasir', d: 'Tampilkan QR per transaksi di layar kasir. Nominal pas, tidak ada uang kembalian salah.', i: '<path d="M3 9 5 3h14l2 6"/><path d="M3 9h18v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path d="M5 15v6h14v-6"/>' },
  { t: 'Top-up & game', d: 'Nominal unik per transaksi bikin salah credit hampir mustahil, walau order datang barengan.', i: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9.5c0-1 1.3-1.8 3-1.8s3 .7 3 1.8-1 1.5-3 2-3 1-3 2 1.3 1.8 3 1.8 3-.7 3-1.8"/>' },
  { t: 'Donasi & komunitas', d: 'Satu QR per aksi donasi. Rekap masuk otomatis ke dashboard, laporan tinggal ekspor.', i: '<path d="M20 12v10H4V12"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>' },
  { t: 'Agensi & reseller', d: 'Satu akun untuk semua klien: multi API key per project, mutasi per akun, laporan terpisah.', i: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
]

const faqs = [
  { q: 'QRIS-nya resmi?', a: 'Resmi. QR diterbitkan lewat akun GoPay Merchant (GoBiz), mengikuti standar QRIS Bank Indonesia, jadi bisa discan dari semua aplikasi bank dan e-wallet yang support QRIS.' },
  { q: 'Dana masuknya ke mana?', a: 'Langsung ke akun GoPay Merchant milikmu, sesuai settlement dari penerbit. Dashboard dipakai buat pencatatan transaksi, saldo, dan pengajuan penarikan.' },
  { q: 'Bisa dibayar dari DANA, OVO, atau ShopeePay?', a: 'Bisa. QRIS itu satu QR untuk semua: pelanggan scan pakai aplikasi apa pun yang support QRIS dan dana tetap masuk ke akunmu.' },
  { q: 'Fee dihitung gimana?', a: 'Persen dari nominal transaksi yang berhasil (settlement). Transaksi pending, expire, atau cancel tidak kena fee. Fee penarikan ditampilkan sebelum kamu submit.' },
  { q: 'Kalau saya nggak bisa coding?', a: 'Tetap bisa jalan. Buat QRIS langsung dari dashboard, atau kirim link halaman bayar ke pelanggan. API-nya opsional, buat yang mau otomasi penuh.' },
  { q: 'Webhook tidak masuk, kenapa?', a: 'Cek menu Webhook di dashboard: ada log lengkap dengan status HTTP tiap percobaan. Kirim ulang manual sekali klik. Kalau endpoint kamu gagal, sistem retry otomatis sampai 12 kali dengan jeda makin panjang.' },
]

const steps = [
  { n: '01', t: 'Daftar merchant', d: 'Akun gratis, aktif dalam 30 detik.' },
  { n: '02', t: 'Ambil API key', d: 'Generate langsung dari dashboard.' },
  { n: '03', t: 'Integrasi', d: 'Satu endpoint POST, contoh kode tersedia.' },
  { n: '04', t: 'Terima & tarik', d: 'Dana mengalir sesuai settlement.' },
]

const vReveal = {
  mounted(el: HTMLElement) {
    el.classList.add('rv')
    const obs = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) { el.classList.add('rv-in'); obs.unobserve(el) }
      })
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })
    obs.observe(el)
  },
}

onMounted(() => {
  loadSettings()
  scrollHandler = () => { isScrolled.value = window.scrollY > 20 }
  window.addEventListener('scroll', scrollHandler, { passive: true })
  scrollHandler()

  // tilt hanya untuk device dengan hover (desktop); mobile & reduced-motion pakai sway pelan
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  tiltOff.value = reduce
  if (!reduce && hover) raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => {
  if (scrollHandler) window.removeEventListener('scroll', scrollHandler)
  if (raf) cancelAnimationFrame(raf)
})
</script>

<style scoped>
* { box-sizing: border-box; margin: 0; padding: 0; }
.landing { position: relative; min-height: 100vh; color: var(--txt); background: var(--card); -webkit-font-smoothing: antialiased; overflow-x: clip; }
.wrap { max-width: 1160px; margin: 0 auto; padding: 0 24px; }

/* NAV — bening di atas, glass blur tipis saat scroll */
.nav { position: sticky; top: 0; z-index: 100; background: transparent; border-bottom: 1px solid transparent; transition: background .3s ease, border-color .3s, box-shadow .3s; }
.nav-on { background: rgba(7,13,34,.72); backdrop-filter: blur(10px) saturate(150%); -webkit-backdrop-filter: blur(10px) saturate(150%); border-bottom-color: var(--line); box-shadow: 0 6px 24px -16px rgba(var(--shadow-rgb),.35); }
.nav-in { max-width: 1160px; margin: 0 auto; padding: 0 24px; height: 66px; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 16px; }
.brand { display: flex; align-items: center; flex-shrink: 0; justify-self: start; }
.brand :deep(img) { height: 32px; width: auto; display: block; }
.links { display: flex; gap: 26px; font-size: 13.5px; font-weight: 600; color: var(--dim); justify-self: center; }
.links a:hover { color: var(--vio); }
.cta-nav { display: flex; gap: 8px; align-items: center; justify-self: end; }
.cta-nav .btn-soft, .cta-nav .btn-grad { box-sizing: border-box; height: 40px; padding: 0 20px; display: inline-flex; align-items: center; justify-content: center; font-size: 13.5px; font-weight: 700; line-height: 1; border-radius: 10px; white-space: nowrap; }
.btn-soft { padding: 9px 16px; font-size: 13px; font-weight: 700; border-radius: 10px; color: var(--txt); border: 1px solid var(--line-2); background: rgba(255,255,255,.03); transition: background .2s, border-color .2s, color .2s; }
.btn-soft:hover { background: rgba(var(--vio-rgb),.14); border-color: var(--vio-mid); color: #fff; }
.btn-grad { display: inline-flex; align-items: center; justify-content: center; padding: 10px 18px; font-size: 13px; font-weight: 700; color: #fff; background: linear-gradient(135deg, #1e40af, var(--vio-mid)); border: 1px solid rgba(255,255,255,.08); border-radius: 10px; box-shadow: 0 8px 22px -8px rgba(var(--vio-rgb),.7); transition: transform .2s, box-shadow .2s; }
.btn-grad:hover { color: #fff; transform: translateY(-2px); box-shadow: 0 14px 30px -10px rgba(var(--vio-rgb),.85); }
.btn-ghost { display: inline-flex; align-items: center; padding: 10px 18px; font-size: 13px; font-weight: 700; border-radius: 10px; border: 1px solid rgba(255,255,255,.22); color: #fff; transition: background .2s; }
.btn-ghost:hover { background: rgba(255,255,255,.08); color: #fff; }
.btn-ghost-d { display: inline-flex; padding: 10px 18px; font-size: 13px; font-weight: 700; border-radius: 10px; border: 1px solid var(--line-2); color: var(--txt); }
.btn-ghost-d:hover { border-color: var(--vio); }
.btn-xl { padding: 14px 24px; font-size: 14.5px; border-radius: 12px; }

/* HERO */
.hero { position: relative; color: #fff; overflow: hidden; padding: 72px 0 110px; background: linear-gradient(180deg, color-mix(in srgb, var(--vio-deep) 62%, #020617) 0%, #020617 100%); }
.hero-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(var(--vio-rgb),.12) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--vio-rgb),.12) 1px, transparent 1px); background-size: 48px 48px; mask-image: radial-gradient(ellipse 80% 70% at 65% 35%, #000 20%, transparent 78%); -webkit-mask-image: radial-gradient(ellipse 80% 70% at 65% 35%, #000 20%, transparent 78%); }
.hero-glow { position: absolute; width: 760px; height: 760px; right: -200px; top: -260px; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, rgba(var(--vio-rgb),.34), transparent 68%); }
.orb { position: absolute; border-radius: 50%; pointer-events: none; filter: blur(10px); }
.orb-a { width: 230px; height: 230px; left: -90px; top: 44%; background: radial-gradient(circle at 30% 30%, rgba(var(--vio-rgb),.5), rgba(var(--vio-rgb),.08) 70%); animation: drift 13s ease-in-out infinite; }
.orb-b { width: 130px; height: 130px; right: 8%; bottom: -30px; background: radial-gradient(circle at 35% 30%, rgba(13,148,136,.45), rgba(13,148,136,.06) 72%); animation: drift 17s ease-in-out infinite reverse; }
@keyframes drift { 50% { transform: translateY(-34px) translateX(14px); } }
.hero-in { position: relative; display: grid; grid-template-columns: 1.02fr 1fr; gap: 24px; align-items: center; }
.chip { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--vio-2); background: rgba(var(--vio-rgb),.16); border: 1px solid rgba(var(--vio-rgb),.38); }
.dot { width: 7px; height: 7px; border-radius: 50%; background: var(--vio-2); box-shadow: 0 0 0 4px rgba(var(--vio-rgb),.25); animation: pulse 2s infinite; }
@keyframes pulse { 50% { box-shadow: 0 0 0 7px rgba(var(--vio-rgb),0); } }
.h1 { margin-top: 22px; font-size: clamp(36px, 5.2vw, 62px); line-height: 1.04; font-weight: 800; letter-spacing: -0.035em; }
.mark { background: linear-gradient(120deg, var(--vio-2), var(--vio-mid)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.sub { margin-top: 20px; max-width: 490px; font-size: 16.5px; line-height: 1.65; color: #94a3b8; }
.hero-cta { margin-top: 32px; display: flex; gap: 12px; flex-wrap: wrap; }
.hero-stats { margin-top: 44px; display: flex; gap: 36px; }
.hero-stats dt { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
.hero-stats dd { margin-top: 2px; font-size: 12px; color: #94a3b8; }

/* ── PANGGUNG 3D ─────────────────────────────────────────────────────── */
.stage-wrap { position: relative; width: 100%; max-width: 500px; height: 470px; margin-left: auto; perspective: 1300px; perspective-origin: 50% 42%; }
.stage { position: absolute; inset: 0; transform-style: preserve-3d; }
.tilt { position: absolute; inset: 0; transform-style: preserve-3d; will-change: transform; }
.floor { position: absolute; left: 8%; right: 2%; bottom: 4px; height: 60px; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(var(--vio-rgb),.4), transparent 70%); filter: blur(18px); transform: translateZ(-120px) rotateX(72deg); }

.floaty { position: absolute; animation: float 7.5s ease-in-out infinite; }
@keyframes float { 0%, 100% { transform: translateZ(0) translateY(0); } 50% { transform: translateZ(0) translateY(-14px); } }
.f-card { inset: 0; animation-duration: 8s; }
.f-qr { right: 6px; bottom: 34px; animation-duration: 6.5s; animation-delay: -1.8s; }
.f-paid { left: -6px; top: 4px; animation-duration: 7s; animation-delay: -3.4s; }
.f-coin.c1 { right: 24px; top: -6px; animation-duration: 9s; animation-delay: -4.6s; }
.f-coin.c2 { left: 26px; bottom: 6px; animation-duration: 8.5s; animation-delay: -2.6s; }
.f-tag { left: 4px; bottom: 104px; animation-duration: 7.8s; animation-delay: -5.2s; }

.v-card, .v-qr, .v-paid, .v-coin, .v-tag { transform-style: preserve-3d; }
.f-card .v-card { transform: translateZ(46px) rotateX(4deg) rotateY(-7deg); }
.f-qr .v-qr { transform: translateZ(110px) rotate(4deg); }
.f-paid .v-paid { transform: translateZ(130px) rotate(-2deg); }
.f-coin .v-coin { transform: translateZ(88px); }
.f-tag .v-tag { transform: translateZ(64px) rotate(2deg); }

.v-card { padding: 18px 20px 14px; border-radius: 20px; background: color-mix(in srgb, var(--vio-deep) 48%, #06121a); border: 1px solid rgba(255,255,255,.12); box-shadow: 0 30px 60px -28px rgba(0,0,0,.75), inset 0 1px 0 rgba(255,255,255,.08); }
.v-top { display: flex; align-items: center; gap: 6px; margin-bottom: 16px; font-size: 11px; color: rgba(255,255,255,.55); }
.v-top i { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,.22); }
.v-top span { margin-left: 8px; font-weight: 600; letter-spacing: .02em; }
.v-bal { display: flex; flex-direction: column; gap: 3px; }
.v-bal span { font-size: 12px; color: rgba(255,255,255,.6); }
.v-bal b { font-size: 28px; line-height: 1.1; letter-spacing: -.025em; color: #fff; }
.v-bal em { font-style: normal; font-size: 12px; font-weight: 700; color: var(--vio-2); }
.v-chart { display: block; width: 100%; height: 104px; margin-top: 10px; overflow: visible; }
.v-paid { display: flex; align-items: center; gap: 11px; padding: 12px 18px 12px 12px; border-radius: 16px; background: var(--card); color: var(--txt); box-shadow: 0 22px 44px -16px rgba(0,0,0,.6); }
.v-paid b { display: block; font-size: 13px; }
.v-paid span { font-size: 11.5px; color: var(--dim); }
.v-paid-ic { width: 34px; height: 34px; border-radius: 11px; background: var(--vio); color: #fff; display: grid; place-items: center; flex-shrink: 0; }
.v-paid-ic svg { width: 18px; height: 18px; }
.v-qr { width: 148px; padding: 12px 12px 10px; border-radius: 18px; background: #fff; color: var(--vio-deep); text-align: center; box-shadow: 0 24px 48px -16px rgba(0,0,0,.65); }
.v-qr svg { display: block; width: 100%; height: auto; }
.v-qr span { display: block; margin-top: 8px; font-size: 11px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--dim); }
.v-coin { width: 64px; height: 64px; border-radius: 20px; display: grid; place-items: center; background: linear-gradient(140deg, rgba(var(--vio-rgb),.9), rgba(var(--vio-rgb),.45)); border: 1px solid rgba(255,255,255,.25); box-shadow: 0 18px 36px -12px rgba(var(--vio-rgb),.7), inset 0 1px 0 rgba(255,255,255,.3); }
.v-coin span { font-size: 15px; font-weight: 800; color: #fff; letter-spacing: -.02em; }
.v-coin-b { background: linear-gradient(140deg, rgba(13,148,136,.9), rgba(13,148,136,.45)); box-shadow: 0 18px 36px -12px rgba(13,148,136,.6), inset 0 1px 0 rgba(255,255,255,.3); }
.v-tag { padding: 10px 16px; border-radius: 14px; background: rgba(255,255,255,.9); backdrop-filter: blur(6px); box-shadow: 0 16px 34px -14px rgba(0,0,0,.5); }
.v-tag b { display: block; font-size: 12.5px; color: #0f172a; letter-spacing: -.01em; }
.v-tag span { display: block; font-size: 10.5px; color: #64748b; }

/* MARQUEE */
.mq { padding: 48px 0 44px; border-bottom: 1px solid var(--line); background: var(--card); }
.mq-t { text-align: center; font-size: 13px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--dim); margin-bottom: 28px; }
.mq-view { overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
.mq-track { display: flex; width: max-content; align-items: center; animation: mq calc(var(--n) * 3.8s) linear infinite; }
.mq-view:hover .mq-track { animation-play-state: paused; }
.mq-item { height: 76px; min-width: 150px; margin: 0 22px; display: flex; align-items: center; justify-content: center; }
.mq-logo { height: 48px; width: auto; max-width: 200px; object-fit: contain; object-position: center; border-radius: var(--bank-r); filter: var(--bank-filter); opacity: .95; transition: opacity .2s, transform .2s; }
.mq-item:hover .mq-logo { opacity: 1; transform: translateY(-2px); }
.mq-chip { display: inline-flex; align-items: center; justify-content: center; gap: 12px; padding: 10px 20px 10px 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; box-shadow: 0 1px 2px rgba(var(--shadow-rgb),.05); transition: transform .2s, box-shadow .2s, border-color .2s; }
.mq-chip:hover { transform: translateY(-2px); border-color: var(--vio); box-shadow: 0 8px 20px rgba(var(--shadow-rgb),.10); }
.mq-badge { width: 40px; height: 40px; border-radius: var(--bank-r); flex: none; filter: var(--bank-filter); }
.mq-chip b { font-size: 17px; font-weight: 800; letter-spacing: -.01em; color: var(--txt); white-space: nowrap; }
@keyframes mq { to { transform: translateX(-50%); } }

/* SECTIONS */
.sec { padding: 96px 0; }
.sec-alt { background: var(--bg-soft); border-block: 1px solid var(--line); }
.sec-last { padding-bottom: 72px; }
.head { text-align: center; max-width: 620px; margin: 0 auto 52px; }
.tag { display: inline-block; font-size: 11.5px; font-weight: 800; letter-spacing: .14em; color: var(--vio); }
.head h2, .api-head h2 { margin-top: 10px; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.12; font-weight: 800; letter-spacing: -0.03em; }
.head p { margin-top: 12px; color: var(--dim); font-size: 15.5px; }
em { font-style: normal; background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }

/* PRODUK POPULER */
.prod-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.prod { position: relative; display: flex; flex-direction: column; padding: 22px 20px 18px; border: 1px solid var(--line); border-radius: 18px; background: var(--card); transition: transform .25s, box-shadow .25s, border-color .25s; }
.prod:hover { transform: translateY(-4px); border-color: var(--vio-2); box-shadow: var(--shadow-md); }
.prod.p-hot { border-color: rgba(var(--vio-rgb),.45); background: linear-gradient(160deg, rgba(var(--vio-rgb),.07), transparent 55%), var(--card); }
.p-badge { position: absolute; top: -10px; right: 14px; padding: 3px 10px; font-size: 10px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: #fff; background: linear-gradient(135deg, var(--vio), var(--vio-mid)); border-radius: 999px; box-shadow: 0 4px 12px -4px rgba(var(--vio-rgb),.8); }
.p-badge.b-new { background: linear-gradient(135deg, #059669, #0d9488); }
.p-ic { width: 44px; height: 44px; border-radius: 12px; overflow: hidden; }
.p-ic img { width: 100%; height: 100%; display: block; object-fit: cover; }
.prod h3 { margin-top: 14px; font-size: 15.5px; font-weight: 800; letter-spacing: -.01em; }
.prod p { margin-top: 6px; font-size: 12.5px; line-height: 1.55; color: var(--dim); flex: 1; }
.p-foot { margin-top: 14px; display: flex; align-items: center; justify-content: space-between; }
.p-fee { font-size: 12px; font-weight: 800; color: var(--vio); background: rgba(var(--vio-rgb),.08); border: 1px solid rgba(var(--vio-rgb),.2); padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
.p-link { font-size: 12px; font-weight: 700; color: var(--dim); white-space: nowrap; }
.p-link:hover { color: var(--vio); }
.prod-svc { margin-top: 22px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.svc { position: relative; display: flex; flex-direction: column; gap: 8px; padding: 22px; border-radius: 18px; border: 1px solid var(--line); background: var(--card); transition: transform .25s, border-color .25s, box-shadow .25s; }
.svc:hover { transform: translateY(-3px); border-color: var(--vio-2); box-shadow: var(--shadow-md); }
.svc-ic { width: 40px; height: 40px; border-radius: 11px; display: grid; place-items: center; background: var(--grad); color: #fff; flex: none; }
.svc-ic svg { width: 20px; height: 20px; }
.svc h3 { font-size: 15px; font-weight: 800; }
.svc > div { flex: 1; }
.svc p { margin-top: 6px; font-size: 12.5px; line-height: 1.6; color: var(--dim); }
.svc-price { font-size: 20px; font-weight: 800; letter-spacing: -.02em; color: var(--txt); }
.svc-unit { font-size: 12px; font-weight: 600; color: var(--dim); margin-left: 4px; }

/* API */
.api { padding: 88px 0; background: var(--card); }
.api-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 28px; }
.api-grid { margin-top: 18px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.api-item { padding: 18px 20px; border: 1px solid var(--line); border-radius: 14px; background: var(--card); transition: border-color .2s, transform .2s; min-width: 0; }
.api-item:hover { border-color: var(--vio-2); transform: translateY(-3px); }
.method { font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 6px; margin-right: 8px; }
.method.post { background: rgba(var(--vio-rgb),.1); color: var(--vio); }
.method.get { background: rgba(13,148,136,.1); color: var(--ok); }
.api-item code { font-size: 12.5px; font-weight: 600; overflow-wrap: anywhere; word-break: break-word; }
.api-item p { margin-top: 10px; font-size: 13px; color: var(--dim); }

/* BENTO */
.bento { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.cell { padding: 28px; border: 1px solid var(--line); border-radius: 20px; background: var(--card); transition: transform .25s, box-shadow .25s, border-color .25s; }
.cell:hover { transform: translateY(-4px); border-color: var(--vio-2); box-shadow: var(--shadow-md); }
.c-wide { grid-column: span 2; }
.ic { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--grad); color: #fff; box-shadow: 0 10px 22px -10px rgba(var(--vio-rgb),.7); }
.ic svg { width: 22px; height: 22px; }
.cell h3 { margin-top: 18px; font-size: 18px; font-weight: 800; letter-spacing: -0.01em; }
.cell p { margin-top: 8px; font-size: 14px; line-height: 1.65; color: var(--dim); }

/* JENIS BISNIS */
.biz-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.biz { padding: 26px; border: 1px solid var(--line); border-radius: 20px; background: var(--card); transition: transform .25s, box-shadow .25s, border-color .25s; }
.biz:hover { transform: translateY(-4px); border-color: var(--vio-2); box-shadow: var(--shadow-md); }
.biz-ic { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; color: var(--vio); background: rgba(var(--vio-rgb),.09); border: 1px solid rgba(var(--vio-rgb),.22); }
.biz-ic svg { width: 21px; height: 21px; }
.biz h3 { margin-top: 16px; font-size: 16px; font-weight: 800; letter-spacing: -.01em; }
.biz p { margin-top: 8px; font-size: 13.5px; line-height: 1.65; color: var(--dim); }

/* BIAYA */
.fees { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.fee { padding: 28px; border-radius: 20px; background: var(--card); border: 1px solid var(--line); }
.fee span { font-size: 12.5px; font-weight: 700; color: var(--dim); }
.fee b { display: block; margin: 10px 0 8px; font-size: 28px; font-weight: 800; letter-spacing: -0.03em; }
.fee p { font-size: 13px; color: var(--dim); line-height: 1.6; }

/* ALUR */
.flow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; position: relative; }
.fstep { padding: 24px; border-radius: 18px; border: 1px solid var(--line); background: var(--card); }
.fnum { font-size: 13px; font-weight: 800; color: var(--vio); letter-spacing: .06em; }
.fstep h3 { margin-top: 12px; font-size: 16px; font-weight: 800; }
.fstep p { margin-top: 6px; font-size: 13.5px; color: var(--dim); line-height: 1.6; }

/* FAQ */
.faq-wrap { max-width: 780px; }
.qa { border: 1px solid var(--line); border-radius: 16px; background: var(--card); margin-bottom: 12px; overflow: hidden; transition: border-color .2s; }
.qa[open] { border-color: rgba(var(--vio-rgb),.4); }
.qa summary { list-style: none; cursor: pointer; padding: 18px 52px 18px 22px; font-size: 14.5px; font-weight: 700; position: relative; user-select: none; }
.qa summary::-webkit-details-marker { display: none; }
.qa summary:hover { color: var(--vio); }
.qa-x { position: absolute; right: 20px; top: 50%; width: 14px; height: 14px; transform: translateY(-50%); }
.qa-x::before, .qa-x::after { content: ''; position: absolute; inset: 0; margin: auto; background: var(--dim); transition: transform .25s, background .2s; }
.qa-x::before { width: 14px; height: 2px; }
.qa-x::after { width: 2px; height: 14px; }
.qa[open] .qa-x::after { transform: rotate(90deg); }
.qa[open] .qa-x::before { background: var(--vio); }
.qa[open] .qa-x::after { background: var(--vio); }
.qa > p { padding: 0 22px 20px; font-size: 13.5px; line-height: 1.7; color: var(--dim); }

/* CTA */
.cta-card { position: relative; overflow: hidden; text-align: center; padding: 72px 24px; border-radius: 28px; color: #fff; background: #070d1f; }
.cta-glow { position: absolute; inset: auto -10% -60% -10%; height: 90%; background: radial-gradient(ellipse at center, rgba(var(--vio-rgb),.65), transparent 70%); }
.cta-card > * { position: relative; }
.cta-card h2 { font-size: clamp(28px, 4vw, 42px); font-weight: 800; letter-spacing: -0.03em; }
.cta-card p { margin: 12px 0 28px; color: #94a3b8; }
.btn-white-xl { display: inline-block; padding: 14px 28px; border-radius: 12px; background: var(--card); color: var(--txt); font-weight: 800; font-size: 14.5px; transition: transform .2s; }
.btn-white-xl:hover { transform: translateY(-2px); color: var(--vio); }
.cta-foot { display: block; margin-top: 16px; font-size: 12px; color: #94a3b8; }

/* REVEAL */
.rv { opacity: 0; transform: translateY(22px); transition: opacity .6s ease, transform .6s cubic-bezier(.2,.8,.2,1); }
.rv-in { opacity: 1; transform: none; }

@media (max-width: 1060px) {
  .prod-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 960px) {
  .api-grid { grid-template-columns: 1fr; }
  .api-code { padding: 16px; font-size: 12px; }
  .links { display: none; }
  .nav-in { grid-template-columns: auto 1fr auto; padding: 0 14px; gap: 8px; height: 60px; }
  .brand { grid-column: 1; justify-self: start; }
  .cta-nav { grid-column: 3; gap: 6px; }
  .cta-nav .btn-soft, .cta-nav .btn-grad { height: 36px; padding: 0 13px; font-size: 12.5px; border-radius: 9px; }
  .hero { padding: 48px 0 72px; }
  .hero-in { grid-template-columns: 1fr; }
  .stage-wrap { height: 440px; max-width: 460px; margin: 30px auto 0; }
  .f-card .v-card { transform: translateZ(30px) rotateX(3deg) rotateY(-4deg); }
  .f-paid .v-paid { transform: translateZ(70px); }
  .f-qr .v-qr { transform: translateZ(60px) rotate(3deg); }
  .prod-grid { grid-template-columns: repeat(2, 1fr); }
  .prod-svc { grid-template-columns: 1fr; }
  .bento, .fees, .biz-grid { grid-template-columns: 1fr; }
  .c-wide { grid-column: auto; }
  .flow { grid-template-columns: 1fr 1fr; }
  .hero-stats { gap: 22px; }
}
@media (max-width: 960px) {
  .mq { padding: 42px 0 38px; }
  .mq-item { height: 64px; min-width: 130px; margin: 0 16px; }
  .mq-logo { height: 40px; max-width: 160px; }
}
@media (max-width: 480px) {
  .flow { grid-template-columns: 1fr; }
  .v-bal b { font-size: 24px; }
  .v-chart { height: 88px; }
  .mq { padding: 36px 0 32px; }
  .mq-t { margin-bottom: 22px; font-size: 12.5px; }
  .mq-item { height: 54px; min-width: 110px; margin: 0 12px; }
  .mq-logo { height: 34px; max-width: 135px; }
  .mq-chip { gap: 9px; padding: 8px 14px 8px 9px; border-radius: 14px; }
  .mq-badge { width: 32px; height: 32px; }
  .mq-chip b { font-size: 14px; }
  .stage-wrap { height: 400px; }
  .f-qr { bottom: 8px; right: 0; }
  .f-coin { display: none; }
  .f-tag { left: 0; bottom: 84px; }
  .v-tag { padding: 8px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .mq-track, .dot, .floaty, .orb { animation: none !important; }
  .rv { opacity: 1; transform: none; transition: none; }
}
</style>
