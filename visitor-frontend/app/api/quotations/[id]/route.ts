import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import {
  QUOTATIONS_TABLE_SQL,
  QUOTATION_SELECT_COLUMNS,
  getNextRevisionInfo,
  normalizeDateToIso,
} from "@/lib/quotations-db";

export const dynamic = "force-dynamic";

function toNullableNumber(val: unknown): number | null {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

// GET /api/quotations/[id]
export async function GET(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    await pool.query(QUOTATIONS_TABLE_SQL);
    const res = await pool.query(
      `SELECT ${QUOTATION_SELECT_COLUMNS} FROM quotations WHERE id = $1 LIMIT 1;`,
      [context.params.id]
    );
    if (res.rows.length === 0) {
      return NextResponse.json({ success: false, error: "Quotation not found." }, { status: 404 });
    }
    const quotation = res.rows[0];
    const rawRevs =
      Array.isArray(quotation.revisions) && quotation.revisions.length > 0
        ? quotation.revisions
        : [
            {
              revision: "R0",
              date: normalizeDateToIso(quotation.quotation_date) || "",
              by: String(quotation.quotation_owner || "Admin").trim(),
              amount: Number(quotation.r0_amount ?? quotation.total_amount ?? 0) || 0,
              note: quotation.old_quotation_no
                ? `Initial R0 (${quotation.old_quotation_no})`
                : "Initial quotation generated",
            },
          ];

    const parseRevNum = (val: unknown): number => {
      const m = /^R(\d+)$/i.exec(String(val || "R0").trim());
      return m ? parseInt(m[1], 10) : 0;
    };
    const revisionCycle = [...rawRevs].sort(
      (a, b) => parseRevNum(a?.revision) - parseRevNum(b?.revision)
    );

    const nextInfo = getNextRevisionInfo(
      quotation.current_revision,
      quotation.quotation_number,
      revisionCycle
    );
    return NextResponse.json({
      success: true,
      quotation,
      revision_cycle: revisionCycle,
      next_revision: nextInfo.nextRevision,
      next_quotation_number: nextInfo.nextQuotationNumber,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch quotation.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// PATCH /api/quotations/[id]
export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const client = await pool.connect();
  try {
    await client.query(QUOTATIONS_TABLE_SQL);
    const id = context.params.id;
    const rawBody = await req.json();

    const existingRes = await client.query(
      `SELECT ${QUOTATION_SELECT_COLUMNS} FROM quotations WHERE id = $1 LIMIT 1;`,
      [id]
    );
    if (existingRes.rows.length === 0) {
      return NextResponse.json({ success: false, error: "Quotation not found." }, { status: 404 });
    }
    const existing = existingRes.rows[0];
    const body = { ...existing, ...rawBody };

    const items = Array.isArray(body.items) ? body.items : existing.items || [];
    const existingRevs = Array.isArray(existing.revisions) ? existing.revisions : [];
    const updatedBy = String(rawBody.updated_by || body.quotation_owner || "Admin").trim();
    const isRevise = rawBody.action === "revise";
    if (isRevise) {
      const hasExplicitAmount =
        rawBody.total_amount !== undefined &&
        rawBody.total_amount !== null &&
        String(rawBody.total_amount).trim() !== "" &&
        Number.isFinite(Number(rawBody.total_amount));
      if (!hasExplicitAmount) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid revision amount." },
          { status: 400 }
        );
      }
    }
    const totalNum = Number(body.total_amount ?? existing.total_amount ?? 0) || 0;
    const preservedR0Amount = isRevise
      ? toNullableNumber(existing.r0_amount) ?? (Number(existing.total_amount ?? 0) || null)
      : toNullableNumber(body.r0_amount) ??
        toNullableNumber(existing.r0_amount) ??
        (Number(existing.total_amount ?? 0) || null);

    let finalRevision = String(body.current_revision || existing.current_revision || "R0").trim();
    let finalQuotationNumber = String(body.quotation_number || existing.quotation_number || "").trim();

    if (isRevise) {
      const revInfo = getNextRevisionInfo(
        existing.current_revision,
        existing.quotation_number,
        existingRevs
      );
      finalRevision = revInfo.nextRevision;
      finalQuotationNumber = revInfo.nextQuotationNumber;
    }

    const revDate =
      normalizeDateToIso(body.quotation_date) || new Date().toISOString().slice(0, 10);

    const baseRevs =
      existingRevs.length > 0
        ? existingRevs
        : [
            {
              revision: "R0",
              date: normalizeDateToIso(existing.quotation_date) || revDate,
              by: String(existing.quotation_owner || updatedBy || "Admin").trim(),
              amount: Number(preservedR0Amount ?? existing.total_amount ?? 0) || 0,
              note: existing.old_quotation_no
                ? `Initial R0 (${existing.old_quotation_no})`
                : "Initial quotation generated",
            },
          ];

    const approvedRevisionTarget = String(rawBody.approved_revision || "").trim();
    const isPerRevisionApproval =
      !isRevise &&
      Boolean(approvedRevisionTarget) &&
      String(rawBody.approval_status || "").trim().toLowerCase() === "approved";
    const isInlineEdit =
      !isRevise && !isPerRevisionApproval && rawBody.inline_edit === true;

    const nextRevisions = isPerRevisionApproval
      ? baseRevs.map((rev: Record<string, unknown>) =>
          String(rev?.revision || "").trim().toUpperCase() ===
          approvedRevisionTarget.toUpperCase()
            ? {
                ...rev,
                approval_status: "Approved",
                approved_by: updatedBy,
                approved_at: new Date().toISOString().slice(0, 10),
              }
            : rev
        )
      : isInlineEdit
      ? existingRevs
      : [
          {
            revision: finalRevision,
            date: revDate,
            by: updatedBy,
            amount: totalNum,
            note: isRevise
              ? `Generated revision ${finalRevision}`
              : rawBody.approval_status
              ? `Approval status set to ${rawBody.approval_status}`
              : rawBody.status
              ? `Status updated to ${rawBody.status}`
              : "Quotation updated",
          },
          ...baseRevs,
        ];

    const updateSql = `
      UPDATE quotations SET
        quotation_number = $39,
        old_quotation_no = $2,
        link_type = $3,
        account_id = $4,
        deal_id = $5,
        quotation_date = $6,
        valid_until = $7,
        project_name = $8,
        product_group = $9,
        hsn_sac_code = $10,
        r0_amount = $11,
        account_name = $12,
        contact_person = $13,
        product_name = $14,
        current_revision = $15,
        quotation_logo = $16,
        organization_name = $17,
        organization_address = $18,
        organization_email = $19,
        organization_phone = $20,
        organization_gstin = $21,
        organization_state_code = $22,
        currency = $23,
        client_address_line1 = $24,
        client_address_line2 = $25,
        client_address_line3 = $26,
        client_telephone = $27,
        client_email = $28,
        client_gstin = $29,
        client_state_code = $30,
        items = $31::jsonb,
        subtotal = $32,
        tax_amount = $33,
        total_amount = $34,
        quotation_owner = $35,
        status = $36,
        approval_status = $37,
        revisions = $38::jsonb,
        delivery_terms = $40,
        payment_terms = $41,
        warranty_terms = $42,
        notes = $43,
        other_charges = $44,
        updated_at = NOW()
      WHERE id = $1
      RETURNING ${QUOTATION_SELECT_COLUMNS};
    `;

    const res = await client.query(updateSql, [
      id,
      String(body.old_quotation_no || "").trim(),
      String(body.link_type || "ACCOUNT").toUpperCase() === "DEAL" ? "DEAL" : "ACCOUNT",
      body.account_id ? String(body.account_id).trim() : null,
      body.deal_id ? String(body.deal_id).trim() : null,
      normalizeDateToIso(body.quotation_date),
      normalizeDateToIso(body.valid_until),
      String(body.project_name || "").trim(),
      String(body.product_group || "").trim(),
      String(body.hsn_sac_code || "").trim(),
      preservedR0Amount,
      String(body.account_name || "").trim(),
      String(body.contact_person || "").trim(),
      String(body.product_name || "").trim(),
      finalRevision,
      String(body.quotation_logo || "/images/swati-emblem.png").trim(),
      String(body.organization_name || "").trim(),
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
      Number(body.subtotal ?? 0) || 0,
      Number(body.tax_amount ?? 0) || 0,
      totalNum,
      String(body.quotation_owner || "").trim(),
      String(body.status || "Open").trim(),
      String(body.approval_status || "Pending").trim(),
      JSON.stringify(nextRevisions),
      finalQuotationNumber,
      String(body.delivery_terms || "").trim(),
      String(body.payment_terms || "").trim(),
      String(body.warranty_terms || "").trim(),
      String(body.notes || "").trim(),
      Number(body.other_charges ?? 0) || 0,
    ]);

    const quotation = res.rows[0];
    const rawRevs =
      Array.isArray(quotation.revisions) && quotation.revisions.length > 0
        ? quotation.revisions
        : [
            {
              revision: "R0",
              date: normalizeDateToIso(quotation.quotation_date) || "",
              by: String(quotation.quotation_owner || "Admin").trim(),
              amount: Number(quotation.r0_amount ?? quotation.total_amount ?? 0) || 0,
              note: quotation.old_quotation_no
                ? `Initial R0 (${quotation.old_quotation_no})`
                : "Initial quotation generated",
            },
          ];

    const parseRevNum = (val: unknown): number => {
      const m = /^R(\d+)$/i.exec(String(val || "R0").trim());
      return m ? parseInt(m[1], 10) : 0;
    };
    const revisionCycle = [...rawRevs].sort(
      (a, b) => parseRevNum(a?.revision) - parseRevNum(b?.revision)
    );

    const nextInfo = getNextRevisionInfo(
      quotation.current_revision,
      quotation.quotation_number,
      revisionCycle
    );
    return NextResponse.json({
      success: true,
      quotation,
      revision_cycle: revisionCycle,
      next_revision: nextInfo.nextRevision,
      next_quotation_number: nextInfo.nextQuotationNumber,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update quotation.";
    console.error("Error updating quotation:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  } finally {
    client.release();
  }
}

// DELETE /api/quotations/[id]
export async function DELETE(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    await pool.query(QUOTATIONS_TABLE_SQL);
    const res = await pool.query(
      `DELETE FROM quotations WHERE id = $1 RETURNING id;`,
      [context.params.id]
    );
    if (res.rows.length === 0) {
      return NextResponse.json({ success: false, error: "Quotation not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, id: res.rows[0].id });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete quotation.";
    console.error("Error deleting quotation:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
