import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import crypto from "crypto";

// GET /api/clients - Retrieve all clients with employee, added_by, date_added, interests
export async function GET() {
  try {
    const result = await pool.query(
      "SELECT * FROM clients ORDER BY date_added DESC, created_at DESC;"
    );
    return NextResponse.json({ success: true, clients: result.rows, total: result.rowCount });
  } catch (error: any) {
    console.error("Error fetching clients from PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch clients." },
      { status: 500 }
    );
  }
}

// POST /api/clients - Create a new client record
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      client_name,
      mobile,
      email,
      event_date,
      date_added,
      relationship,
      interests,
      employee = "Keval V Shah",
      added_by = "Admin",
      visit_rating = 5,
      staff_rating = 5,
      comments = "",
    } = body;

    if (!client_name || !mobile || !relationship) {
      return NextResponse.json(
        { success: false, error: "client_name, mobile, and relationship are required fields." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const pass_number = `SWATI-${Math.floor(100000 + Math.random() * 900000)}`;
    const effectiveDateAdded = date_added || event_date || new Date().toISOString().split("T")[0];
    const formattedInterests = Array.isArray(interests) ? interests.join(", ") : (interests || "Switchgears, Automation");

    const query = `
      INSERT INTO clients (
        id, client_name, mobile, email, event_date, relationship,
        interests, visit_rating, staff_rating, comments, pass_number, status,
        employee, added_by, date_added
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'registered', $12, $13, $14)
      RETURNING *;
    `;

    const values = [
      id,
      client_name.trim(),
      mobile.trim(),
      email ? email.trim() : null,
      effectiveDateAdded,
      relationship.trim(),
      formattedInterests,
      Number(visit_rating) || 5,
      Number(staff_rating) || 5,
      comments || "",
      pass_number,
      employee || "Keval V Shah",
      added_by || "Admin",
      effectiveDateAdded,
    ];

    const result = await pool.query(query, values);
    const newClient = result.rows[0];

    return NextResponse.json(
      {
        success: true,
        client: newClient,
        pass_number: newClient.pass_number,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating client in PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create client record." },
      { status: 500 }
    );
  }
}

// PUT /api/clients - Update client details
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      client_name,
      mobile,
      email,
      relationship,
      interests,
      employee,
      added_by,
      date_added,
      comments,
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Client ID is required for update." },
        { status: 400 }
      );
    }

    const formattedInterests = Array.isArray(interests) ? interests.join(", ") : (interests || "");

    const query = `
      UPDATE clients
      SET
        client_name = COALESCE($1, client_name),
        mobile = COALESCE($2, mobile),
        email = COALESCE($3, email),
        relationship = COALESCE($4, relationship),
        interests = COALESCE($5, interests),
        employee = COALESCE($6, employee),
        added_by = COALESCE($7, added_by),
        date_added = COALESCE($8, date_added),
        comments = COALESCE($9, comments),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $10
      RETURNING *;
    `;

    const values = [
      client_name ? client_name.trim() : null,
      mobile ? mobile.trim() : null,
      email ? email.trim() : null,
      relationship ? relationship.trim() : null,
      formattedInterests,
      employee ? employee.trim() : null,
      added_by ? added_by.trim() : null,
      date_added || null,
      comments !== undefined ? comments : null,
      id,
    ];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, error: "Client not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      client: result.rows[0],
      message: "Client updated successfully.",
    });
  } catch (error: any) {
    console.error("Error updating client in PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update client record." },
      { status: 500 }
    );
  }
}

// DELETE /api/clients - Delete single or multiple client records
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");
    let idsParam = searchParams.get("ids");
    let targetIds: string[] = [];

    if (idsParam) {
      targetIds = idsParam.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (id) {
      targetIds = [id.trim()];
    } else {
      try {
        const body = await req.json();
        if (Array.isArray(body?.ids)) {
          targetIds = body.ids.map((s: any) => String(s).trim()).filter(Boolean);
        } else if (body?.id) {
          targetIds = [String(body.id).trim()];
        }
      } catch (e) {
        // Body was empty or not json
      }
    }

    if (targetIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "One or more Client IDs are required for deletion." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      "DELETE FROM clients WHERE id = ANY($1::varchar[]) RETURNING id, client_name;",
      [targetIds]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, error: "No matching records found to delete." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      deletedCount: result.rowCount,
      deletedIds: result.rows.map((r: any) => r.id),
      message: `${result.rowCount} ${result.rowCount === 1 ? "record" : "records"} deleted successfully.`,
    });
  } catch (error: any) {
    console.error("Error deleting clients in PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete client records." },
      { status: 500 }
    );
  }
}
