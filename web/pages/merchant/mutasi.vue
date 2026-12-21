<template>
  <div class="page">
    <div class="head">
      <div>
        <h1>Mutasi Rekening</h1>
        <p class="sub">Pasang rekening milikmu sendiri, notifikasi transfer masuk dicocokkan otomatis per akun</p>
      </div>
      <button class="btn-primary" @click="showAdd = !showAdd">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Tambah Akun
      </button>
    </div>

    <div v-if="showAdd" class="card">
      <div class="card-head">
        <div class="card-title-row">
          <div class="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>
            </svg>
          </div>
          <div>
            <h2>Akun baru</h2>
            <p class="card-sub">Bank / e-wallet pribadi atau bisnis milikmu — dana tetap masuk ke rekeningmu, sistem cuma mencocokkan notifikasinya</p>
          </div>
        </div>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label>Bank / E-wallet</label>
          <select v-model="form.bank">
            <option value="" disabled>Pilih bank atau e-wallet</option>
            <option v-for="b in BANKS" :key="b" :value="b">{{ b }}</option>
            <option value="LAINNYA">Lainnya</option>
          </select>
          <input v-if="form.bank === 'LAINNYA'" v-model="form.bankCustom" placeholder="Tulis nama bank, mis. BANK JAGO" class="inline-input" />
        </div>
        <div class="form-group">
          <label>Nomor rekening / HP</label>
          <input v-model="form.accountNumber" placeholder="1234567890" inputmode="numeric" />
        </div>
        <div class="form-group">
          <label>Nama pemilik</label>
          <input v-model="form.accountName" placeholder="Budi Santoso" />
        </div>
        <div class="form-group">
          <label>Label (opsional)</label>
          <input v-model="form.label" placeholder="Rekening toko A" />
        </div>
      </div>

      <div v-if="formError" class="alert err">{{ formError }}</div>
      <div class="actions">
        <button class="btn-primary" @click="addAccount" :disabled="saving || !form.bank || !form.accountNumber.trim()">
          {{ saving ? 'Menyimpan' : 'Simpan Akun' }}
        </button>
        <button class="btn-ghost" @click="showAdd = false">Batal</button>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div class="card-title-row">
          <div class="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M3 12h4l2-7 4 14 2-7h6"/>
            </svg>
          </div>
          <div>
            <h2>Akun mutasi kamu</h2>
            <p class="card-sub">{{ accounts.length }} akun terpasang &middot; maksimal 10</p>
          </div>
        </div>
        <div class="head-actions">
          <button class="btn-icon" @click="load" :disabled="loading" title="Refresh">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" :class="{ spinning: loading }">
              <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
          </button>
        </div>
      </div>

      <div v-if="loading" class="state"><div class="spinner"></div><p>Memuat</p></div>

      <div v-else-if="accounts.length === 0" class="empty">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 12h4l2-7 4 14 2-7h6"/>
          </svg>
        </div>
        <p>Belum ada akun mutasi. Tambahkan rekeningmu, lalu pasang URL webhook di aplikasi penerus notifikasi.</p>
      </div>

      <div v-else class="acc-list">
        <div v-for="a in accounts" :key="a.id" class="acc" :class="{ paused: a.status !== 'active' }">
          <div class="acc-main">
            <div class="acc-bank">
              <span class="bank-name">{{ a.bank }}</span>
              <span class="acc-status" :class="a.status === 'active' ? 'on' : 'off'">{{ a.status === 'active' ? 'Aktif' : 'Pause' }}</span>
            </div>
            <div class="acc-meta">
              <b>{{ a.accountNumber }}</b>
              <span v-if="a.accountName"> &middot; {{ a.accountName }}</span>
              <span v-if="a.label" class="acc-label">"{{ a.label }}"</span>
            </div>
            <div class="acc-stats">{{ a.matchedCount || 0 }} pembayaran dicocokkan<template v-if="a.lastUsedAt"> &middot; terakhir {{ formatLogDate(a.lastUsedAt) }}</template></div>
          </div>

          <div class="acc-webhook">
            <code class="wh-url">{{ origin }}/api/mutasi/in?key={{ reveal[a.id] ? a.token : maskToken(a.token) }}</code>
            <div class="acc-actions">
              <button class="btn-mini" @click="reveal[a.id] = !reveal[a.id]">{{ reveal[a.id] ? 'Sembunyikan' : 'Lihat token' }}</button>
              <button class="btn-mini" @click="copyWebhook(a)">Salin URL</button>
              <button class="btn-mini" @click="rotateToken(a)" :disabled="busy === a.id">Rotasi token</button>
              <button class="btn-mini" @click="toggleAccount(a)" :disabled="busy === a.id">{{ a.status === 'active' ? 'Pause' : 'Aktifkan' }}</button>
              <button class="btn-mini danger" @click="deleteAccount(a)" :disabled="busy === a.id">Hapus</button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="copyOk" class="alert ok">{{ copyOk }}</div>
      <div v-if="actionError" class="alert err">{{ actionError }}</div>
    </div>

    <div class="card">
      <div class="card-head">
        <div class="card-title-row">
          <div class="card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z"/>
            </svg>
          </div>
          <div>
            <h2>Uji parsing notifikasi</h2>
            <p class="card-sub">Tempel contoh notifikasi transfer (SMS / notif aplikasi bank) untuk memastikan nominalnya terbaca</p>
          </div>
        </div>
      </div>

      <div class="form-group">
        <label>Teks notifikasi</label>
        <textarea v-model="testText" rows="3" placeholder="BCA: Anda menerima transfer masuk dari BUDI sebesar Rp250.037 pada 21/12 14:02"></textarea>
      </div>
      <div class="actions">
        <button class="btn-secondary" @click="runTest" :disabled="!testText.trim()">Uji Parsing</button>
      </div>
      <div v-if="testResult" class="result-status" :class="testResult.parsed?.length ? 'ok' : 'err'">
        <strong>{{ testResult.parsed?.length ? 'Nominal terbaca: Rp ' + testResult.parsed.map((n: number) => n.toLocaleString('id-ID')).join(', Rp ') : 'Tidak ada nominal terbaca' }}</strong>
        <span v-if="testResult.text"> &middot; {{ testResult.text }}</span>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div>
          <h2>Riwayat mutasi masuk</h2>
          <p class="card-sub">30 pembayaran terakhir yang dicocokkan lewat webhook mutasi</p>
        </div>
      </div>

      <div v-if="events.length === 0" class="empty"><p>Belum ada pembayaran lewat mutasi.</p></div>
      <div v-else class="log-table">
        <div class="log-header">
          <span>Transaksi</span><span>Akun</span><span>Nominal</span><span>Waktu lunas</span>
        </div>
        <div v-for="e in events" :key="e.trxId" class="log-row">
          <span class="log-event">{{ e.trxId }}</span>
          <span class="log-url">{{ e.entry?.raw?.accountLabel || e.entry?.raw?.bank || 'mutasi' }}</span>
          <span class="log-http">{{ rp(e.payAmount) }}</span>
          <span class="log-time">{{ formatLogDate(e.paidAt) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })

