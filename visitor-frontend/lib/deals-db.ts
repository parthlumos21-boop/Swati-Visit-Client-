export const DEALS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS deals (
    id VARCHAR(36) PRIMARY KEY,
    deal_no VARCHAR(30) UNIQUE NOT NULL,
    account_id VARCHAR(36) REFERENCES accounts(id) ON DELETE CASCADE,
    account_no VARCHAR(30) DEFAULT '',
    account_name VARCHAR(200) DEFAULT '',
    project_name VARCHAR(200) DEFAULT '',
    deal_date DATE,
    deal_owner VARCHAR(150) DEFAULT '',
    account_owner VARCHAR(150) DEFAULT '',
    deal_type VARCHAR(150) DEFAULT '',
    deal_status VARCHAR(80) DEFAULT 'New',
    deal_value NUMERIC(18, 2),
    po_value NUMERIC(18, 2),
    currency VARCHAR(15) DEFAULT 'INR',
    job_number VARCHAR(100) DEFAULT '',
    quotation_number VARCHAR(150) DEFAULT '',
    quotation_owner_name VARCHAR(150) DEFAULT '',
    reason_for_lost TEXT DEFAULT '',
    added_by VARCHAR(150) DEFAULT 'Admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

export async function getNextDealNo(clientOrPool: {
  query: (sql: string) => Promise<{ rows: Array<{ deal_no?: string }> }>;
}): Promise<string> {
  const res = await clientOrPool.query(
    `SELECT deal_no FROM deals WHERE deal_no ~ '^DEAL-[0-9]+$' ORDER BY CAST(SUBSTRING(deal_no FROM 6) AS INTEGER) DESC LIMIT 1;`
  );
  if (res.rows.length === 0 || !res.rows[0].deal_no) return "DEAL-1001";
  const lastNum = parseInt(String(res.rows[0].deal_no).replace("DEAL-", ""), 10);
  if (!Number.isFinite(lastNum)) return "DEAL-1001";
  return `DEAL-${lastNum + 1}`;
}
