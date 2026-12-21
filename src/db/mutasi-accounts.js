/**
 * DB helpers buat tabel mutasi_accounts (rekening per merchant).
 */
import { one, all, sql } from './index.js';

const COLS = 'id, "userId", bank, account_number, account_name, label, token, status, matched_count, "lastUsedAt", "createdAt"';

export async function ensureTable() {
   await sql(`CREATE TABLE IF NOT EXISTS mutasi_accounts (
      id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
      "userId"       TEXT NOT NULL,
      bank           TEXT NOT NULL,
      account_number TEXT NOT NULL,
      account_name   TEXT,
      label          TEXT,
      token          TEXT UNIQUE NOT NULL,
      status         TEXT NOT NULL DEFAULT 'active',
      matched_count  INTEGER NOT NULL DEFAULT 0,
      "lastUsedAt"   TEXT,
      "createdAt"    TEXT NOT NULL
   )`);
   await sql('CREATE INDEX IF NOT EXISTS idx_mutasi_acc_user ON mutasi_accounts("userId")');
}

export const byToken = async (token) =>
   one(`SELECT ${COLS} FROM mutasi_accounts WHERE token = $1`, [token]);

/** Naikkan counter match + catat pemakaian terakhir (best effort, jangan ganggu alur bayar). */
export async function touch(id, matched = true) {
   try {
      await sql(
         `UPDATE mutasi_accounts SET "lastUsedAt" = $1${matched ? ', matched_count = matched_count + 1' : ''} WHERE id = $2`,
         [new Date().toISOString(), id]
      );
   } catch { /* tidak fatal */ }
}