const { rp } = useApi()
const config = useRuntimeConfig()
const origin = computed(() => (config.public.publicUrl || (import.meta.client ? window.location.origin : '')).replace(/\/+$/, ''))

const BANKS = ['BCA', 'BRI', 'MANDIRI', 'BNI', 'BSI', 'CIMB', 'PERMATA', 'DANAMON', 'SEABANK', 'JAGO', 'JENIUS', 'NEO', 'BLU', 'GOPAY', 'OVO', 'DANA', 'SHOPEEPAY', 'LINKAJA']

const accounts = ref<any[]>([])
const events = ref<any[]>([])
const loading = ref(true)
const showAdd = ref(false)
const saving = ref(false)
const busy = ref('')
const formError = ref('')
const actionError = ref('')
const copyOk = ref('')
const reveal = ref<Record<string, boolean>>({})
const testText = ref('')
const testResult = ref<any>(null)

const form = ref({ bank: '', bankCustom: '', accountNumber: '', accountName: '', label: '' })

async function load() {
  loading.value = true
  try {
    const [a, e]: any = await Promise.all([
      $fetch('/api/user/mutasi/accounts', { credentials: 'include' }).catch(() => ({ data: [] })),
      $fetch('/api/user/mutasi/events', { credentials: 'include' }).catch(() => ({ data: [] })),
    ])
    accounts.value = a.data || []
    events.value = e.data || []
  } finally {
    loading.value = false
  }
}

