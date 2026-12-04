import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const APPOINTMENTS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS appointments (
    id VARCHAR(36) PRIMARY KEY,
    sr_no VARCHAR(30) UNIQUE NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    location VARCHAR(200) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    reference_type VARCHAR(50) NOT NULL DEFAULT 'Walk-in Client',
    internal_reference VARCHAR(150) DEFAULT '',
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(30) NOT NULL,
    requirements TEXT DEFAULT '',
    remark TEXT DEFAULT '',
    status VARCHAR(30) DEFAULT 'Scheduled',
    added_by VARCHAR(150) DEFAULT 'Admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  ALTER TABLE appointments ADD COLUMN IF NOT EXISTS added_by VARCHAR(150) DEFAULT 'Admin';
`;

const SELECT_COLUMNS = `
  id, sr_no, client_name, location, contact_number,
  reference_type, internal_reference,
  TO_CHAR(appointment_date, 'YYYY-MM-DD') AS appointment_date,
  appointment_time, requirements, remark, status,
  COALESCE(NULLIF(TRIM(added_by), ''), 'Admin') AS added_by,
  created_at, updated_at
`;

async function getNextSrNo(): Promise<string> {
  const res = await pool.query(
    `SELECT sr_no FROM appointments WHERE sr_no ~ '^APT-[0-9]+$' ORDER BY CAST(SUBSTRING(sr_no FROM 5) AS INTEGER) DESC LIMIT 1;`
  );
  if (res.rows.length === 0) return "APT-1001";
  const lastNum = parseInt(String(res.rows[0].sr_no).replace("APT-", ""), 10);
  const nextNum = Number.isFinite(lastNum) ? lastNum + 1 : 1001;
  return `APT-${nextNum}`;
}

// GET /api/appointments - List all appointments & next auto-generated Sr. No.
export async function GET() {
  try {
    await pool.query(APPOINTMENTS_TABLE_SQL);
    const [listRes, nextSrNo] = await Promise.all([
      pool.query(
        `SELECT ${SELECT_COLUMNS} FROM appointments ORDER BY appointment_date DESC, created_at DESC;`
      ),
      getNextSrNo(),
    ]);

    return NextResponse.json({
      success: true,
      appointments: listRes.rows,
      total: listRes.rowCount,
      nextSrNo,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch appointments.";
    console.error("Error fetching appointments from PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// POST /api/appointments - Create a new appointment record
export async function POST(req: NextRequest) {
  try {
    await pool.query(APPOINTMENTS_TABLE_SQL);
    const body = await req.json();

    const {
      client_name,
      location,
      contact_number,
      reference_type = "Walk-in Client",
      internal_reference = "",
      appointment_date,
      appointment_time,
      requirements = "",
      remark = "",
      added_by = "Admin",
    } = body;

    if (!client_name?.trim() || !location?.trim() || !contact_number?.trim() || !appointment_date || !appointment_time) {
      return NextResponse.json(
        {
          success: false,
          error: "Client Name, Location, Contact Number, Appointment Date, and Appointment Time are required.",
        },
        { status: 400 }
      );
    }

    const digitsOnly = String(contact_number).replace(/\D/g, "");
    if (digitsOnly.length !== 10) {
      return NextResponse.json(
        { success: false, error: "Contact Number must be a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (reference_type === "Internal Reference" && !String(internal_reference).trim()) {
      return NextResponse.json(
        { success: false, error: "Please select an internal reference employee." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const sr_no = await getNextSrNo();

    const insertQuery = `
      INSERT INTO appointments (
        id, sr_no, client_name, location, contact_number,
        reference_type, internal_reference,
        appointment_date, appointment_time,
        requirements, remark, status, added_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'Scheduled', $12)
      RETURNING ${SELECT_COLUMNS};
    `;

    const values = [
      id,
      sr_no,
      String(client_name).trim(),
      String(location).trim(),
      digitsOnly,
      reference_type === "Internal Reference" ? "Internal Reference" : "Walk-in Client",
      reference_type === "Internal Reference" ? String(internal_reference).trim() : "",
      appointment_date,
      String(appointment_time).trim(),
      String(requirements || "").trim(),
      String(remark || "").trim(),
      String(added_by || "Admin").trim() || "Admin",
    ];

    const result = await pool.query(insertQuery, values);
    const nextSrNo = await getNextSrNo();

    return NextResponse.json(
      { success: true, appointment: result.rows[0], nextSrNo },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create appointment.";
    console.error("Error creating appointment in PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// PUT /api/appointments - Partial inline update for any appointment field
export async function PUT(req: NextRequest) {
  try {
    await pool.query(APPOINTMENTS_TABLE_SQL);
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Appointment ID is required." }, { status: 400 });
    }

    const updates: string[] = [];
    const values: unknown[] = [];

    const pushField = (col: string, val: unknown) => {
      values.push(val);
      updates.push(`${col} = $${values.length}`);
    };

    if (body.client_name !== undefined) {
      const val = String(body.client_name).trim();
      if (!val) return NextResponse.json({ success: false, error: "Client Name cannot be empty." }, { status: 400 });
      pushField("client_name", val);
    }

    if (body.location !== undefined) {
      const val = String(body.location).trim();
      if (!val) return NextResponse.json({ success: false, error: "Location cannot be empty." }, { status: 400 });
      pushField("location", val);
    }

    if (body.contact_number !== undefined) {
      const digits = String(body.contact_number).replace(/\D/g, "");
      if (digits.length !== 10) {
        return NextResponse.json({ success: false, error: "Contact Number must be 10 digits." }, { status: 400 });
      }
      pushField("contact_number", digits);
    }

    if (body.reference_type !== undefined) {
      const refType = body.reference_type === "Internal Reference" ? "Internal Reference" : "Walk-in Client";
      pushField("reference_type", refType);
      if (refType === "Walk-in Client") {
        pushField("internal_reference", "");
      } else if (body.internal_reference !== undefined) {
        const refName = String(body.internal_reference).trim();
        if (!refName) {
          return NextResponse.json({ success: false, error: "Please select an internal reference." }, { status: 400 });
        }
        pushField("internal_reference", refName);
      }
    } else if (body.internal_reference !== undefined) {
      pushField("internal_reference", String(body.internal_reference).trim());
    }

    if (body.appointment_date !== undefined) {
      if (!body.appointment_date) {
        return NextResponse.json({ success: false, error: "Appointment Date is required." }, { status: 400 });
      }
      pushField("appointment_date", body.appointment_date);
    }

    if (body.appointment_time !== undefined) {
      const val = String(body.appointment_time).trim();
      if (!val) return NextResponse.json({ success: false, error: "Appointment Time is required." }, { status: 400 });
      pushField("appointment_time", val);
    }

    if (body.status !== undefined) {
      const val = String(body.status).trim() || "Scheduled";
      pushField("status", val);
    }

    if (body.added_by !== undefined) {
      const val = String(body.added_by).trim() || "Admin";
      pushField("added_by", val);
    }

    if (body.requirements !== undefined) {
      pushField("requirements", String(body.requirements).trim());
    }

    if (body.remark !== undefined) {
      pushField("remark", String(body.remark).trim());
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: "No fields provided to update." }, { status: 400 });
    }

    values.push(id);
    const updateQuery = `
      UPDATE appointments
      SET ${updates.join(", ")}, updated_at = NOW()
      WHERE id = $${values.length}
      RETURNING ${SELECT_COLUMNS};
    `;

    const result = await pool.query(updateQuery, values);
    if (result.rowCount === 0) {
      return NextResponse.json({ success: false, error: "Appointment not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, appointment: result.rows[0] });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update appointment.";
    console.error("Error updating appointment in PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// DELETE /api/appointments?id=... - Delete an appointment record
export async function DELETE(req: NextRequest) {
  try {
    await pool.query(APPOINTMENTS_TABLE_SQL);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Appointment ID is required." }, { status: 400 });
    }

    const result = await pool.query(`DELETE FROM appointments WHERE id = $1 RETURNING id;`, [id]);
    if (result.rowCount === 0) {
      return NextResponse.json({ success: false, error: "Appointment not found." }, { status: 404 });
    }

    const nextSrNo = await getNextSrNo();
    return NextResponse.json({ success: true, deletedId: id, nextSrNo });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete appointment.";
    console.error("Error deleting appointment in PostgreSQL:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
