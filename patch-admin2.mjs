import { readFileSync, writeFileSync } from 'fs'
const files = [
  'src/routes/admin-panel.js',
  'website/src/routes/admin-panel.js',
  'web/components/VolumeChart.vue',
  'website/web/components/VolumeChart.vue',
  'web/pages/panel/users.vue',
  'website/web/pages/panel/users.vue',
]
const BACKEND_ADD = `

   router.post('/users/:id/password', requireAdmin, async (req, res, next) => {
      try {
         const user = await one(\`SELECT id FROM users WHERE id = $1\`, [req.params.id]);
         if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
         const pw = String(req.body?.password || '');
         if (pw.length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter' });
         await sql(\`UPDATE users SET password = $1 WHERE id = $2\`, [await hashPassword(pw), req.params.id]);
         res.json({ success: true });
      } catch (e) { next(e); }
   });

   router.post('/users/:id/email', requireAdmin, async (req, res, next) => {
      try {
         const user = await one(\`SELECT id FROM users WHERE id = $1\`, [req.params.id]);
         if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
         const email = String(req.body?.email || '').trim().toLowerCase();
         if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return res.status(400).json({ error: 'Format email tidak valid' });
         const dup = await one(\`SELECT id FROM users WHERE email = $1 AND id <> $2\`, [email, req.params.id]);
         if (dup) return res.status(400).json({ error: 'Email sudah dipakai user lain' });
         await sql(\`UPDATE users SET email = $1 WHERE id = $2\`, [email, req.params.id]);
         res.json({ success: true });
      } catch (e) { next(e); }
   });

   // BACKUP ZIP (.env + dump semua tabel)
   function sqlVal(v) {
      if (v === null || v === undefined) return 'NULL';
      if (typeof v === 'number') return String(v);
      if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
      if (v instanceof Date) return \`'\${v.toISOString()}'\`;
      if (typeof v === 'object') return \`'\${JSON.stringify(v).replace(/'/g, "''")}'\`;
      return \`'\${String(v).replace(/'/g, "''")}'\`;
   }
   function crc32(buf) {
      if (!crc32.table) {
         crc32.table = new Int32Array(256);
         for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            crc32.table[n] = c;
         }
      }
      let crc = -1;
      for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ crc32.table[(crc ^ buf[i]) & 0xFF];
      return (crc ^ -1) >>> 0;
   }
   function zipStore(entries) {
      const chunks = []; const central = []; let offset = 0;
      const now = new Date();
      const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | (Math.floor(now.getSeconds() / 2) & 0x1f);
      const dosDate = (((now.getFullYear() - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0xf) << 5) | (now.getDate() & 0x1f);
      for (const e of entries) {
         const nameBuf = Buffer.from(e.name, 'utf8');
         const crc = crc32(e.data);
         const lh = Buffer.alloc(30);
         lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6);
         lh.writeUInt16LE(0, 8); lh.writeUInt16LE(dosTime, 10); lh.writeUInt16LE(dosDate, 12);
         lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(e.data.length, 18); lh.writeUInt32LE(e.data.length, 22);
         lh.writeUInt16LE(nameBuf.length, 26); lh.writeUInt16LE(0, 28);
         chunks.push(lh, nameBuf, e.data);
         const ch = Buffer.alloc(46);
         ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
         ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(0, 10);
         ch.writeUInt16LE(dosTime, 12); ch.writeUInt16LE(dosDate, 14);
         ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(e.data.length, 20); ch.writeUInt32LE(e.data.length, 24);
         ch.writeUInt16LE(nameBuf.length, 28); ch.writeUInt16LE(0, 30); ch.writeUInt16LE(0, 32);
         ch.writeUInt16LE(0, 34); ch.writeUInt16LE(0, 36); ch.writeUInt32LE(0, 38); ch.writeUInt32LE(offset, 42);
         central.push(Buffer.concat([ch, nameBuf]));
         offset += 30 + nameBuf.length + e.data.length;
      }
      const cdBuf = Buffer.concat(central);
      const eocd = Buffer.alloc(22);
      eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(0, 4); eocd.writeUInt16LE(0, 6);
      eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10);
      eocd.writeUInt32LE(cdBuf.length, 12); eocd.writeUInt32LE(offset, 16); eocd.writeUInt16LE(0, 20);
      return Buffer.concat([...chunks, cdBuf, eocd]);
   }
   router.get('/backup', requireAdmin, async (req, res, next) => {
      try {
         const skipEnv = (k) => /^(npm_|NODE_|VERCEL_|LAMBDA_|AWS_|LD_)/.test(k) ||
            ['PATH', 'HOME', 'PWD', 'TMPDIR', 'LANG', 'TZ', 'PORT', 'SHLVL', '_', 'INIT_CWD', 'TERM', 'SHELL', 'USER', 'LOGNAME'].includes(k);
         const envOut = Object.entries(process.env)
            .filter(([k]) => !skipEnv(k))
            .map(([k, v]) => \`\${k}=\${v}\`)
            .sort((a, b) => a.localeCompare(b))
            .join('\\n');
         let dbSql = '';
         try {
            const tables = (await all(\`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name\`))
               .map((r) => r.table_name);
            dbSql = \`-- G2CSPAY BACKUP \${new Date().toISOString()}\\n-- Restore: jalankan migrations/schema.sql dulu, lalu file ini\\nBEGIN;\\n\`;
            for (const t of tables) {
               const rows = await all(\`SELECT * FROM "\${t}"\`);
               if (!rows.length) { dbSql += \`\\n-- \${t}: (kosong)\\n\`; continue; }
               dbSql += \`\\n-- \${t} (\${rows.length} baris)\\n\`;
               for (const row of rows) {
                  const cols = Object.keys(row).map((c) => \`"\${c}"\`).join(',');
                  const vals = Object.values(row).map(sqlVal).join(',');
                  dbSql += \`INSERT INTO "\${t}" (\${cols}) VALUES (\${vals}) ON CONFLICT DO NOTHING;\\n\`;
               }
            }
            dbSql += '\\nCOMMIT;\\n';
         } catch (e) { dbSql = '-- DB dump gagal: ' + e.message + '\\n'; }
         const info = JSON.stringify({ app: 'g2cspay', backupAt: new Date().toISOString(), isi: ['.env', 'database.sql', 'info.json'] }, null, 2);
         const zip = zipStore([
            { name: '.env', data: Buffer.from(envOut, 'utf8') },
            { name: 'database.sql', data: Buffer.from(dbSql, 'utf8') },
            { name: 'info.json', data: Buffer.from(info, 'utf8') },
         ]);
         res.setHeader('Content-Type', 'application/zip');
         res.setHeader('Content-Disposition', \`attachment; filename="backup-g2cspay-\${new Date().toISOString().slice(0, 10)}.zip"\`);
         res.setHeader('Content-Length', String(zip.length));
         res.send(zip);
      } catch (e) { next(e); }
   });`
