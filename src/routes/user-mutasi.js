/**
 * Mutasi accounts — rekening per merchant buat webhook mutasi mandiri.
 *
 * Setiap user bisa daftarkan bank/e-wallet miliknya sendiri (maks 10), masing-masing
 * dapat token unik `mut_...`. Token dipakai di /api/mutasi/in, jadi notifikasi mutasi
 * dari rekening itu cuma nge-match transaksi milik user tersebut.
 */
import { Router } from 'express';
import crypto from 'node:crypto';
import { one, all, sql } from '../db/index.js';
import { getSession } from '../services/auth.js';
import { log } from '../logger.js';

const logger = log('mutasi-acc');
const MAX_ACCOUNTS = 10;

const COLS = 'id, "userId", bank, account_number AS "accountNumber", account_name AS "accountName", label, token, status, matched_count AS "matchedCount", "lastUsedAt", "createdAt"';

const newToken = () => 'mut_' + crypto.randomBytes(18).toString('base64url');

export function userMutasiRoutes() {
   const router = Router();

   async function requireUser(req, res, next) {
      try {
         const token = req.cookies?.session || req.headers['x-session-token'];
         const s = await getSession(token);
         if (!s) return res.status(401).json({ error: 'Login required' });
         req.user = { id: s.userId, email: s.email, role: s.role };
         next();
      } catch (e) { next(e); }
   }

   const own = async (req, res) => {
      const row = await one(`SELECT ${COLS} FROM mutasi_accounts WHERE id = $1 AND "userId" = $2`, [req.params.id, req.user.id]);
      if (!row) res.status(404).json({ error: 'Akun mutasi tidak ditemukan' });
      return row;
   };

   const clean = (v, max) => String(v ?? '').trim().slice(0, max);

   /* ═══ daftar akun ═══ */
   router.get('/accounts', requireUser, async (req, res, next) => {
      try {
         const rows = await all(`SELECT ${COLS} FROM mutasi_accounts WHERE "userId" = $1 ORDER BY "createdAt" ASC`, [req.user.id]);
         res.json({ success: true, data: rows });
      } catch (e) { next(e); }
   });

   /* ═══ tambah akun ═══ */
   router.post('/accounts', requireUser, async (req, res, next) => {
      try {
         const count = await one('SELECT count(*)::int AS n FROM mutasi_accounts WHERE "userId" = $1', [req.user.id]);
         if ((count?.n || 0) >= MAX_ACCOUNTS) {
            return res.status(400).json({ error: `Maksimal ${MAX_ACCOUNTS} akun mutasi per merchant` });
         }
         const bank = clean(req.body?.bank, 24).toUpperCase().replace(/[^A-Z0-9]/g, '');
         const accountNumber = clean(req.body?.accountNumber, 32).replace(/[^\w-]/g, '');
         const accountName = clean(req.body?.accountName, 64);
         const label = clean(req.body?.label, 48);
         if (!bank || !accountNumber) {
            return res.status(400).json({ error: 'Bank dan nomor rekening wajib diisi' });
         }
         const row = await one(
            `INSERT INTO mutasi_accounts (id, "userId", bank, account_number, account_name, label, token, status, "createdAt")
             VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, 'active', $7)
             RETURNING ${COLS}`,
            [req.user.id, bank, accountNumber, accountName || null, label || null, newToken(), new Date().toISOString()]
         );
         logger.ok('akun mutasi baru user=' + req.user.id + ' bank=' + bank);
         res.status(201).json({ success: true, data: row });
      } catch (e) { next(e); }
   });

   /* ═══ rotasi token ═══ */
   router.post('/accounts/:id/rotate', requireUser, async (req, res, next) => {
      try {
         if (!(await own(req, res))) return;
         const row = await one(
            `UPDATE mutasi_accounts SET token = $1 WHERE id = $2 AND "userId" = $3 RETURNING ${COLS}`,
            [newToken(), req.params.id, req.user.id]
         );
         res.json({ success: true, data: row });
      } catch (e) { next(e); }
   });

   /* ═══ aktif / pause ═══ */
   router.post('/accounts/:id/toggle', requireUser, async (req, res, next) => {
      try {
         const cur = await own(req, res);
         if (!cur) return;
         const nextStatus = cur.status === 'active' ? 'paused' : 'active';
         const row = await one(
            `UPDATE mutasi_accounts SET status = $1 WHERE id = $2 AND "userId" = $3 RETURNING ${COLS}`,
            [nextStatus, req.params.id, req.user.id]
         );
         res.json({ success: true, data: row });
      } catch (e) { next(e); }
   });

   /* ═══ hapus ═══ */
   router.delete('/accounts/:id', requireUser, async (req, res, next) => {
      try {
         const cur = await own(req, res);
         if (!cur) return;
         await sql('DELETE FROM mutasi_accounts WHERE id = $1 AND "userId" = $2', [req.params.id, req.user.id]);
         res.json({ success: true });
      } catch (e) { next(e); }
   });

   /* ═══ riwayat match lewat mutasi ═══ */
   router.get('/events', requireUser, async (req, res, next) => {
      try {
         const rows = await all(
            `SELECT "trxId", amount, fee, net, "payAmount", status, "paidAt", "createdAt", entry
             FROM transactions
             WHERE "userId" = $1 AND entry->'raw'->>'source' = 'mutasi'
             ORDER BY COALESCE("paidAt", "createdAt") DESC LIMIT 30`,
            [req.user.id]
         );
         res.json({ success: true, data: rows });
      } catch (e) { next(e); }
   });

   return router;
}