async function addAccount() {
  formError.value = ''
  const bank = form.value.bank === 'LAINNYA' ? form.value.bankCustom.trim().toUpperCase().replace(/\s+/g, '') : form.value.bank
  if (!bank || !form.value.accountNumber.trim()) { formError.value = 'Bank dan nomor rekening wajib diisi'; return }
  saving.value = true
  try {
    await $fetch('/api/user/mutasi/accounts', {
      method: 'POST',
      credentials: 'include',
      body: {
        bank,
        accountNumber: form.value.accountNumber.trim(),
        accountName: form.value.accountName.trim() || null,
        label: form.value.label.trim() || null,
      },
    })
    form.value = { bank: '', bankCustom: '', accountNumber: '', accountName: '', label: '' }
    showAdd.value = false
    await load()
  } catch (e: any) {
    formError.value = e?.data?.error || e.message
  } finally {
    saving.value = false
  }
}

function maskToken(t: string) {
  if (!t) return ''
  return t.slice(0, 8) + '•'.repeat(12) + t.slice(-4)
}

async function copyWebhook(a: any) {
  const url = `${origin.value}/api/mutasi/in?key=${a.token}`
  try { await navigator.clipboard.writeText(url) } catch {}
  copyOk.value = 'URL webhook disalin — tempel di aplikasi penerus notifikasi / Moota / CekMutasi'
  setTimeout(() => (copyOk.value = ''), 3500)
}

async function rotateToken(a: any) {
  if (!confirm('Rotasi token? URL webhook lama otomatis tidak berlaku.')) return
  busy.value = a.id
  actionError.value = ''
  try {
    await $fetch(`/api/user/mutasi/accounts/${a.id}/rotate`, { method: 'POST', credentials: 'include' })
    await load()
  } catch (e: any) {
    actionError.value = e?.data?.error || e.message
  } finally {
    busy.value = ''
  }
}

async function toggleAccount(a: any) {
  busy.value = a.id
  actionError.value = ''
  try {
    await $fetch(`/api/user/mutasi/accounts/${a.id}/toggle`, { method: 'POST', credentials: 'include' })
    await load()
  } catch (e: any) {
    actionError.value = e?.data?.error || e.message
  } finally {
    busy.value = ''
  }
}

async function deleteAccount(a: any) {
  if (!confirm(`Hapus akun ${a.bank} ${a.accountNumber}?`)) return
  busy.value = a.id
  actionError.value = ''
  try {
    await $fetch(`/api/user/mutasi/accounts/${a.id}`, { method: 'DELETE', credentials: 'include' })
    await load()
  } catch (e: any) {
    actionError.value = e?.data?.error || e.message
  } finally {
    busy.value = ''
  }
}

async function runTest() {
  const token = accounts.value.find((a) => a.status === 'active')?.token
  if (!token) { actionError.value = 'Pasang minimal satu akun aktif dulu (uji parsing pakai token akun)'; return }
  try {
    const r: any = await $fetch(`/api/mutasi/test?key=${encodeURIComponent(token)}`, {
      method: 'POST',
      body: { text: testText.value },
    })
    testResult.value = r
  } catch (e: any) {
    testResult.value = { parsed: [], text: e?.data?.error || e.message }
  }
}

function formatLogDate(s: string) {
  if (!s) return '-'
  return new Date(s).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'short', timeStyle: 'short' })
}

onMounted(load)
</script>

<style scoped>
* { box-sizing: border-box; }