const R = [
  ["import { createNotification } from '../services/notifications.js';",
   "import { createNotification } from '../services/notifications.js';\nimport { hashPassword } from '../services/auth.js';"],
  [`         const u = await one(\`SELECT balance FROM users WHERE id = $1\`, [user.id]);
         res.json({ success: true, data: { trxId, amount, fee, feePercent, net, balance: Number(u?.balance || 0) } });
      } catch (e) { next(e); }
   });`,
`         const u = await one(\`SELECT balance FROM users WHERE id = $1\`, [user.id]);
         res.json({ success: true, data: { trxId, amount, fee, feePercent, net, balance: Number(u?.balance || 0) } });
      } catch (e) { next(e); }
   });${BACKEND_ADD}`],
  [`.tt-row strong { color: var(--vio-deep, #134e4a); font-weight: 700; font-size: 13px; }`,
   `.tt-row strong { color: #ffffff; font-weight: 700; font-size: 13px; }`],
  [`.sum-total {
  font-size: 13px;
  font-weight: 700;
  color: var(--txt, #0f172a);`,
`.sum-total {
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;`],
  [`        <button class="btn-delete-all" @click="showDeleteAll = true" :disabled="list.length === 0">`,
`        <button class="btn-backup" @click="downloadBackup" title="Download backup ZIP (.env + database)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          <span>Backup ZIP</span>
        </button>
        <button class="btn-delete-all" @click="showDeleteAll = true" :disabled="list.length === 0">`],
  [`            <span>Daftar {{ formatDate(u.createdAt) }}</span>
          </div>`,
`            <span>Daftar {{ formatDate(u.createdAt) }}</span>
            <span class="meta-dot">·</span>
            <span class="saldo-val">Saldo {{ rupiahFmt(u.balance) }}</span>
          </div>`],
  [`          <button v-if="u.status === 'active'" class="btn-action btn-ban" @click="openConfirm(u, 'ban')" title="Ban user">`,
`          <button class="btn-action btn-key" @click="openEdit(u, 'password')" title="Ganti Password">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </button>
          <button class="btn-action btn-mail" @click="openEdit(u, 'email')" title="Ganti Email">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </button>
          <button v-if="u.status === 'active'" class="btn-action btn-ban" @click="openConfirm(u, 'ban')" title="Ban user">`],
  [`    <!-- MODAL TOP UP -->`,
`    <!-- MODAL EDIT USER (PW/EMAIL) -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="editTarget" class="modal-overlay" @click.self="closeEdit">
          <div class="modal">
            <div class="modal-head">
              <div class="modal-icon icon-ok">
                <svg v-if="editMode === 'password'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div>
                <h2>{{ editMode === 'password' ? 'Ganti Password' : 'Ganti Email' }}</h2>
                <p class="modal-sub">{{ editTarget.email }}</p>
              </div>
            </div>
            <div class="modal-body">
              <div class="tp-field">
                <label class="tp-label">{{ editMode === 'password' ? 'Password baru (min 6 karakter)' : 'Email baru' }}</label>
                <input v-model="editValue" :type="editMode === 'password' ? 'password' : 'email'" class="tp-input" :placeholder="editMode === 'password' ? 'password baru' : 'nama@email.com'" @input="editError = ''" />
              </div>
              <p v-if="editError" class="tp-error">{{ editError }}</p>
            </div>
            <div class="modal-foot">
              <button class="btn-cancel" @click="closeEdit" :disabled="editBusy">Batal</button>
              <button class="btn-confirm btn-grad" @click="doEdit" :disabled="editBusy">
                <span>{{ editBusy ? 'Memproses' : 'Simpan' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- MODAL TOP UP -->`],
  [`// Top up saldo
const topupTarget = ref<any>(null)`,
`// Edit user (ganti pw / email) + backup
const editTarget = ref<any>(null)
const editMode = ref<'password' | 'email'>('password')
const editValue = ref('')
const editBusy = ref(false)
const editError = ref('')
function openEdit(u: any, mode: 'password' | 'email') {
  editTarget.value = u
  editMode.value = mode
  editValue.value = ''
  editError.value = ''
}
function closeEdit() {
  if (editBusy.value) return
  editTarget.value = null
}
async function doEdit() {
  if (!editTarget.value || editBusy.value) return
  const v = editValue.value.trim()
  if (editMode.value === 'password' && v.length < 6) { editError.value = 'Password minimal 6 karakter'; return }
  if (editMode.value === 'email' && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v)) { editError.value = 'Format email tidak valid'; return }
  editBusy.value = true
  try {
    await $fetch(\`/api/admin-panel/users/\${editTarget.value.id}/\${editMode.value === 'password' ? 'password' : 'email'}\`, {
      method: 'POST',
      credentials: 'include',
      body: editMode.value === 'password' ? { password: v } : { email: v },
    })
    toast.value = \`\${editTarget.value.email} berhasil diupdate (\${editMode.value})\`
    setTimeout(() => toast.value = '', 3000)
    editTarget.value = null
    await load()
  } catch (e: any) {
    editError.value = 'Gagal: ' + (e?.data?.error || e.message)
  } finally {
    editBusy.value = false
  }
}
function downloadBackup() {
  toast.value = 'Backup disiapkan, download mulai otomatis...'
  setTimeout(() => toast.value = '', 2500)
  window.location.href = '/api/admin-panel/backup'
}

// Top up saldo
const topupTarget = ref<any>(null)`],
  [`.btn-topup:hover {
  background: rgba(59,130,246,0.06);
  border-color: rgba(59,130,246,0.4);
  color: #3b82f6;
}`,
`.btn-topup:hover {
  background: rgba(59,130,246,0.06);
  border-color: rgba(59,130,246,0.4);
  color: #3b82f6;
}
.btn-key:hover {
  background: rgba(245,158,11,0.06);
  border-color: rgba(245,158,11,0.4);
  color: #f59e0b;
}
.btn-mail:hover {
  background: rgba(139,92,246,0.06);
  border-color: rgba(139,92,246,0.4);
  color: #8b5cf6;
}
.saldo-val { color: #10b981; font-weight: 700; }
.btn-backup {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 9px 14px;
  border-radius: 8px;
  background: var(--card);
  border: 1px solid var(--line);
  color: var(--dim);
  font-size: 12px; font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
  -webkit-tap-highlight-color: transparent;
}
.btn-backup:hover { border-color: rgba(59,130,246,0.5); color: #3b82f6; background: rgba(59,130,246,0.06); }
.btn-backup svg { width: 14px; height: 14px; }`],
]
const must = {
  'src/routes/admin-panel.js': ["hashPassword } from '../services/auth.js'", "router.get('/backup'", 'function zipStore', "router.post('/users/:id/password'", "router.post('/users/:id/email'"],
  'web/components/VolumeChart.vue': ['.tt-row strong { color: #ffffff', 'color: #ffffff;\n  letter-spacing: -0.02em;'],
  'web/pages/panel/users.vue': ['downloadBackup', 'openEdit(u, ', 'MODAL EDIT USER', '.saldo-val', '.btn-backup'],
  'website/src/routes/admin-panel.js': ["router.get('/backup'"],
  'website/web/components/VolumeChart.vue': ['.tt-row strong { color: #ffffff'],
  'website/web/pages/panel/users.vue': ['downloadBackup'],
}
const markers = { 'admin-panel': "router.get('/backup'", 'VolumeChart': '.tt-row strong { color: #ffffff', 'users.vue': 'downloadBackup' }
const fails = []
for (const f of files) {
  let s = readFileSync(f, 'utf8')
  const mk = Object.entries(markers).find(([k]) => f.includes(k))
  if (mk && s.includes(mk[1])) { console.log('SKIP (udah dipatch)', f); continue }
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
console.log('PATCH ADMIN2 BERES')
