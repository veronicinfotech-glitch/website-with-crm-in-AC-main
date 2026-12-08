# ❄️ Prince AC - Full-Stack Website & Admin CRM System

An all-in-one administrative ERP and customer service platform built for **Prince AC (AC Repair, Installation & Maintenance)**. The system features dynamic customer-facing service booking, administrative lead management, technician tracking, staff management, financial reports, real-time dashboards, and an ERP billing module with custom print-ready payment receipts.

---

## 🔑 Default Admin Login Credentials

| Credential Type | Value |
| :--- | :--- |
| **Portal Access** | `/login` (auto-detects admin mode) or `/admin/dashboard` |
| **Admin Email** | `admin@princeac.com` |
| **Admin Password** | `Admin@098` |
| **Access Level** | Full Administrator (CRM + ERP Management) |

---

## 🛠️ Technology Stack & Dependencies

### Frontend (React + Vite)
- **Node Environment**: Node.js v18+ / v20+
- **Build Tool**: Vite `^8.1.1`
- **Frontend Framework**: React `^19.2.7` & React-DOM `^19.2.7`
- **Routing**: React Router DOM `^7.18.1`
- **UI Icons**: Lucide React `^1.26.0`
- **Animations**: Framer Motion `^12.42.2`, Lenis `^1.3.25`
- **3D & Graphics**: Three.js `^0.185.1`, OGL `^1.0.11`, Postprocessing `^6.39.3`
- **Styling**: Tailwind CSS `^4.3.3`, `@tailwindcss/vite` `^4.3.3` & Vanilla CSS design system

### Backend (PHP + MySQL / XAMPP)
- **Web Server**: Apache / XAMPP (Localhost)
- **Scripting Engine**: PHP 8.0+
- **Database**: MySQL / MariaDB (Database Name: `prince_ac`)
- **Backend Architecture**: REST API Controllers & Models in PDO PDO_MYSQL

---

## 📦 Installed Packages & Versions (`package.json`)

```json
{
  "dependencies": {
    "framer-motion": "^12.42.2",
    "lenis": "^1.3.25",
    "lucide-react": "^1.26.0",
    "ogl": "^1.0.11",
    "postprocessing": "^6.39.3",
    "react": "^19.2.7",
    "react-dom": "^19.2.7",
    "react-router-dom": "^7.18.1",
    "three": "^0.185.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "@types/react": "^19.2.17",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.3",
    "oxlint": "^1.71.0",
    "tailwindcss": "^4.3.3",
    "vite": "^8.1.1"
  }
}
```

---

## 🚀 Step-by-Step Installation & Setup Guide

### Step 1: Clone Repository
```bash
git clone https://github.com/vijay-odedra/website-with-crm-in-AC.git
cd website-with-crm-in-AC
```

### Step 2: Install Node Dependencies
```bash
npm install
```

### Step 3: Database Configuration (MySQL / XAMPP)
1. Start **Apache** and **MySQL** in XAMPP Control Panel.
2. Access `http://localhost/phpmyadmin`.
3. Create a new database named `prince_ac`.
4. Import the SQL database schema and seed data:
   - File 1: `Backend/database/schema.sql` (or `prince_ac.sql`)
   - File 2: `Backend/database/seed_admin.sql`

Alternatively, run the automated setup script:
```bash
bash setup-db.sh
```

### Step 4: Verify Database Connection
Ensure `Backend/config/database.php` matches your local MySQL settings:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'prince_ac');
```

---

## ▶️ How to Run the Application

### 1. Start the PHP Backend API Server
```bash
bash start-backend.sh
# Server starts on http://localhost:8000
```
*Or via PHP built-in server:*
```bash
php -S localhost:8000 -t Backend/public
```

### 2. Start the Vite Frontend Development Server
```bash
npm start
# App starts on http://localhost:5173
```

---

## 🎯 Key Application Modules & Features

1. **Payment Receipts & ERP Billing**:
   - Create, Edit, Delete, and Print official payment receipts.
   - Dynamic real-time calculation of **Subtotal**, **Discount**, **Paid Amount**, and **Pending Amount**.
   - Official brand logo integration and single-page A4 print layout (`@media print`).
   - Dynamic payment status badge generation (`Paid / Completed`, `Pending Payment`, `Unpaid / Due`).

2. **Leads Pipeline**:
   - Track customer inquiries through New, Contacted, In Progress, Closed, and Cancelled stages.

3. **Service Bookings**:
   - Manage incoming express AC service bookings with assigned technicians and service statuses.

4. **Technicians Management**:
   - Track active field technicians, phone numbers, experience, ratings, and job assignments.

5. **Staff Management**:
   - Admin and staff role permissions, salary tracking, and contact directories.

6. **Live Dashboard & Financial Reports**:
   - Overview of total revenue, total bookings, active leads, and monthly performance.

---

## 🐙 GitHub Repository

- **Repository**: [https://github.com/vijay-odedra/website-with-crm-in-AC.git](https://github.com/vijay-odedra/website-with-crm-in-AC.git)
- **Branch**: `main` / `master`




### Create DataBase:
- **Linux**: `bash setup-db.sh`
- **Windows (CMD / Batch)**: `setup-db.bat`
- **Windows (MySQL CMD)**: `C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS prince_ac;" && C:\xampp\mysql\bin\mysql.exe -u root prince_ac < prince_ac.sql`

### Backend Start using commands:
- **Linux**: `bash start-backend.sh`
- **Windows (CMD / Batch)**: `start-backend.bat`
- **Windows (Direct PHP)**: `cd Backend && php -S localhost:8000`

### Frontend Start using commands:
- **Linux / Windows**: `npm start` (or `npm run dev`)

---

## 🌐 Hostinger Deployment Guide

For a complete step-by-step tutorial on deploying this project on Hostinger (hPanel / Shared Hosting / VPS), including database import, `.htaccess` URL rewrite configuration, and Vite build deployment, see:

📄 **[HOSTINGER_HOSTING_GUIDE.md](./HOSTINGER_HOSTING_GUIDE.md)**

For Webmiles shared hosting deployment, see:

📄 **[WEBMILES_DEPLOYMENT_GUIDE.md](./WEBMILES_DEPLOYMENT_GUIDE.md)**

## Production database upgrades

For the audited, non-destructive MariaDB production migration, backup/rollback procedure, row-count baselines, and staging verification plan, see [DEPLOYMENT_MIGRATION_REPORT.md](./DEPLOYMENT_MIGRATION_REPORT.md) and [migration_production.sql](./migration_production.sql). Do not import `prince_ac.sql` into an existing production database: it contains `DROP TABLE` statements.
