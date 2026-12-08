# 🌐 Prince AC — Hostinger Deployment & Tech Stack Guide

This document provides a comprehensive breakdown of the **Technology Stack** used in the Prince AC Full-Stack CRM & Booking System, followed by a step-by-step tutorial on how to host this application on **Hostinger** (hPanel / Shared Hosting).

---

## 🛠️ 1. Complete Technology Stack

### 🎨 Frontend (Client-Side)
| Category | Technology / Library | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Language** | **JavaScript (ES6+) / HTML5 / CSS3** | Standard | Core web application logic and structure |
| **Framework** | **React** | `^19.2.7` | UI component tree management |
| **Build Tool** | **Vite** | `^8.1.1` | Lightning-fast development & production bundling |
| **Routing** | **React Router DOM** | `^7.18.1` | Single Page Application (SPA) client routing |
| **Styling** | **Tailwind CSS** | `^4.3.3` | Utility-first CSS styling & glassmorphic UI |
| **Icons** | **Lucide React** | `^1.26.0` | Sleek vector icons for UI elements |
| **Animations** | **Framer Motion** | `^12.42.2` | Page transitions, modal animations, and micro-interactions |
| **Smooth Scroll**| **Lenis** | `^1.3.25` | Premium smooth scroll feel across all browsers |
| **3D & Canvas** | **Three.js** / **OGL** | `^0.185.1` / `^1.0.11` | Interactive 3D AC model renders and visual shaders |
| **Postprocessing**| **Postprocessing** | `^6.39.3` | Custom WebGL visual FX |

---

### ⚙️ Backend (Server-Side)
| Category | Technology / Middleware | Version / Type | Purpose |
| :--- | :--- | :--- | :--- |
| **Language** | **PHP** | `8.0` - `8.3+` | Dynamic RESTful API server |
| **Architecture** | **MVC / REST API** | Custom PDO Engine | Handles HTTP requests, JSON API responses & auth |
| **Web Server** | **Apache / LiteSpeed** | Hostinger Standard | Serves PHP files and handles URL rewrite rules |
| **Database Connector**| **PDO (PHP Data Objects)** | `PDO_MYSQL` | Secure SQL execution with prepared statements |
| **Auth Mechanism** | **Token Bearer Auth** | Headers | Session validation for Admin ERP/CRM actions |

---

### 🗄️ Database
| Category | Technology | Details |
| :--- | :--- | :--- |
| **Database Engine** | **MySQL 8.0+ / MariaDB** | Relational Database Management System |
| **Schema File** | `prince_ac.sql` | Contains tables for Leads, Bookings, Staff, Billing Receipts, etc. |

---

## 🚀 2. Complete Hostinger Hosting & Setup Guide

### 📋 Prerequisites before deployment:
1. Active **Hostinger Hosting Plan** (Web Hosting / Cloud Hosting / Business Hosting).
2. Domain registered or pointed to Hostinger NameServers.
3. Access to Hostinger **hPanel**.
4. Installed **Node.js** locally to build the React application.

---

### Step 1: Export & Configure Database on Hostinger

1. Log in to **Hostinger hPanel**.
2. Navigate to **Databases** ➡️ **MySQL Databases**.
3. Create a new database:
   - **Database Name**: `u123456789_prince_ac` (Hostinger adds a prefix)
   - **Database Username**: `u123456789_prince_user`
   - **Password**: Create a strong password (e.g., `SecurePass@2026!`)
4. Click **Create**.
5. Once created, click on **Enter phpMyAdmin** next to your database.
6. In phpMyAdmin, click the **Import** tab.
7. Choose the file `prince_ac.sql` from your local project root directory and click **Import / Go**.

---

### Step 2: Configure PHP Backend Credentials

1. On your local machine, open `Backend/config/db.php`.
2. Update the credentials to match your Hostinger database details:

```php
<?php
class Database
{
    private static ?PDO $instance = null;

    // Hostinger MySQL Credentials
    private static string $host = 'localhost'; // Or MySQL Host IP provided by Hostinger
    private static string $dbName = 'u123456789_prince_ac'; // Your Hostinger Database Name
    private static string $username = 'u123456789_prince_user'; // Your Hostinger Database User
    private static string $password = 'SecurePass@2026!'; // Your Hostinger Database Password
    private static string $charset = 'utf8mb4';

    public static function getConnection(): PDO
    {
        if (self::$instance === null) {
            $dsn = "mysql:host=" . self::$host . ";dbname=" . self::$dbName . ";charset=" . self::$charset;
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];

            try {
                self::$instance = new PDO($dsn, self::$username, self::$password, $options);
            } catch (PDOException $e) {
                http_response_code(500);
                header('Content-Type: application/json');
                echo json_encode([
                    'success' => false,
                    'message' => 'Database connection failed: ' . $e->getMessage(),
                    'data'    => null,
                ]);
                exit();
            }
        }
        return self::$instance;
    }
}
```

