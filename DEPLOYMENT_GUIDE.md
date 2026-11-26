# Production Deployment Guide: Swati CRM Visitor Application

This guide explains how to deploy the **Visitor Frontend** (`visitor.swaticrm.com`) and **FastAPI Backend** (`visitor-api.swaticrm.com`) alongside your existing Swati CRM without touching the existing Express.js or MongoDB instances.

---

## 1. DNS Configuration

Create two `A` records in your DNS provider (Cloudflare / GoDaddy / Route 53):

| Type | Name | Value (IPv4) | TTL | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `A` | `visitor` | `YOUR_SERVER_PUBLIC_IP` | Auto / 300 | Frontend (`visitor.swaticrm.com`) |
| `A` | `visitor-api` | `YOUR_SERVER_PUBLIC_IP` | Auto / 300 | Backend (`visitor-api.swaticrm.com`) |

---

## 2. PostgreSQL Dedicated Database Setup

On your production server (Linux VPS / Ubuntu 22.04+):

```bash
# Switch to postgres user
sudo -u postgres psql

# Create dedicated visitor database and user
CREATE DATABASE swati_visitor;
CREATE USER swati_visitor_user WITH ENCRYPTED PASSWORD 'YOUR_STRONG_PASSWORD_HERE';
GRANT ALL PRIVILEGES ON DATABASE swati_visitor TO swati_visitor_user;
\q
```

---

## 3. Backend Deployment (Systemd + Uvicorn)

1. Clone or copy `visitor-backend` to `/var/www/swati-visitor/visitor-backend`.
2. Configure production `.env`:
   ```env
   PROJECT_NAME="Swati Visitor API"
   ENVIRONMENT="production"
   DATABASE_URL="postgresql://swati_visitor_user:YOUR_STRONG_PASSWORD_HERE@localhost:5432/swati_visitor"
   BACKEND_CORS_ORIGINS='["https://visitor.swaticrm.com"]'
   ADMIN_API_KEY="YOUR_PROD_SECURE_ADMIN_TOKEN"
   RATE_LIMIT_PER_MINUTE=10
   ```
3. Run Alembic migrations:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   python3 -m alembic upgrade head
   ```
4. Create systemd service `/etc/systemd/system/swati-visitor-api.service`:
   ```ini
   [Unit]
   Description=Swati CRM Visitor FastAPI Backend
   After=network.target postgresql.service

   [Service]
   User=www-data
   Group=www-data
   WorkingDirectory=/var/www/swati-visitor/visitor-backend
   Environment="PATH=/var/www/swati-visitor/visitor-backend/venv/bin"
   ExecStart=/var/www/swati-visitor/visitor-backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 3

   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```
5. Start and enable service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now swati-visitor-api
   ```

---

## 4. Frontend Deployment (PM2 + Next.js)

1. Copy `visitor-frontend` to `/var/www/swati-visitor/visitor-frontend`.
2. Ensure `.env.production` contains:
   ```env
   NEXT_PUBLIC_API_URL=https://visitor-api.swaticrm.com
   NEXT_PUBLIC_SITE_URL=https://visitor.swaticrm.com
   NEXT_PUBLIC_CRM_LOGIN_URL=https://crm.swaticrm.com/login
   ```
3. Build the Next.js application:
   ```bash
   npm install --production=false
   npm run build
   ```
4. Start via PM2:
   ```bash
   pm2 start npm --name "swati-visitor-frontend" -- start -- -p 3050
   pm2 save
   pm2 startup
   ```

---

## 5. Nginx & Free SSL (Let's Encrypt Certbot)

1. Copy `visitor.swaticrm.com.conf` into `/etc/nginx/sites-available/visitor.swaticrm.com.conf`.
2. Enable site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/visitor.swaticrm.com.conf /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```
3. Issue SSL certificates:
   ```bash
   sudo certbot --nginx -d visitor.swaticrm.com -d visitor-api.swaticrm.com
   ```

---

## 6. Verification Checklist

- [x] Access `https://visitor.swaticrm.com` -> Page loads with responsive Swati branding.
- [x] Swati Logo in header -> Displays crisply, **non-clickable** as requested.
- [x] "Existing CRM Login" button -> Opens existing CRM portal in new tab without disrupting visitor app.
- [x] Form submission at `/contact` -> Returns 201 Created and persists into `visitor_enquiries` table.
- [x] Demo booking at `/request-demo` -> Returns 201 Created and persists into `demo_requests` table.
- [x] Existing CRM availability -> Completely unchanged and unimpacted.
