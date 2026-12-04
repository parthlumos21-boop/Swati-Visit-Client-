import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { DEALS_TABLE_SQL, getNextDealNo } from "@/lib/deals-db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const ACCOUNTS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS accounts (
    id VARCHAR(36) PRIMARY KEY,
    account_no VARCHAR(30) UNIQUE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Draft',
    added_by VARCHAR(150) DEFAULT 'Admin',
    is_existing_customer BOOLEAN NOT NULL DEFAULT FALSE,
    existing_account_id VARCHAR(36) DEFAULT '',
    account_name VARCHAR(200) DEFAULT '',
    account_date DATE,
    vertical_name VARCHAR(150) DEFAULT '',
    account_source VARCHAR(150) DEFAULT '',
    account_source_id INTEGER,
    account_owner VARCHAR(150) DEFAULT '',
    state VARCHAR(120) DEFAULT '',
    industry_type VARCHAR(150) DEFAULT '',
    industry_type_id INTEGER,
    inquiry_ref_no VARCHAR(150) DEFAULT '',
    inquiry_ref_date DATE,
    remark TEXT DEFAULT '',
    address TEXT DEFAULT '',
    customer_name VARCHAR(200) DEFAULT '',
    customer_type VARCHAR(150) DEFAULT '',
    consultant_ar_name VARCHAR(200) DEFAULT '',
    customer_ref_no VARCHAR(150) DEFAULT '',
    customer_ref_date DATE,
    gstin VARCHAR(30) DEFAULT '',
    job_number VARCHAR(100) DEFAULT '',
    expected_closure_date DATE,
    quotation_status VARCHAR(150) DEFAULT '',
    order_status VARCHAR(150) DEFAULT '',
    project_name VARCHAR(200) DEFAULT '',
    deal_date DATE,
    deal_owner VARCHAR(150) DEFAULT '',
    pmc_name VARCHAR(200) DEFAULT '',
    project_description TEXT DEFAULT '',
    project_address TEXT DEFAULT '',
    project_city VARCHAR(120) DEFAULT '',
    po_value NUMERIC(18, 2),
    deal_value NUMERIC(18, 2),
    currency VARCHAR(15) DEFAULT 'INR',
    probability INTEGER DEFAULT 50,
    product_category VARCHAR(150) DEFAULT '',
    deal_type VARCHAR(150) DEFAULT '',
    account_category VARCHAR(150) DEFAULT '',
    quotation_number VARCHAR(150) DEFAULT '',
    quotation_owner_name VARCHAR(150) DEFAULT '',
    reason_for_lost TEXT DEFAULT '',
    pincode VARCHAR(20) DEFAULT '',
    architect_name VARCHAR(200) DEFAULT '',
    secondary_phone VARCHAR(30) DEFAULT '',
    alternate_phone VARCHAR(30) DEFAULT '',
    alternate_email VARCHAR(255) DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS account_contacts (
    id VARCHAR(36) PRIMARY KEY,
    account_id VARCHAR(36) NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    contact_name VARCHAR(150) NOT NULL,
    designation VARCHAR(150) DEFAULT '',
    mobile_number VARCHAR(30) DEFAULT '',
    email VARCHAR(255) DEFAULT '',
    department VARCHAR(150) DEFAULT '',
    contact_type VARCHAR(100) DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS account_source_id INTEGER;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS industry_type_id INTEGER;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS is_existing_customer BOOLEAN NOT NULL DEFAULT FALSE;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS existing_account_id VARCHAR(36) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS account_category VARCHAR(150) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS quotation_number VARCHAR(150) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS quotation_owner_name VARCHAR(150) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS reason_for_lost TEXT DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS pincode VARCHAR(20) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS architect_name VARCHAR(200) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS secondary_phone VARCHAR(30) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS alternate_phone VARCHAR(30) DEFAULT '';
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS alternate_email VARCHAR(255) DEFAULT '';

  CREATE TABLE IF NOT EXISTS account_activities (
    id VARCHAR(36) PRIMARY KEY,
    account_id VARCHAR(36) NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    action_type VARCHAR(60) NOT NULL DEFAULT 'Update',
    note TEXT NOT NULL DEFAULT '',
    created_by VARCHAR(150) NOT NULL DEFAULT 'Admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const ACCOUNT_SELECT_COLUMNS = `
  id, account_no, status, added_by, is_existing_customer, existing_account_id,
  account_name, TO_CHAR(account_date, 'YYYY-MM-DD') AS account_date,
  vertical_name, account_source, account_source_id, account_owner, state, industry_type, industry_type_id,
  inquiry_ref_no, TO_CHAR(inquiry_ref_date, 'YYYY-MM-DD') AS inquiry_ref_date,
  remark, address,
  customer_name, customer_type, consultant_ar_name,
  customer_ref_no, TO_CHAR(customer_ref_date, 'YYYY-MM-DD') AS customer_ref_date,
  gstin, job_number, TO_CHAR(expected_closure_date, 'YYYY-MM-DD') AS expected_closure_date,
  quotation_status, order_status,
  project_name, TO_CHAR(deal_date, 'YYYY-MM-DD') AS deal_date,
  deal_owner, pmc_name, project_description, project_address, project_city,
  po_value, deal_value, currency, probability, product_category, deal_type,
  account_category, quotation_number, quotation_owner_name, reason_for_lost,
  pincode, architect_name, secondary_phone, alternate_phone, alternate_email,
  created_at, updated_at
`;

async function getNextAccountNo(): Promise<string> {
  const res = await pool.query(
    `SELECT account_no FROM accounts WHERE account_no ~ '^ACC-[0-9]+$' ORDER BY CAST(SUBSTRING(account_no FROM 5) AS INTEGER) DESC LIMIT 1;`
  );
  if (res.rows.length === 0) return "ACC-1001";
  const lastNum = parseInt(String(res.rows[0].account_no).replace("ACC-", ""), 10);
  const nextNum = Number.isFinite(lastNum) ? lastNum + 1 : 1001;
  return `ACC-${nextNum}`;
}

function toNullableDate(val: unknown): string | null {
  const str = String(val || "").trim();
  return str ? str : null;
}

function toNullableNumber(val: unknown): number | null {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function validateSubmittedPayload(body: Record<string, unknown>): string | null {
  const requiredFields: Array<[string, string]> = [
    ["account_name", "Account Name"],
    ["account_date", "Account Date"],
    ["vertical_name", "Vertical Name"],
    ["account_source", "Account Source"],
    ["account_owner", "Account Owner"],
    ["state", "State"],
    ["customer_type", "Customer Type"],
    ["industry_type", "Industry Type"],
    ["deal_owner", "Deal Owner"],
  ];

  for (const [key, label] of requiredFields) {
    if (!String(body[key] || "").trim()) {
      return `${label} is required before submitting.`;
    }
  }
  return null;
}

// GET /api/accounts - Fetch all accounts with contacts and next auto-generated ACC-XXXX
export async function GET(req: NextRequest) {
  try {
    await pool.query(ACCOUNTS_TABLE_SQL);
    await pool.query(`UPDATE accounts SET status = 'New' WHERE status = 'Submitted';`);
    await pool.query(DEALS_TABLE_SQL);
    await pool.query(`UPDATE deals SET deal_status = 'New' WHERE deal_status = 'Submitted';`);
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    const whereClause = q
      ? `WHERE (
          account_no ILIKE $1 OR
          account_name ILIKE $1 OR
          project_name ILIKE $1 OR
          account_owner ILIKE $1 OR
          customer_name ILIKE $1 OR
          consultant_ar_name ILIKE $1 OR
          quotation_number ILIKE $1 OR
          deal_type ILIKE $1 OR
          status ILIKE $1
        )`
      : "";
    const queryParams = q ? [`%${q}%`] : [];

    const [accountsRes, contactsRes, nextAccountNo] = await Promise.all([
      pool.query(
        `SELECT ${ACCOUNT_SELECT_COLUMNS} FROM accounts ${whereClause} ORDER BY created_at DESC;`,
        queryParams
      ),
      pool.query(`SELECT id, account_id, contact_name, designation, mobile_number, email, department, contact_type FROM account_contacts ORDER BY created_at ASC;`),
      getNextAccountNo(),
    ]);

    const contactsByAccount = new Map<string, unknown[]>();
    for (const row of contactsRes.rows) {
      const list = contactsByAccount.get(row.account_id) || [];
      list.push(row);
      contactsByAccount.set(row.account_id, list);
    }

    const accounts = accountsRes.rows.map((acc) => ({
      ...acc,
      contacts: contactsByAccount.get(acc.id) || [],
    }));

    return NextResponse.json({ success: true, accounts, total: accounts.length, nextAccountNo });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch accounts.";
    console.error("Error fetching accounts from PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// POST /api/accounts - Create a new account (Draft or New) with contacts
export async function POST(req: NextRequest) {
  const client = await pool.connect();
  try {
    await client.query(ACCOUNTS_TABLE_SQL);
    const body = await req.json();
    const isDraft = body.submit_mode === "Draft" || body.status === "Draft";
    const rawStatus = String(body.status || "New").trim();
    const status = isDraft ? "Draft" : rawStatus === "Submitted" || !rawStatus ? "New" : rawStatus;

    if (!isDraft) {
      const err = validateSubmittedPayload(body);
      if (err) {
        return NextResponse.json({ success: false, error: err }, { status: 400 });
      }
    } else if (!String(body.account_name || "").trim() && !String(body.customer_name || "").trim()) {
      return NextResponse.json(
        { success: false, error: "Please enter at least an Account Name or Customer Name to save a draft." },
        { status: 400 }
      );
    }

    await client.query("BEGIN");
    const id = crypto.randomUUID();
    const account_no = await getNextAccountNo();

    const insertSql = `
      INSERT INTO accounts (
        id, account_no, status, added_by, is_existing_customer, existing_account_id,
        account_name, account_date, vertical_name, account_source, account_source_id, account_owner,
        state, industry_type, industry_type_id, inquiry_ref_no, inquiry_ref_date, remark, address,
        customer_name, customer_type, consultant_ar_name,
        customer_ref_no, customer_ref_date, gstin, job_number, expected_closure_date,
        quotation_status, order_status,
        project_name, deal_date, deal_owner, pmc_name, project_description, project_address, project_city,
        po_value, deal_value, currency, probability, product_category, deal_type,
        account_category, quotation_number, quotation_owner_name, reason_for_lost
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11, $12,
        $13, $14, $15, $16, $17, $18, $19,
        $20, $21, $22,
        $23, $24, $25, $26, $27,
        $28, $29,
        $30, $31, $32, $33, $34, $35, $36,
        $37, $38, $39, $40, $41, $42,
        $43, $44, $45, $46
      )
      RETURNING ${ACCOUNT_SELECT_COLUMNS};
    `;

    const values = [
      id,
      account_no,
      status,
      String(body.added_by || "Admin").trim() || "Admin",
      Boolean(body.is_existing_customer),
      String(body.existing_account_id || "").trim(),
      String(body.account_name || "").trim(),
      toNullableDate(body.account_date),
      String(body.vertical_name || "").trim(),
      String(body.account_source || "").trim(),
      toNullableNumber(body.account_source_id),
      String(body.account_owner || "").trim(),
      String(body.state || "").trim(),
      String(body.industry_type || "").trim(),
      toNullableNumber(body.industry_type_id),
      String(body.inquiry_ref_no || "").trim(),
      toNullableDate(body.inquiry_ref_date),
      String(body.remark || "").trim(),
      String(body.address || "").trim(),
      String(body.customer_name || "").trim(),
      String(body.customer_type || "").trim(),
      String(body.consultant_ar_name || "").trim(),
      String(body.customer_ref_no || "").trim(),
      toNullableDate(body.customer_ref_date),
      String(body.gstin || "").trim().toUpperCase(),
      String(body.job_number || "").trim(),
      toNullableDate(body.expected_closure_date),
      String(body.quotation_status || "").trim(),
      String(body.order_status || "").trim(),
      String(body.project_name || "").trim(),
      toNullableDate(body.deal_date),
      String(body.deal_owner || "").trim(),
      String(body.pmc_name || "").trim(),
      String(body.project_description || "").trim(),
      String(body.project_address || "").trim(),
      String(body.project_city || "").trim(),
      toNullableNumber(body.po_value),
      toNullableNumber(body.deal_value),
      String(body.currency || "INR").trim() || "INR",
      Math.min(100, Math.max(0, Number(body.probability ?? 50) || 0)),
      String(body.product_category || "").trim(),
      String(body.deal_type || "").trim(),
      String(body.account_category || body.vertical_name || "").trim(),
      String(body.quotation_number || "").trim(),
      String(body.quotation_owner_name || body.deal_owner || "").trim(),
      String(body.reason_for_lost || "").trim(),
    ];

    const accountRes = await client.query(insertSql, values);
    const contactsInput = Array.isArray(body.contacts) ? body.contacts : [];
    const savedContacts: unknown[] = [];

    for (const c of contactsInput) {
      if (!String(c?.contact_name || "").trim()) continue;
      const contactId = crypto.randomUUID();
      const cRes = await client.query(
        `INSERT INTO account_contacts (id, account_id, contact_name, designation, mobile_number, email, department, contact_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, account_id, contact_name, designation, mobile_number, email, department, contact_type;`,
        [
          contactId,
          id,
          String(c.contact_name).trim(),
          String(c.designation || "").trim(),
          String(c.mobile_number || "").trim(),
          String(c.email || "").trim(),
          String(c.department || "").trim(),
          String(c.contact_type || "").trim(),
        ]
      );
      savedContacts.push(cRes.rows[0]);
    }

    await client.query(DEALS_TABLE_SQL);
    const dealNo = await getNextDealNo(client);
    const createdAcc = accountRes.rows[0];
    await client.query(
      `INSERT INTO deals (
        id, deal_no, account_id, account_no, account_name, project_name,
        deal_date, deal_owner, account_owner, deal_type, deal_status,
        deal_value, po_value, currency, job_number,
        quotation_number, quotation_owner_name, reason_for_lost, added_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11,
        $12, $13, $14, $15,
        $16, $17, $18, $19
      );`,
      [
        crypto.randomUUID(),
        dealNo,
        id,
        account_no,
        createdAcc.account_name || "",
        createdAcc.project_name || "",
        createdAcc.deal_date || createdAcc.account_date || null,
        createdAcc.deal_owner || "",
        createdAcc.account_owner || "",
        createdAcc.deal_type || "",
        createdAcc.status || "New",
        createdAcc.deal_value,
        createdAcc.po_value,
        createdAcc.currency || "INR",
        createdAcc.job_number || "",
        createdAcc.quotation_number || "",
        createdAcc.quotation_owner_name || createdAcc.deal_owner || "",
        createdAcc.reason_for_lost || "",
        createdAcc.added_by || "Admin",
      ]
    );

    await client.query(
      `INSERT INTO account_activities (id, account_id, action_type, note, created_by)
       VALUES ($1, $2, 'System Update', $3, $4);`,
      [
        crypto.randomUUID(),
        id,
        `Account ${account_no} created and assigned to ${
          createdAcc.account_owner || createdAcc.added_by || "Admin"
        }.`,
        createdAcc.added_by || "Admin",
      ]
    );

    await client.query("COMMIT");
    const nextAccountNo = await getNextAccountNo();

    return NextResponse.json(
      {
        success: true,
        account: { ...accountRes.rows[0], contacts: savedContacts },
        nextAccountNo,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const message = error instanceof Error ? error.message : "Failed to save account.";
    console.error("Error creating account in PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  } finally {
    client.release();
  }
}

// DELETE /api/accounts?id=... - Delete an account record
export async function DELETE(req: NextRequest) {
  try {
    await pool.query(ACCOUNTS_TABLE_SQL);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Account ID is required." }, { status: 400 });
    }
    const result = await pool.query(`DELETE FROM accounts WHERE id = $1 RETURNING id;`, [id]);
    if (result.rowCount === 0) {
      return NextResponse.json({ success: false, error: "Account not found." }, { status: 404 });
    }
    const nextAccountNo = await getNextAccountNo();
    return NextResponse.json({ success: true, deletedId: id, nextAccountNo });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete account.";
    console.error("Error deleting account in PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