.page {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding-bottom: 60px;
  color: var(--txt);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.head { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
h1 { font-size: 13px; font-weight: 700; color: var(--txt); letter-spacing: -0.02em; }
.sub { font-size: 13px; color: var(--dim); margin-top: 5px; }

.card {
  padding: 22px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 8px;
  margin-bottom: 16px;
  box-shadow: 0 1px 2px rgba(var(--shadow-rgb),.06);
}

.card-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; gap: 12px; flex-wrap: wrap; }
.card-title-row { display: flex; gap: 14px; align-items: flex-start; min-width: 0; }
.card-icon {
  width: 42px; height: 42px;
  border-radius: 8px;
  background: rgba(var(--vio-rgb),0.07);
  border: 1px solid rgba(var(--vio-rgb),0.15);
  color: var(--vio);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.card-icon svg { width: 20px; height: 20px; }
.card h2 { font-size: 13px; font-weight: 750; color: var(--txt); }
.card-sub { font-size: 12.5px; color: var(--dim); margin-top: 4px; line-height: 1.5; }

.head-actions { display: flex; gap: 6px; }

.btn-primary {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 11px 20px;
  background: var(--grad, var(--vio));
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
  box-shadow: 0 1px 2px rgba(var(--shadow-rgb),.06);
}
.btn-primary:hover:not(:disabled) { transform: translateY(-1px); }
.btn-primary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
.btn-primary svg { width: 14px; height: 14px; }

.btn-secondary {
  padding: 11px 16px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 650;
  color: var(--txt);
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
}
.btn-secondary:hover:not(:disabled) { border-color: var(--vio-2); color: var(--vio); }
.btn-secondary:disabled { opacity: 0.4; cursor: not-allowed; }

.btn-ghost {
  padding: 11px 16px;
  background: var(--card);
  border: 1px solid var(--line-2);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 650;
  color: var(--dim);
  cursor: pointer;
  font-family: inherit;
}
.btn-ghost:hover { border-color: var(--line); color: var(--txt); }

.btn-icon {
  width: 34px; height: 34px;
  border-radius: 8px;
  background: var(--card);
  border: 1px solid var(--line);
  color: var(--dim);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
  font-size: 12px;
  font-family: inherit;
}
.btn-icon:hover:not(:disabled) { border-color: var(--vio-2); color: var(--vio); }
.btn-icon:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-icon svg { width: 15px; height: 15px; }
.btn-icon svg.spinning { animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 18px; margin-bottom: 16px; }
.form-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 0; }
.form-group label { font-size: 12px; font-weight: 700; color: var(--txt); }
.form-group input, .form-group select, .form-group textarea {
  width: 100%;
  padding: 12px 14px;
  background: var(--card);
  border: 1px solid var(--line-2);
  border-radius: 8px;
  font-size: 13px;
  color: var(--txt);
  font-family: inherit;
  outline: none;
  transition: all 0.18s;
  resize: vertical;
}
.form-group input::placeholder, .form-group textarea::placeholder { color: var(--dim); opacity: 0.55; }
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
  border-color: var(--vio);
  box-shadow: 0 1px 2px rgba(var(--shadow-rgb),.06);
}
.inline-input { margin-top: 8px; }

.actions { display: flex; gap: 8px; flex-wrap: wrap; }

