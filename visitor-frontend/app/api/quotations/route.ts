import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import {
  QUOTATIONS_TABLE_SQL,
  QUOTATION_SELECT_COLUMNS,
  getNextQuotationNumber,
  normalizeDateToIso,
  parseRevisionFromString,
} from "@/lib/quotations-db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

function toNullableNumber(val: unknown): number | null {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

// GET /api/quotations - Fetch live quotations from PostgreSQL
export async function GET(req: NextRequest) {
  try {
    await pool.query(QUOTATIONS_TABLE_SQL);
    const linkType = (req.nextUrl.searchParams.get("link_type") || "").trim().toUpperCase();
    const q = (req.nextUrl.searchParams.get("q") || "").trim();

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (linkType === "ACCOUNT" || linkType === "DEAL") {
      params.push(linkType);
      conditions.push(`link_type = $${params.length}`);
    }

    if (q) {
      params.push(`%${q}%`);
      conditions.push(`(
        quotation_number ILIKE $${params.length} OR
        old_quotation_no ILIKE $${params.length} OR
        account_name ILIKE $${params.length} OR
        project_name ILIKE $${params.length} OR
        quotation_owner ILIKE $${params.length} OR
        status ILIKE $${params.length}
      )`);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const [res, nextQuotationNo] = await Promise.all([
      pool.query(
        `SELECT ${QUOTATION_SELECT_COLUMNS} FROM quotations ${whereSql} ORDER BY created_at DESC;`,
        params
      ),
      getNextQuotationNumber(pool),
    ]);

    return NextResponse.json({
      success: true,
      quotations: res.rows,
      total: res.rows.length,
      nextQuotationNo,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch quotations.";
    console.error("Error fetching quotations:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// POST /api/quotations - Create or upload a quotation in PostgreSQL
export async function POST(req: NextRequest) {
  const client = await pool.connect();
  try {
    await client.query(QUOTATIONS_TABLE_SQL);
    const body = await req.json();
    const id = crypto.randomUUID();

    await client.query("BEGIN");

    const requestedNo = String(body.quotation_number || "").trim();
    const quotationNumber = requestedNo || (await getNextQuotationNumber(client));
    const linkType = String(body.link_type || "ACCOUNT").toUpperCase() === "DEAL" ? "DEAL" : "ACCOUNT";
    const accountId = body.account_id ? String(body.account_id).trim() : null;
    const dealId = body.deal_id ? String(body.deal_id).trim() : null;
    const items = Array.isArray(body.items) ? body.items : [];
    const addedBy = String(body.added_by || body.quotation_owner || "Admin").trim() || "Admin";
    const quotationOwner = String(body.quotation_owner || addedBy).trim() || addedBy;
    const currentRevision = body.current_revision
      ? parseRevisionFromString(body.current_revision)
      : parseRevisionFromString(quotationNumber || body.old_quotation_no);
    const normalizedQuoteDate =
      normalizeDateToIso(body.quotation_date) || new Date().toISOString().slice(0, 10);
    const normalizedValidUntil = normalizeDateToIso(body.valid_until);

    const subtotalNum = Number(body.subtotal ?? 0) || 0;
    const taxNum = Number(body.tax_amount ?? 0) || 0;
    const r0Num = toNullableNumber(body.r0_amount);
    const totalNum =
      Number(body.total_amount ?? 0) ||
      (subtotalNum + taxNum > 0 ? subtotalNum + taxNum : r0Num || 0);
    const effectiveR0Amount = r0Num ?? (currentRevision === "R0" ? totalNum : null);

    const baseNote = body.uploaded_file_name
      ? `Uploaded quotation (${body.uploaded_file_name})`
      : body.old_quotation_no
      ? `Imported old quotation (${body.old_quotation_no})`
      : "Initial quotation generated";

    const initialRevision =
      currentRevision === "R0"
        ? [
            {
              revision: "R0",
              date: normalizedQuoteDate,
              by: quotationOwner,
              amount: effectiveR0Amount ?? totalNum,
              note: baseNote,
            },
          ]
        : [
            {
              revision: currentRevision,
              date: normalizedQuoteDate,
              by: quotationOwner,
              amount: totalNum,
              note: baseNote,
            },
            {
              revision: "R0",
              date: normalizedQuoteDate,
              by: quotationOwner,
              amount: effectiveR0Amount ?? totalNum,
              note: "Initial R0 baseline",
            },
          ];

    const insertSql = `
      INSERT INTO quotations (
        id, quotation_number, old_quotation_no, link_type, account_id, deal_id,
        quotation_date, valid_until, project_name, product_group, hsn_sac_code, r0_amount,
        account_name, contact_person, product_name, current_revision,
        quotation_logo, organization_name, organization_address, organization_email,
        organization_phone, organization_gstin, organization_state_code, currency,
        client_address_line1, client_address_line2, client_address_line3,
        client_telephone, client_email, client_gstin, client_state_code,
        items, subtotal, tax_amount, total_amount,
        quotation_owner, status, approval_status, revisions,
        uploaded_file_name, added_by
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11, $12,
        $13, $14, $15, $16,
        $17, $18, $19, $20,
        $21, $22, $23, $24,
        $25, $26, $27,
        $28, $29, $30, $31,
        $32::jsonb, $33, $34, $35,
        $36, $37, $38, $39::jsonb,
        $40, $41
      )
      RETURNING ${QUOTATION_SELECT_COLUMNS};
    `;

    const values = [
      id,
      quotationNumber,
      String(body.old_quotation_no || "").trim(),
      linkType,
      accountId,
      dealId,
      normalizedQuoteDate,
      normalizedValidUntil,
      String(body.project_name || "").trim(),
      String(body.product_group || "").trim(),
      String(body.hsn_sac_code || "").trim(),
      effectiveR0Amount,
      String(body.account_name || "").trim(),
      String(body.contact_person || "").trim(),
      String(body.product_name || "").trim(),
      currentRevision,
      String(body.quotation_logo || "/images/swati-emblem.png").trim(),
      String(body.organization_name || "Swati Switchgears (India) Pvt. Ltd.").trim(),
      String(body.organization_address || "").trim(),
      String(body.organization_email || "").trim(),
      String(body.organization_phone || "").trim(),
      String(body.organization_gstin || "").trim().toUpperCase(),
      String(body.organization_state_code || "").trim(),
      String(body.currency || "INR").trim() || "INR",
      String(body.client_address_line1 || "").trim(),
      String(body.client_address_line2 || "").trim(),
      String(body.client_address_line3 || "").trim(),
      String(body.client_telephone || "").trim(),
      String(body.client_email || "").trim(),
      String(body.client_gstin || "").trim().toUpperCase(),
      String(body.client_state_code || "").trim(),
      JSON.stringify(items),
      subtotalNum,
      taxNum,
      totalNum,
      quotationOwner,
      String(body.status || "Open").trim() || "Open",
      String(body.approval_status || "Pending").trim() || "Pending",
      JSON.stringify(initialRevision),
      String(body.uploaded_file_name || "").trim(),
      addedBy,
    ];

    const res = await client.query(insertSql, values);

    if (accountId) {
      await client.query(
        `UPDATE accounts SET quotation_number = $2, quotation_owner_name = $3, updated_at = NOW() WHERE id = $1;`,
        [accountId, quotationNumber, quotationOwner]
      );
      await client.query(
        `UPDATE deals SET quotation_number = $2, quotation_owner_name = $3, updated_at = NOW() WHERE account_id = $1;`,
        [accountId, quotationNumber, quotationOwner]
      );
    } else if (dealId) {
      await client.query(
        `UPDATE deals SET quotation_number = $2, quotation_owner_name = $3, updated_at = NOW() WHERE id = $1;`,
        [dealId, quotationNumber, quotationOwner]
      );
    }

    await client.query("COMMIT");
    const nextQuotationNo = await getNextQuotationNumber(pool);

    return NextResponse.json(
      { success: true, quotation: res.rows[0], nextQuotationNo },
      { status: 201 }
    );
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const message = error instanceof Error ? error.message : "Failed to save quotation.";
    console.error("Error creating quotation:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  } finally {
    client.release();
  }
}
