import { readFileSync, writeFileSync } from 'fs'
const files = [
  'src/routes/user-extra.js',
  'website/src/routes/user-extra.js',
  'web/components/VolumeChart.vue',
  'website/web/components/VolumeChart.vue',
  'web/pages/merchant/index.vue',
  'website/web/pages/merchant/index.vue',
]
const R = [
  ['const days = Math.min(Number(req.query.days) || 7, 30);',
   'const days = Math.min(Number(req.query.days) || 7, 90);'],
  ['const key = new Date(r.createdAt).toISOString().slice(0, 10);',
   "const key = new Date(r.createdAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });"],
  ['if (!buckets[key]) buckets[key] = { paidAmount: 0 };',
   'if (!buckets[key]) buckets[key] = { paidAmount: 0, count: 0 };'],
  ["if (r.status === 'PAID') buckets[key].paidAmount += Number(r.amount);",
   "if (r.status === 'PAID') { buckets[key].paidAmount += Number(r.amount); buckets[key].count += 1; }"],
  ['const d = new Date();\n            d.setDate(d.getDate() - i);\n            const key = d.toISOString().slice(0, 10);',
   'const d = new Date(Date.now() - i * 86400000);\n            const key = d.toLocaleDateString(\'en-CA\', { timeZone: \'Asia/Jakarta\' });'],
  ["label: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),",
   "label: d.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short' }),"],
  ['paidAmount: buckets[key]?.paidAmount || 0,',
   'paidAmount: buckets[key]?.paidAmount || 0,\n               count: buckets[key]?.count || 0,'],
  ["$fetch('/api/user/stats?days=30', opt),",
   "$fetch('/api/user/stats?days=90', opt),"],
  ["if (n >= 1_000) return (n / 1_000).toFixed(0) + 'rb'",
   "if (n >= 1_000) return ((n / 1_000) % 1 === 0 ? (n / 1_000).toFixed(0) : (n / 1_000).toFixed(1)) + 'rb'"],
]
let fails = []
for (const f of files) {
  let s = readFileSync(f, 'utf8')
  for (const [a, b] of R) { if (s.includes(a)) s = s.split(a).join(b) }
  writeFileSync(f, s)
}
const must = {
  'src/routes/user-extra.js': ['|| 7, 90);', "{ timeZone: 'Asia/Jakarta' }", '{ paidAmount: 0, count: 0 }', 'buckets[key].count += 1', 'count: buckets[key]?.count || 0,'],
  'web/components/VolumeChart.vue': ["(n / 1_000).toFixed(1)) + 'rb'"],
  'web/pages/merchant/index.vue': ['stats?days=90'],
  'website/src/routes/user-extra.js': ['|| 7, 90);', "{ timeZone: 'Asia/Jakarta' }", '{ paidAmount: 0, count: 0 }', 'buckets[key].count += 1', 'count: buckets[key]?.count || 0,'],
  'website/web/components/VolumeChart.vue': ["(n / 1_000).toFixed(1)) + 'rb'"],
  'website/web/pages/merchant/index.vue': ['stats?days=90'],
}
for (const [f, cks] of Object.entries(must)) {
  const s = readFileSync(f, 'utf8')
  for (const c of cks) { if (!s.includes(c)) fails.push(f + ' :: ' + c); else console.log('OK  ', f, '::', c.slice(0, 40)) }
}
if (fails.length) { console.error('GAGAL:\n' + fails.join('\n')); process.exit(1) }
console.log('PATCH BERES')