.alert {
  padding: 11px 14px;
  border-radius: 8px;
  font-size: 12.5px;
  margin-top: 14px;
  line-height: 1.5;
  font-weight: 600;
}
.alert.err { background: rgba(225,29,72,0.05); color: var(--bad, #e11d48); border: 1px solid rgba(225,29,72,0.18); }
.alert.ok { background: rgba(16,185,129,0.07); color: #059669; border: 1px solid rgba(16,185,129,0.25); }

.acc-list { display: flex; flex-direction: column; gap: 12px; }
.acc {
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  transition: opacity .2s;
}
.acc.paused { opacity: .55; }
.acc-main { min-width: 220px; flex: 1; }
.acc-bank { display: flex; align-items: center; gap: 10px; }
.bank-name { font-size: 14px; font-weight: 800; letter-spacing: .02em; }
.acc-status { padding: 3px 10px; border-radius: 999px; font-size: 10.5px; font-weight: 700; }
.acc-status.on { background: rgba(16,185,129,.09); color: #059669; border: 1px solid rgba(16,185,129,.25); }
.acc-status.off { background: rgba(217,119,6,.08); color: #d97706; border: 1px solid rgba(217,119,6,.3); }
.acc-meta { margin-top: 6px; font-size: 12.5px; color: var(--dim); }
.acc-meta b { color: var(--txt); font-family: ui-monospace, monospace; font-weight: 700; }
.acc-label { font-style: italic; }
.acc-stats { margin-top: 4px; font-size: 11.5px; color: var(--dim); }

.acc-webhook { display: flex; flex-direction: column; gap: 8px; justify-content: center; min-width: 0; flex: 1.4; }
.wh-url {
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: var(--vio-ink);
  background: var(--bg-soft, var(--soft));
  border: 1px solid var(--line-2);
  border-radius: 8px;
  padding: 10px 12px;
  word-break: break-all;
}
.acc-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.btn-mini {
  padding: 6px 11px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 650;
  color: var(--dim);
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
  white-space: nowrap;
}
.btn-mini:hover:not(:disabled) { border-color: var(--vio-2); color: var(--vio); }
.btn-mini:disabled { opacity: .45; cursor: not-allowed; }
.btn-mini.danger { color: var(--bad, #e11d48); border-color: rgba(225,29,72,0.25); }
.btn-mini.danger:hover:not(:disabled) { border-color: rgba(225,29,72,0.45); color: var(--bad, #e11d48); }

.result-status {
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 600;
}
.result-status.ok { background: rgba(16,185,129,0.07); border: 1px solid rgba(16,185,129,0.25); color: #059669; }
.result-status.err { background: rgba(225,29,72,0.05); border: 1px solid rgba(225,29,72,0.18); color: var(--bad, #e11d48); }

.state { text-align: center; padding: 40px 20px; color: var(--dim); font-size: 13px; }
.spinner {
  width: 26px; height: 26px;
  border: 3px solid var(--line);
  border-top-color: var(--vio);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 12px;
}

.empty { text-align: center; padding: 40px 20px; color: var(--dim); font-size: 13px; max-width: 420px; margin: 0 auto; line-height: 1.6; }
.empty-icon {
  width: 52px; height: 52px;
  border-radius: 8px;
  background: var(--bg-soft, var(--soft));
  border: 1px solid var(--line);
  color: var(--vio);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 14px;
}
.empty-icon svg { width: 22px; height: 22px; }

.log-table { width: 100%; }
.log-header, .log-row {
  display: grid;
  grid-template-columns: minmax(140px, 1.4fr) minmax(100px, 1fr) minmax(90px, .8fr) minmax(120px, 1fr);
  gap: 16px;
  padding: 14px 4px;
  align-items: center;
}
.log-header { font-size: 10.5px; font-weight: 700; color: var(--dim); border-bottom: 1px solid var(--line); }
.log-row { border-bottom: 1px solid var(--line); font-size: 12.5px; }
.log-row:last-child { border-bottom: none; }
.log-row:hover { background: var(--bg-soft, var(--soft)); }
.log-event { font-family: ui-monospace, monospace; font-size: 12px; color: var(--vio-ink); font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.log-url { color: var(--dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.log-http { font-family: ui-monospace, monospace; font-weight: 700; color: var(--txt); }
.log-time { font-size: 11.5px; color: var(--dim); white-space: nowrap; }

@media (max-width: 900px) {
  .form-grid { grid-template-columns: 1fr; }
  .log-header, .log-row { grid-template-columns: 1.4fr 1fr 1fr; }
  .log-header span:nth-child(4), .log-row span:nth-child(4) { display: none; }
}
@media (max-width: 640px) {
  .page { padding-bottom: 40px; }
  .card { padding: 16px; }
  .acc-webhook { flex: 1 0 100%; }
}
</style>