---

### Step 3: Build the Frontend (React + Vite)

1. Open your terminal in the project root folder.
2. Create or update `.env.production` file in the root folder with your Hostinger domain URL:
   ```env
   VITE_API_BASE_URL=https://yourdomain.com/api
   ```
   *(Replace `yourdomain.com` with your actual domain or subdomain).*

3. Run the production build command:
   ```bash
   npm run build
   ```
4. This command will create a `dist/` folder containing optimized HTML, JS, CSS, and asset files.

---

### Step 4: Upload Files to Hostinger File Manager

1. In **hPanel**, open **File Manager** ➡️ Go to `public_html`.

2. **Upload Backend API**:
   - Create a subfolder inside `public_html` named `api`.
   - Upload all files and folders inside the `Backend/` directory into `public_html/api/`.
   - Resulting structure:
     ```
     public_html/
     ├── api/
     │   ├── config/
     │   ├── controllers/
     │   ├── database/
     │   ├── middleware/
     │   ├── models/
     │   ├── routes/
     │   ├── services/
     │   ├── utils/
     │   ├── index.php
     │   └── .htaccess
     ```

3. **Upload Frontend Build**:
   - Upload all contents from your local `dist/` folder directly into `public_html/`.
   - Resulting structure:
     ```
     public_html/
     ├── assets/
     ├── index.html
     ├── favicon.svg
     ├── api/ (Backend folder)
     └── .htaccess
     ```

---

### Step 5: Configure `.htaccess` Rules for Routing

To enable seamless SPA routing (React Router) and REST API routing without 404 errors, create or update `.htaccess` files on Hostinger.

#### A. Main Root `.htaccess` (`public_html/.htaccess`)
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # 1. Forward requests starting with /api to the API folder
  RewriteRule ^api/(.*)$ api/index.php [QSA,L]

  # 2. Serve static files directly if they exist
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # 3. Route all other frontend URLs to index.html (React Router SPA fallback)
  RewriteRule ^ index.html [L]
</IfModule>

# Force HTTPS & Security Headers
<IfModule mod_headers.c>
  Header always set Access-Control-Allow-Origin "*"
  Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
  Header always set Access-Control-Allow-Headers "Content-Type, Authorization, X-Requested-With"
</IfModule>
```

#### B. API `.htaccess` (`public_html/api/.htaccess`)
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /api/

  # Route all API endpoint requests to index.php
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^(.*)$ index.php [QSA,L]
</IfModule>
```

---

### Step 6: Enable Free SSL (HTTPS) on Hostinger

1. In Hostinger **hPanel**, navigate to **Security** ➡️ **SSL**.
2. Click **Install SSL** for your domain (Hostinger provides free Let's Encrypt SSL certificates).
3. Ensure HTTPS redirect is enabled under **Domain Overview** ➡️ **Force HTTPS**.

---

### Step 7: Test Your Live Website & CRM Admin

1. Open `https://yourdomain.com` in your browser to test the customer website & booking form.
2. Navigate to `https://yourdomain.com/login` or `https://yourdomain.com/admin/dashboard`.
3. Test logging in with admin credentials:
   - **Email**: `admin@princeac.com`
   - **Password**: `Admin@098`
4. Test API connection in Developer Tools Console (`F12` ➡️ Network tab) to ensure endpoints return `200 OK`.

---

## ⚡ Troubleshooting Common Hostinger Deployment Issues

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **404 Not Found on Admin Refresh** | Missing SPA rewrite rule in `.htaccess` | Ensure `public_html/.htaccess` contains the `RewriteRule ^ index.html [L]` fallback. |
| **Database connection failed** | Incorrect MySQL credentials in `db.php` | Double-check database name, username, and password in `public_html/api/config/db.php`. |
| **500 Internal Server Error** | PHP syntax error or missing PDO extension | Check Hostinger **PHP Configuration** to ensure PHP 8.0+ and `pdo_mysql` extension are enabled. |
| **CORS Access Denied** | Missing CORS headers on API requests | Ensure `public_html/api/index.php` contains `Access-Control-Allow-Origin: *` headers. |
