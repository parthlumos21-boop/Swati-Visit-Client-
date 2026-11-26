import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";

// POST /api/auth/login - Authenticate employee against PostgreSQL employees table
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Query employee from PostgreSQL
    const query = `
      SELECT id, name, email, role, department, password, status
      FROM employees
      WHERE LOWER(TRIM(email)) = $1;
    `;
    const result = await pool.query(query, [trimmedEmail]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const employee = result.rows[0];

    // Check account status
    if (employee.status && employee.status.toLowerCase() === "inactive") {
      return NextResponse.json(
        { success: false, error: "Account is inactive. Please contact an administrator." },
        { status: 403 }
      );
    }

    // Compare passwords
    if (employee.password !== password) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Role-based target URL
    const userRole = employee.role || "User";
    const redirectUrl = userRole === "Admin" ? "/admin/dashboard" : "/admin/form";

    return NextResponse.json({
      success: true,
      user: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: userRole,
        department: employee.department,
      },
      redirectUrl,
    });
  } catch (error: any) {
    console.error("Authentication error in PostgreSQL:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Authentication service failed." },
      { status: 500 }
    );
  }
}
