-- Tables required by visitor-frontend Next.js API routes (/api/auth/login, /api/employees, /api/clients)

CREATE TABLE IF NOT EXISTS employees (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(30),
  department VARCHAR(150) DEFAULT 'Sales',
  designation VARCHAR(150) DEFAULT '',
  status VARCHAR(30) DEFAULT 'Active',
  role VARCHAR(30) DEFAULT 'User',
  password VARCHAR(255) DEFAULT 'Swati@123',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clients (
  id VARCHAR(36) PRIMARY KEY,
  client_name VARCHAR(150) NOT NULL,
  mobile VARCHAR(30) NOT NULL,
  email VARCHAR(255),
  event_date DATE,
  relationship VARCHAR(100) NOT NULL,
  interests TEXT DEFAULT 'Switchgears, Automation',
  visit_rating INTEGER DEFAULT 5,
  staff_rating INTEGER DEFAULT 5,
  comments TEXT DEFAULT '',
  pass_number VARCHAR(50),
  status VARCHAR(30) DEFAULT 'registered',
  added_by VARCHAR(150) DEFAULT 'Admin',
  date_added DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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

-- Seed initial Admin user for /admin login
INSERT INTO employees (id, name, email, phone, department, designation, status, role, password)
VALUES (
  gen_random_uuid()::text,
  'Admin User',
  'admin@swatiswitchgears.com',
  '9999999999',
  'Management',
  'Administrator',
  'Active',
  'Admin',
  'Swati@123'
)
ON CONFLICT (email) DO NOTHING;
