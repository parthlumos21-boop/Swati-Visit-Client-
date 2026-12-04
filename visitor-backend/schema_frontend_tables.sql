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

CREATE TABLE IF NOT EXISTS industry_types (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) UNIQUE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS account_sources (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) UNIQUE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accounts (
  id VARCHAR(36) PRIMARY KEY,
  account_no VARCHAR(30) UNIQUE NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Draft',
  added_by VARCHAR(150) DEFAULT 'Admin',
  account_name VARCHAR(200) DEFAULT '',
  account_date DATE,
  vertical_name VARCHAR(150) DEFAULT '',
  account_source VARCHAR(150) DEFAULT '',
  account_source_id INTEGER REFERENCES account_sources(id),
  account_owner VARCHAR(150) DEFAULT '',
  state VARCHAR(120) DEFAULT '',
  industry_type VARCHAR(150) DEFAULT '',
  industry_type_id INTEGER REFERENCES industry_types(id),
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
