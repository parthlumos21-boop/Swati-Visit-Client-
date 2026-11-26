import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import crypto from "crypto";

// GET /api/employees - Retrieve all employees with dynamically computed hosted clients count
export async function GET() {
  try {
    const query = `
      SELECT 
        e.id,
        e.name,
        e.email,
        e.phone,
        e.department,
        e.designation,
        e.status,
        COALESCE(e.role, 'User') AS role,
        COALESCE(e.password, 'Swati@123') AS password,
        e.created_at,
        e.updated_at,
        COUNT(c.id)::int AS hosted_clients_count
      FROM employees e
      LEFT JOIN clients c ON LOWER(TRIM(c.employee)) = LOWER(TRIM(e.name))
      GROUP BY e.id, e.name, e.email, e.phone, e.department, e.designation, e.status, e.role, e.password, e.created_at, e.updated_at
      ORDER BY e.created_at ASC;
    `;
    const result = await pool.query(query);
    return NextResponse.json({ success: true, employees: result.rows, total: result.rowCount });
  } catch (error: any) {
    console.error("Error fetching employees from PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch employees." },
      { status: 500 }
    );
  }
}

const ALLOWED_EMAIL_DOMAINS = [
  "@support.com",
  "@swatiswitchgears.com",
  "@gmail.com",
];

function isAllowedEmail(email?: string | null): boolean {
  if (!email || !email.trim()) return true;
  const lower = email.trim().toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.some((d) => lower.endsWith(d));
}

// POST /api/employees - Create a new employee record
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      phone,
      department = "Sales & Engineering",
      status = "Active",
      role = "User",
      password = "Swati@123",
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Employee name is required." },
        { status: 400 }
      );
    }

    if (email && !isAllowedEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Only @support.com, @swatiswitchgears.com, or @gmail.com email addresses are permitted.",
        },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const insertQuery = `
      INSERT INTO employees (id, name, email, phone, department, designation, status, role, password, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING *;
    `;
    const values = [
      id,
      name.trim(),
      email ? email.trim() : null,
      phone ? phone.trim() : null,
      department.trim(),
      "", // Designation is removed
      status,
      role,
      password ? password.trim() : "Swati@123",
    ];

    const result = await pool.query(insertQuery, values);
    return NextResponse.json(
      { success: true, employee: { ...result.rows[0], hosted_clients_count: 0 } },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating employee in PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create employee." },
      { status: 500 }
    );
  }
}

// PUT /api/employees - Update an existing employee record
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, email, phone, role = "User", department = "Sales & Engineering", status = "Active", password } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Employee ID is required." },
        { status: 400 }
      );
    }

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Employee name is required." },
        { status: 400 }
      );
    }

    if (email && !isAllowedEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Only @support.com, @swatiswitchgears.com, or @gmail.com email addresses are permitted.",
        },
        { status: 400 }
      );
    }

    const updateQuery = `
      UPDATE employees
      SET name = $1, email = $2, phone = $3, role = $4, department = $5, status = $6, password = COALESCE($7, password), updated_at = NOW()
      WHERE id = $8
      RETURNING *;
    `;
    const values = [
      name.trim(),
      email ? email.trim() : null,
      phone ? phone.trim() : null,
      role,
      department ? department.trim() : "Sales & Engineering",
      status,
      password ? password.trim() : null,
      id,
    ];

    const result = await pool.query(updateQuery, values);
    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, error: "Employee not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, employee: result.rows[0] });
  } catch (error: any) {
    console.error("Error updating employee in PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update employee." },
      { status: 500 }
    );
  }
}

// DELETE /api/employees - Remove an employee record
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Employee ID is required." },
        { status: 400 }
      );
    }

    const result = await pool.query("DELETE FROM employees WHERE id = $1 RETURNING id;", [id]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, error: "Employee not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Employee deleted successfully." });
  } catch (error: any) {
    console.error("Error deleting employee from PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete employee." },
      { status: 500 }
    );
  }
}
