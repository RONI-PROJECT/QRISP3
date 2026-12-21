import { readFileSync, writeFileSync } from 'fs'
const files = [
  'src/routes/admin-panel.js',
  'website/src/routes/admin-panel.js',
  'web/pages/panel/users.vue',
  'website/web/pages/panel/users.vue',
]
const R = [
  ["import { verifyTurnstile } from '../services/turnstile.js';",
   "import { verifyTurnstile } from '../services/turnstile.js';\nimport { createNotification } from '../services/notifications.js';"],
  [`   router.post('/users/:id/admin', requireAdmin, async (req, res, next) => {
      try {
         const flag = req.body?.isAdmin === true;
         await sql(\`UPDATE users SET "isAdmin" = $1 WHERE id = $2\`, [flag, req.params.id]);
         res.json({ success: true, isAdmin: flag });
      } catch (e) { next(e); }
   });`,
`   router.post('/users/:id/admin', requireAdmin, async (req, res, next) => {
      try {
         const flag = req.body?.isAdmin === true;
         await sql(\`UPDATE users SET "isAdmin" = $1 WHERE id = $2\`, [flag, req.params.id]);
         res.json({ success: true, isAdmin: flag });
      } catch (e) { next(e); }
   });

   // TOP UP SALDO MANUAL (restore saldo user)
   router.post('/users/:id/topup', requireAdmin, async (req, res, next) => {
      try {
         const user = await one(\`SELECT id, email, name FROM users WHERE id = $1\`, [req.params.id]);
         if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
         const amount = Math.floor(Number(req.body?.amount));
         if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount < 100 || amount > 50000000) {
            return res.status(400).json({ error: 'Nominal tidak valid (min Rp 100, max Rp 50.000.000)' });
         }
         const note = String(req.body?.note || '').slice(0, 200);
         let feePercent = 2;
         try {
            const row = await one(\`SELECT value FROM app_settings WHERE key = 'fee_transaction_percent'\`);
            const pct = Number(row?.value);
            if (Number.isFinite(pct) && pct >= 0) feePercent = pct;
         } catch {}
         const fee = Math.round(amount * feePercent / 100);
         const net = Math.max(0, amount - fee);
         const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
         const trxId = 'CSP-' + Array.from(crypto.randomBytes(10)).map((b) => A[b % A.length]).join('');
         const now = new Date().toISOString();
         await sql(
            \`INSERT INTO transactions
               ("trxId","userId",status,amount,fee,net,"merchantAmount","feePercent",total,"payAmount","qrString","createdAt","expiresAt","paidAt",metadata)
             VALUES ($1,$2,'PAID',$3,$4,$5,$5,$6,$3,$3,'MANUAL-TOPUP',$7,$7,$7,$8::jsonb)\`,
            [trxId, user.id, amount, fee, net, feePercent, now,
             JSON.stringify({ topup: true, note: note || undefined, by: 'admin' })]
         );
         await sql(\`UPDATE users SET balance = balance + $1 WHERE id = $2\`, [net, user.id]);
         await createNotification(user.id, 'payment', 'Saldo tersedia bertambah',
            'Saldo ditambahkan admin. Saldo Tersedia +Rp ' + net.toLocaleString('id-ID') + '.' + (note ? ' Catatan: ' + note : ''),
            { trxId, amount, fee, net, topup: true });
         const u = await one(\`SELECT balance FROM users WHERE id = $1\`, [user.id]);
         res.json({ success: true, data: { trxId, amount, fee, feePercent, net, balance: Number(u?.balance || 0) } });
      } catch (e) { next(e); }
   });`],
  [`        <div class="actions">
          <button v-if="u.status === 'active'" class="btn-action btn-ban" @click="openConfirm(u, 'ban')" title="Ban user">`,
`        <div class="actions">
          <button class="btn-action btn-topup" @click="openTopup(u)" title="Top Up Saldo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="6" width="20" height="12" rx="2"/>
              <circle cx="12" cy="12" r="2.5"/>
              <path d="M6 12h.01M18 12h.01"/>
            </svg>
          </button>
          <button v-if="u.status === 'active'" class="btn-action btn-ban" @click="openConfirm(u, 'ban')" title="Ban user">`],
  [`    <!-- MODAL HAPUS SEMUA -->`,
`    <!-- MODAL TOP UP -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="topupTarget" class="modal-overlay" @click.self="closeTopup">
          <div class="modal">
            <div class="modal-head">
              <div class="modal-icon icon-ok">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="2" y="6" width="20" height="12" rx="2"/>
                  <circle cx="12" cy="12" r="2.5"/>
                  <path d="M6 12h.01M18 12h.01"/>
                </svg>
              </div>
              <div>
                <h2>Top Up Saldo</h2>
                <p class="modal-sub">Masuk sebagai transaksi PAID manual, potong fee {{ topupFeePct }}%</p>
              </div>
            </div>
            <div class="modal-body">
              <div class="user-info">
                <div class="user-avatar">{{ (topupTarget.name || topupTarget.email || 'U').charAt(0).toUpperCase() }}</div>
                <div class="user-detail">
                  <div class="user-name">{{ topupTarget.name || 'Tanpa nama' }}</div>
                  <div class="user-email">{{ topupTarget.email }}</div>
                </div>
              </div>
              <div class="tp-field">
                <label class="tp-label">Nominal (gross)</label>
                <input v-model="topupAmount" type="number" min="100" class="tp-input" placeholder="misal 1000" @input="topupError = ''" />
              </div>
              <div class="tp-field">
                <label class="tp-label">Catatan (opsional)</label>
                <input v-model="topupNote" type="text" maxlength="200" class="tp-input" placeholder="misal: restore saldo ilang" />
              </div>
              <div class="tp-preview">
                <div class="tp-row"><span>Fee ({{ topupFeePct }}%)</span><strong>-{{ rupiahFmt(topupFee) }}</strong></div>
                <div class="tp-row tp-net"><span>Net masuk ke user</span><strong>{{ rupiahFmt(topupNet) }}</strong></div>
              </div>
              <p v-if="topupError" class="tp-error">{{ topupError }}</p>
            </div>
            <div class="modal-foot">
              <button class="btn-cancel" @click="closeTopup" :disabled="topupBusy">Batal</button>
              <button class="btn-confirm btn-grad" @click="doTopup" :disabled="topupBusy || topupNet <= 0">
                <span>{{ topupBusy ? 'Memproses' : 'Top Up Sekarang' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- MODAL HAPUS SEMUA -->`],
  [`function closeDeleteAll() {`,
`// Top up saldo
const topupTarget = ref<any>(null)
const topupAmount = ref('')
const topupNote = ref('')
const topupBusy = ref(false)
const topupError = ref('')
const topupFeePct = ref(2)
const topupGross = computed(() => Math.floor(Number(topupAmount.value) || 0))
const topupFee = computed(() => Math.round(topupGross.value * topupFeePct.value / 100))
const topupNet = computed(() => Math.max(0, topupGross.value - topupFee.value))
function openTopup(u: any) {
  topupTarget.value = u
  topupAmount.value = ''
  topupNote.value = ''
  topupError.value = ''
}
function closeTopup() {
  if (topupBusy.value) return
  topupTarget.value = null
}
function rupiahFmt(n: number) {
  return 'Rp ' + Number(n || 0).toLocaleString('id-ID')
}
async function doTopup() {
  if (!topupTarget.value || topupBusy.value) return
  if (!topupGross.value || topupGross.value < 100) {
    topupError.value = 'Nominal minimal Rp 100'
    return
  }
  topupBusy.value = true
  try {
    const r: any = await $fetch(\`/api/admin-panel/users/\${topupTarget.value.id}/topup\`, {
      method: 'POST',
      credentials: 'include',
      body: { amount: topupGross.value, note: topupNote.value },
    })
    toast.value = \`Top up \${topupTarget.value.email}: +\${rupiahFmt(r.data?.net || 0)} net (fee \${rupiahFmt(r.data?.fee || 0)})\`
    setTimeout(() => toast.value = '', 3500)
    topupTarget.value = null
    await load()
  } catch (e: any) {
    topupError.value = 'Gagal: ' + (e?.data?.error || e.message)
  } finally {
    topupBusy.value = false
  }
}

function closeDeleteAll() {`],
  [`.btn-unban:hover {
  background: rgba(16,185,129,0.05);
  border-color: rgba(16,185,129,0.35);
  color: #059669;
}`,
`.btn-unban:hover {
  background: rgba(16,185,129,0.05);
  border-color: rgba(16,185,129,0.35);
  color: #059669;
}
.btn-topup:hover {
  background: rgba(59,130,246,0.06);
  border-color: rgba(59,130,246,0.4);
  color: #3b82f6;
}`],
  [`</style>`,
`/* TOP UP */
.tp-field { margin-top: 12px; }
.tp-label { display: block; font-size: 11.5px; font-weight: 700; color: var(--dim, #64748b); margin-bottom: 6px; }
.tp-input {
  width: 100%; box-sizing: border-box;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--line, #e2e8f0);
  background: rgba(15,23,42,0.03);
  color: var(--txt, #0f172a);
  font-size: 13.5px; font-weight: 600;
  font-family: inherit;
  outline: none;
}
.tp-input:focus { border-color: #3b82f6; }
.tp-preview { margin-top: 14px; padding: 10px 12px; border-radius: 8px; border: 1px dashed var(--line, #e2e8f0); }
.tp-row { display: flex; justify-content: space-between; font-size: 12px; color: var(--dim, #64748b); padding: 2px 0; }
.tp-row strong { font-variant-numeric: tabular-nums; color: var(--txt, #0f172a); }
.tp-net strong { color: #059669; }
.tp-error { margin: 10px 0 0; font-size: 12px; color: var(--bad, #e11d48); font-weight: 600; }
</style>`],
]
const must = {
  'src/routes/admin-panel.js': ["createNotification } from '../services/notifications.js'", "router.post('/users/:id/topup'", 'MANUAL-TOPUP'],
  'web/pages/panel/users.vue': ['openTopup(u)', 'MODAL TOP UP', 'async function doTopup()', '.btn-topup:hover', '.tp-input:focus'],
  'website/src/routes/admin-panel.js': ["router.post('/users/:id/topup'"],
  'website/web/pages/panel/users.vue': ['MODAL TOP UP'],
}
const fails = []
for (const f of files) {
  let s = readFileSync(f, 'utf8')
  const marker = f.includes('admin-panel') ? 'MANUAL-TOPUP' : 'MODAL TOP UP'
  if (s.includes(marker)) { console.log('SKIP (udah dipatch)', f); continue }
  for (const [a, b] of R) { if (s.includes(a)) s = s.split(a).join(b) }
  writeFileSync(f, s)
}
for (const [f, cks] of Object.entries(must)) {
  for (const c of cks) {
    if (readFileSync(f, 'utf8').includes(c)) console.log('OK  ', f, '::', c.slice(0, 40))
    else fails.push(f + ' :: ' + c)
  }
}
if (fails.length) { console.error('GAGAL:\n' + fails.join('\n')); process.exit(1) }
console.log('PATCH TOPUP BERES')
