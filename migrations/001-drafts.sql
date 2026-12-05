CREATE TABLE IF NOT EXISTS draft (
  id TEXT PRIMARY KEY,
  tenant TEXT NOT NULL CHECK (tenant IN ('game', 'casino')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS draft_tenant_time ON draft (tenant, created_at DESC);
