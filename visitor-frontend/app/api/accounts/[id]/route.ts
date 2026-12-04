import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { DEALS_TABLE_SQL } from "@/lib/deals-db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const ENSURE_SCHEMA_SQL = `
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

const ACCOUNT_DETAIL_COLUMNS = `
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

function toNullableDate(val: unknown): string | null {
  const str = String(val || "").trim();
  return str ? str : null;
}

function toNullableNumber(val: unknown): number | null {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

// GET /api/accounts/[id] - Fetch single account, contacts, and activity timeline
export async function GET(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    await pool.query(ENSURE_SCHEMA_SQL);
    const accountId = context.params.id;
    const [accRes, contactsRes, activitiesRes] = await Promise.all([
      pool.query(
        `SELECT ${ACCOUNT_DETAIL_COLUMNS} FROM accounts WHERE id = $1 LIMIT 1;`,
        [accountId]
      ),
      pool.query(
        `SELECT id, account_id, contact_name, designation, mobile_number, email, department, contact_type
         FROM account_contacts WHERE account_id = $1 ORDER BY created_at ASC;`,
        [accountId]
      ),
      pool.query(
        `SELECT id, account_id, action_type, note, created_by, created_at
         FROM account_activities WHERE account_id = $1 ORDER BY created_at DESC;`,
        [accountId]
      ),
    ]);

    if (accRes.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Account not found." },
        { status: 404 }
      );
    }

    let activities = activitiesRes.rows;
    if (activities.length === 0) {
      const accRow = accRes.rows[0];
      const seedRes = await pool.query(
        `INSERT INTO account_activities (id, account_id, action_type, note, created_by, created_at)
         VALUES ($1, $2, 'System Update', $3, $4, COALESCE($5, NOW()))
         RETURNING id, account_id, action_type, note, created_by, created_at;`,
        [
          crypto.randomUUID(),
          accountId,
          `Account ${accRow.account_no} created and assigned to ${
            accRow.account_owner || accRow.added_by || "Admin"
          }.`,
          accRow.added_by || "Admin",
          accRow.created_at || null,
        ]
      );
      activities = seedRes.rows;
    }

    return NextResponse.json({
      success: true,
      account: {
        ...accRes.rows[0],
        contacts: contactsRes.rows,
        activities,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch account.";
    console.error("Error fetching single account:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// PATCH /api/accounts/[id] - Update account & contacts and log system update
export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const client = await pool.connect();
  try {
    await client.query(ENSURE_SCHEMA_SQL);
    const accountId = context.params.id;
    const rawBody = await req.json();

    const existingRes = await client.query(
      `SELECT ${ACCOUNT_DETAIL_COLUMNS} FROM accounts WHERE id = $1 LIMIT 1;`,
      [accountId]
    );
    if (existingRes.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Account not found." },
        { status: 404 }
      );
    }

    const existing = existingRes.rows[0];
    const body = rawBody.partial ? { ...existing, ...rawBody } : rawBody;

    if (!rawBody.partial) {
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
          return NextResponse.json(
            { success: false, error: `${label} is required.` },
            { status: 400 }
          );
        }
      }
    }

    await client.query("BEGIN");

    const updateSql = `
      UPDATE accounts SET
        status = $49,
        added_by = $50,
        is_existing_customer = $2,
        existing_account_id = $3,
        account_name = $4,
        account_date = $5,
        vertical_name = $6,
        account_source = $7,
        account_source_id = $8,
        account_owner = $9,
        state = $10,
        industry_type = $11,
        industry_type_id = $12,
        inquiry_ref_no = $13,
        inquiry_ref_date = $14,
        remark = $15,
        address = $16,
        customer_name = $17,
        customer_type = $18,
        consultant_ar_name = $19,
        customer_ref_no = $20,
        customer_ref_date = $21,
        gstin = $22,
        job_number = $23,
        expected_closure_date = $24,
        quotation_status = $25,
        order_status = $26,
        project_name = $27,
        deal_date = $28,
        deal_owner = $29,
        pmc_name = $30,
        project_description = $31,
        project_address = $32,
        project_city = $33,
        po_value = $34,
        deal_value = $35,
        currency = $36,
        probability = $37,
        product_category = $38,
        deal_type = $39,
        account_category = $40,
        quotation_number = $41,
        quotation_owner_name = $42,
        reason_for_lost = $43,
        pincode = $44,
        architect_name = $45,
        secondary_phone = $46,
        alternate_phone = $47,
        alternate_email = $48,
        updated_at = NOW()
      WHERE id = $1
      RETURNING ${ACCOUNT_DETAIL_COLUMNS};
    `;

    const values = [
      accountId,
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
      String(body.pincode || "").trim(),
      String(body.architect_name || "").trim(),
      String(body.secondary_phone || "").trim(),
      String(body.alternate_phone || "").trim(),
      String(body.alternate_email || "").trim(),
      String(body.status || existing.status || "Submitted").trim(),
      String(body.added_by || existing.added_by || "Admin").trim(),
    ];

    const updatedRes = await client.query(updateSql, values);
    if (updatedRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { success: false, error: "Account not found." },
        { status: 404 }
      );
    }

    if (Array.isArray(body.contacts)) {
      await client.query(`DELETE FROM account_contacts WHERE account_id = $1;`, [
        accountId,
      ]);
      for (const c of body.contacts) {
        if (!String(c?.contact_name || "").trim()) continue;
        await client.query(
          `INSERT INTO account_contacts (id, account_id, contact_name, designation, mobile_number, email, department, contact_type)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8);`,
          [
            crypto.randomUUID(),
            accountId,
            String(c.contact_name || "").trim(),
            String(c.designation || "").trim(),
            String(c.mobile_number || "").trim(),
            String(c.email || "").trim(),
            String(c.department || "").trim(),
            String(c.contact_type || "").trim(),
          ]
        );
      }
    }

    if (rawBody.primary_contact && typeof rawBody.primary_contact === "object") {
      const pc = rawBody.primary_contact as Record<string, unknown>;
      const existingContacts = await client.query(
        `SELECT id, contact_name, designation, mobile_number, email, department, contact_type
         FROM account_contacts WHERE account_id = $1 ORDER BY created_at ASC LIMIT 1;`,
        [accountId]
      );
      if (existingContacts.rows.length > 0) {
        const cur = existingContacts.rows[0];
        await client.query(
          `UPDATE account_contacts
           SET contact_name = $2, designation = $3, mobile_number = $4, email = $5
           WHERE id = $1;`,
          [
            cur.id,
            String(pc.contact_name ?? cur.contact_name ?? "").trim() || cur.contact_name || "Contact",
            String(pc.designation ?? cur.designation ?? "").trim(),
            String(pc.mobile_number ?? cur.mobile_number ?? "").trim(),
            String(pc.email ?? cur.email ?? "").trim(),
          ]
        );
      } else {
        await client.query(
          `INSERT INTO account_contacts (id, account_id, contact_name, designation, mobile_number, email, department, contact_type)
           VALUES ($1, $2, $3, $4, $5, $6, '', '');`,
          [
            crypto.randomUUID(),
            accountId,
            String(pc.contact_name || "Primary Contact").trim(),
            String(pc.designation || "").trim(),
            String(pc.mobile_number || "").trim(),
            String(pc.email || "").trim(),
          ]
        );
      }
    }

    const updatedBy = String(body.updated_by || body.added_by || "Admin").trim() || "Admin";
    const activityNote = rawBody.field_label
      ? `Updated ${String(rawBody.field_label).trim()}.`
      : "Account details updated.";
    await client.query(
      `INSERT INTO account_activities (id, account_id, action_type, note, created_by)
       VALUES ($1, $2, 'System Update', $3, $4);`,
      [crypto.randomUUID(), accountId, activityNote, updatedBy]
    );

    await client.query(DEALS_TABLE_SQL);
    const updatedAcc = updatedRes.rows[0];
    await client.query(
      `UPDATE deals SET
        account_name = $2,
        project_name = $3,
        deal_date = $4,
        deal_owner = $5,
        account_owner = $6,
        deal_type = $7,
        deal_status = $8,
        deal_value = $9,
        po_value = $10,
        currency = $11,
        job_number = $12,
        quotation_number = $13,
        quotation_owner_name = $14,
        reason_for_lost = $15,
        updated_at = NOW()
      WHERE account_id = $1;`,
      [
        accountId,
        updatedAcc.account_name || "",
        updatedAcc.project_name || "",
        updatedAcc.deal_date || updatedAcc.account_date || null,
        updatedAcc.deal_owner || "",
        updatedAcc.account_owner || "",
        updatedAcc.deal_type || "",
        updatedAcc.status || "New",
        updatedAcc.deal_value,
        updatedAcc.po_value,
        updatedAcc.currency || "INR",
        updatedAcc.job_number || "",
        updatedAcc.quotation_number || "",
        updatedAcc.quotation_owner_name || updatedAcc.deal_owner || "",
        updatedAcc.reason_for_lost || "",
      ]
    );

    const [contactsAfter, activitiesAfter] = await Promise.all([
      client.query(
        `SELECT id, account_id, contact_name, designation, mobile_number, email, department, contact_type
         FROM account_contacts WHERE account_id = $1 ORDER BY created_at ASC;`,
        [accountId]
      ),
      client.query(
        `SELECT id, account_id, action_type, note, created_by, created_at
         FROM account_activities WHERE account_id = $1 ORDER BY created_at DESC;`,
        [accountId]
      ),
    ]);

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      account: {
        ...updatedRes.rows[0],
        contacts: contactsAfter.rows,
        activities: activitiesAfter.rows,
      },
    });
  } catch (error: unknown) {
    await client.query("ROLLBACK");
    const message = error instanceof Error ? error.message : "Failed to update account.";
    console.error("Error updating account:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  } finally {
    client.release();
  }
}

// POST /api/accounts/[id] - Log a quick action activity & optional status update
export async function POST(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const client = await pool.connect();
  try {
    await client.query(ENSURE_SCHEMA_SQL);
    const accountId = context.params.id;
    const body = await req.json();
    const actionType = String(body.action_type || "Add Remark").trim();
    const note = String(body.note || "").trim();
    const createdBy = String(body.created_by || "Admin").trim() || "Admin";
    const newStatus = body.status ? String(body.status).trim() : "";

    if (!note && !newStatus) {
      return NextResponse.json(
        { success: false, error: "Please enter a note or status update." },
        { status: 400 }
      );
    }

    await client.query("BEGIN");

    if (newStatus) {
      await client.query(
        `UPDATE accounts SET status = $2, updated_at = NOW() WHERE id = $1;`,
        [accountId, newStatus]
      );
      await client.query(DEALS_TABLE_SQL);
      await client.query(
        `UPDATE deals SET deal_status = $2, updated_at = NOW() WHERE account_id = $1;`,
        [accountId, newStatus]
      );
    }

    const activityId = crypto.randomUUID();
    const actRes = await client.query(
      `INSERT INTO account_activities (id, account_id, action_type, note, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, account_id, action_type, note, created_by, created_at;`,
      [
        activityId,
        accountId,
        actionType,
        note || `Status updated to ${newStatus}`,
        createdBy,
      ]
    );

    await client.query("COMMIT");

    return NextResponse.json(
      { success: true, activity: actRes.rows[0] },
      { status: 201 }
    );
  } catch (error: unknown) {
    await client.query("ROLLBACK");
    const message = error instanceof Error ? error.message : "Failed to log activity.";
    console.error("Error logging account activity:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  } finally {
    client.release();
  }
}
