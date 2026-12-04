export const QUOTATIONS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS quotations (
    id VARCHAR(36) PRIMARY KEY,
    quotation_number VARCHAR(40) UNIQUE NOT NULL,
    old_quotation_no VARCHAR(60) DEFAULT '',
    link_type VARCHAR(20) NOT NULL DEFAULT 'ACCOUNT',
    account_id VARCHAR(36) REFERENCES accounts(id) ON DELETE SET NULL,
    deal_id VARCHAR(36) REFERENCES deals(id) ON DELETE SET NULL,
    quotation_date DATE,
    valid_until DATE,
    project_name VARCHAR(200) DEFAULT '',
    product_group VARCHAR(150) DEFAULT '',
    hsn_sac_code VARCHAR(60) DEFAULT '',
    r0_amount NUMERIC(18, 2),
    account_name VARCHAR(200) DEFAULT '',
    contact_person VARCHAR(150) DEFAULT '',
    product_name VARCHAR(200) DEFAULT '',
    current_revision VARCHAR(40) DEFAULT 'R0',
    quotation_logo VARCHAR(255) DEFAULT '/images/swati-emblem.png',
    organization_name VARCHAR(200) DEFAULT 'Swati Switchgears (India) Pvt. Ltd.',
    organization_address TEXT DEFAULT '',
    organization_email VARCHAR(255) DEFAULT '',
    organization_phone VARCHAR(50) DEFAULT '',
    organization_gstin VARCHAR(30) DEFAULT '',
    organization_state_code VARCHAR(20) DEFAULT '',
    currency VARCHAR(15) DEFAULT 'INR',
    client_address_line1 TEXT DEFAULT '',
    client_address_line2 TEXT DEFAULT '',
    client_address_line3 TEXT DEFAULT '',
    client_telephone VARCHAR(50) DEFAULT '',
    client_email VARCHAR(255) DEFAULT '',
    client_gstin VARCHAR(30) DEFAULT '',
    client_state_code VARCHAR(20) DEFAULT '',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(18, 2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(18, 2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(18, 2) NOT NULL DEFAULT 0,
    quotation_owner VARCHAR(150) DEFAULT '',
    status VARCHAR(40) NOT NULL DEFAULT 'Open',
    approval_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
    revisions JSONB NOT NULL DEFAULT '[]'::jsonb,
    uploaded_file_name VARCHAR(255) DEFAULT '',
    added_by VARCHAR(150) DEFAULT 'Admin',
    delivery_terms TEXT DEFAULT '',
    payment_terms TEXT DEFAULT '',
    warranty_terms TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    other_charges NUMERIC(18, 2) DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  ALTER TABLE quotations ADD COLUMN IF NOT EXISTS delivery_terms TEXT DEFAULT '';
  ALTER TABLE quotations ADD COLUMN IF NOT EXISTS payment_terms TEXT DEFAULT '';
  ALTER TABLE quotations ADD COLUMN IF NOT EXISTS warranty_terms TEXT DEFAULT '';
  ALTER TABLE quotations ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '';
  ALTER TABLE quotations ADD COLUMN IF NOT EXISTS other_charges NUMERIC(18, 2) DEFAULT 0;
`;

export const QUOTATION_SELECT_COLUMNS = `
  id, quotation_number, old_quotation_no, link_type, account_id, deal_id,
  TO_CHAR(quotation_date, 'YYYY-MM-DD') AS quotation_date,
  TO_CHAR(valid_until, 'YYYY-MM-DD') AS valid_until,
  project_name, product_group, hsn_sac_code, r0_amount,
  account_name, contact_person, product_name, current_revision,
  quotation_logo, organization_name, organization_address, organization_email,
  organization_phone, organization_gstin, organization_state_code, currency,
  client_address_line1, client_address_line2, client_address_line3,
  client_telephone, client_email, client_gstin, client_state_code,
  items, subtotal, tax_amount, total_amount,
  quotation_owner, status, approval_status, revisions,
  uploaded_file_name, added_by,
  delivery_terms, payment_terms, warranty_terms, notes, other_charges,
  created_at, updated_at
`;

export async function getNextQuotationNumber(clientOrPool: {
  query: (sql: string) => Promise<{ rows: Array<{ quotation_number?: string }> }>;
}): Promise<string> {
  const year = new Date().getFullYear();
  const res = await clientOrPool.query(
    `SELECT quotation_number FROM quotations
     WHERE quotation_number ~ '^SSIPL/[0-9]{4}/[0-9]+-R[0-9]+$'
     ORDER BY CAST(SPLIT_PART(SPLIT_PART(quotation_number, '/', 3), '-', 1) AS INTEGER) DESC LIMIT 1;`
  );
  if (res.rows.length === 0 || !res.rows[0].quotation_number) {
    return `SSIPL/${year}/1001-R0`;
  }
  const seqPart = String(res.rows[0].quotation_number).split("/")[2] || "";
  const lastNum = parseInt(seqPart.split("-")[0] || "", 10);
  if (!Number.isFinite(lastNum)) return `SSIPL/${year}/1001-R0`;
  return `SSIPL/${year}/${lastNum + 1}-R0`;
}

export function normalizeDateToIso(val: unknown): string | null {
  const str = String(val || "").trim();
  if (!str) return null;
  // Already YYYY-MM-DD (or ISO prefix)
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  // DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(str);
  if (dmyMatch) {
    const dd = dmyMatch[1].padStart(2, "0");
    const mm = dmyMatch[2].padStart(2, "0");
    const yyyy = dmyMatch[3];
    return `${yyyy}-${mm}-${dd}`;
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

export function parseRevisionFromString(revOrNo: unknown): string {
  const str = String(revOrNo || "").trim().toUpperCase();
  const match = /(?:^|[-/\s])R(\d+)$/.exec(str) || /^R(\d+)$/.exec(str);
  if (match) return `R${parseInt(match[1], 10)}`;
  return "R0";
}

export function getNextRevisionInfo(
  currentRevision: string | null | undefined,
  quotationNumber: string | null | undefined,
  revisions?: Array<{ revision?: string | null }> | null
): { nextRevision: string; nextQuotationNumber: string } {
  const extractRevNum = (val: unknown): number => {
    const str = String(val || "").trim().toUpperCase();
    const m = /(?:^|[-/\s])R(\d+)$/.exec(str) || /^R(\d+)$/.exec(str);
    return m ? parseInt(m[1], 10) : 0;
  };

  let maxNum = Math.max(
    extractRevNum(currentRevision),
    extractRevNum(quotationNumber)
  );
  if (Array.isArray(revisions)) {
    for (const r of revisions) {
      maxNum = Math.max(maxNum, extractRevNum(r?.revision));
    }
  }

  const nextRevision = `R${maxNum + 1}`;
  const qNo = String(quotationNumber || "").trim();
  const nextQuotationNumber = !qNo
    ? ""
    : /-R\d+$/i.test(qNo)
    ? qNo.replace(/-R\d+$/i, `-${nextRevision}`)
    : `${qNo}-${nextRevision}`;
  return { nextRevision, nextQuotationNumber };
}
