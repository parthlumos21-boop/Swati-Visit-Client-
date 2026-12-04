import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { DEALS_TABLE_SQL, getNextDealNo } from "@/lib/deals-db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const DEAL_SELECT_COLUMNS = `
  id, deal_no, account_id, account_no, account_name, project_name,
  TO_CHAR(deal_date, 'YYYY-MM-DD') AS deal_date,
  deal_owner, account_owner, deal_type, deal_status,
  deal_value, po_value, currency, job_number,
  quotation_number, quotation_owner_name, reason_for_lost, added_by,
  created_at, updated_at
`;

function toNullableDate(val: unknown): string | null {
  const str = String(val || "").trim();
  return str ? str : null;
}

function toNullableNumber(val: unknown): number | null {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

async function backfillDealsFromAccounts() {
  const missingRes = await pool.query(`
    SELECT a.id, a.account_no, a.account_name, a.project_name,
           COALESCE(a.deal_date, a.account_date) AS deal_date,
           a.deal_owner, a.account_owner, a.deal_type, a.status,
           a.deal_value, a.po_value, a.currency, a.job_number,
           a.quotation_number, a.quotation_owner_name, a.reason_for_lost, a.added_by
    FROM accounts a
    WHERE NOT EXISTS (
      SELECT 1 FROM deals d WHERE d.account_id = a.id
    )
    ORDER BY a.created_at ASC;
  `);

  for (const acc of missingRes.rows) {
    const dealNo = await getNextDealNo(pool);
    await pool.query(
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
      ) ON CONFLICT (deal_no) DO NOTHING;`,
      [
        crypto.randomUUID(),
        dealNo,
        acc.id,
        acc.account_no || "",
        acc.account_name || "",
        acc.project_name || "",
        acc.deal_date || null,
        acc.deal_owner || "",
        acc.account_owner || "",
        acc.deal_type || "",
        acc.status || "New",
        acc.deal_value,
        acc.po_value,
        acc.currency || "INR",
        acc.job_number || "",
        acc.quotation_number || "",
        acc.quotation_owner_name || acc.deal_owner || "",
        acc.reason_for_lost || "",
        acc.added_by || "Admin",
      ]
    );
  }
}

// GET /api/deals - Fetch all deals from PostgreSQL (auto-backfilling any existing accounts)
export async function GET() {
  try {
    await pool.query(DEALS_TABLE_SQL);
    await backfillDealsFromAccounts();

    const result = await pool.query(
      `SELECT ${DEAL_SELECT_COLUMNS} FROM deals ORDER BY created_at DESC;`
    );

    return NextResponse.json({
      success: true,
      deals: result.rows,
      total: result.rows.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch deals.";
    console.error("Error fetching deals from PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// POST /api/deals - Create a new deal directly in PostgreSQL (linked to existing account when account_id is provided)
export async function POST(req: NextRequest) {
  const client = await pool.connect();
  try {
    await client.query(DEALS_TABLE_SQL);
    const body = await req.json();
    const id = crypto.randomUUID();

    const accountId = body.account_id ? String(body.account_id).trim() : null;
    let resolvedAccountNo = String(body.account_no || "").trim();
    let resolvedAccountName = String(body.account_name || "").trim();
    let resolvedAccountOwner = String(body.account_owner || "").trim();

    if (accountId) {
      const accRes = await client.query(
        `SELECT id, account_no, account_name, account_owner FROM accounts WHERE id = $1 LIMIT 1;`,
        [accountId]
      );
      if (accRes.rows.length === 0) {
        return NextResponse.json(
          { success: false, error: "Selected existing account was not found." },
          { status: 404 }
        );
      }
      const existingAcc = accRes.rows[0];
      if (!resolvedAccountNo) resolvedAccountNo = existingAcc.account_no || "";
      if (!resolvedAccountName) resolvedAccountName = existingAcc.account_name || "";
      if (!resolvedAccountOwner) resolvedAccountOwner = existingAcc.account_owner || "";
    }

    await client.query("BEGIN");
    const deal_no = await getNextDealNo(client);

    const insertSql = `
      INSERT INTO deals (
        id, deal_no, account_id, account_no, account_name, project_name,
        deal_date, deal_owner, account_owner, deal_type, deal_status,
        deal_value, po_value, currency, job_number,
        quotation_number, quotation_owner_name, reason_for_lost, added_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11,
        $12, $13, $14, $15,
        $16, $17, $18, $19
      )
      RETURNING ${DEAL_SELECT_COLUMNS};
    `;

    const projectName = String(body.project_name || "").trim();
    const addedBy = String(body.added_by || "Admin").trim() || "Admin";

    const values = [
      id,
      deal_no,
      accountId,
      resolvedAccountNo,
      resolvedAccountName,
      projectName,
      toNullableDate(body.deal_date),
      String(body.deal_owner || "").trim(),
      resolvedAccountOwner,
      String(body.deal_type || "").trim(),
      String(body.deal_status || "New").trim() || "New",
      toNullableNumber(body.deal_value),
      toNullableNumber(body.po_value),
      String(body.currency || "INR").trim() || "INR",
      String(body.job_number || "").trim(),
      String(body.quotation_number || "").trim(),
      String(body.quotation_owner_name || body.deal_owner || "").trim(),
      String(body.reason_for_lost || "").trim(),
      addedBy,
    ];

    const res = await client.query(insertSql, values);

    if (accountId) {
      await client.query(`
        CREATE TABLE IF NOT EXISTS account_activities (
          id VARCHAR(36) PRIMARY KEY,
          account_id VARCHAR(36) NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
          action_type VARCHAR(60) NOT NULL DEFAULT 'Update',
          note TEXT NOT NULL DEFAULT '',
          created_by VARCHAR(150) NOT NULL DEFAULT 'Admin',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await client.query(
        `INSERT INTO account_activities (id, account_id, action_type, note, created_by)
         VALUES ($1, $2, 'System Update', $3, $4);`,
        [
          crypto.randomUUID(),
          accountId,
          `New deal ${deal_no}${projectName ? ` (${projectName})` : ""} added to this account.`,
          addedBy,
        ]
      );
    }

    await client.query("COMMIT");
    return NextResponse.json({ success: true, deal: res.rows[0] }, { status: 201 });
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const message = error instanceof Error ? error.message : "Failed to create deal.";
    console.error("Error creating deal in PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  } finally {
    client.release();
  }
}
