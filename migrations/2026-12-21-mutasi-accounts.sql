-- Mutasi per akun: tiap merchant pasang rekening sendiri + token webhook sendiri.
CREATE TABLE IF NOT EXISTS mutasi_accounts (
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
);
CREATE INDEX IF NOT EXISTS idx_mutasi_acc_user ON mutasi_accounts("userId");
