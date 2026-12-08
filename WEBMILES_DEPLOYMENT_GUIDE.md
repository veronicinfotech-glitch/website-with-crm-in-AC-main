# Webmiles deployment guide

This project can run on Webmiles shared hosting with PHP and MySQL support. The React/Vite frontend is built locally; Apache serves it and sends `/api` requests to the PHP backend.

## Before uploading

- Point `princeac.in` to the Webmiles hosting account and enable an SSL certificate.
- In cPanel, select PHP 8.1 or newer and confirm the PDO MySQL extension is enabled.
- Create a MySQL database and a separate database user; grant that user access to the database.
- Back up any existing site files and database before replacing or importing anything.

Do not share cPanel passwords, database passwords, or JWT secrets in chat. Enter them directly in cPanel or in the server-side `.env` file.

## Prepare the database

For a new, empty database, import `Backend/database/schema.sql`, then import a customized admin seed. Do not import `prince_ac.sql` into a database that contains data; it includes destructive table operations. For an existing database, take a backup and follow the production migration instructions in `DEPLOYMENT_MIGRATION_REPORT.md`.

Do not use the default admin password for a public site. Generate a new admin seed locally with `Backend/database/generate_admin_seed.php`, and import the resulting SQL into the new database.

## Upload the PHP API

In cPanel File Manager, create `public_html/api/`. Upload the runtime contents of `Backend/` into that directory:

- `.htaccess` and `index.php`
- `config/`, `controllers/`, `middleware/`, `models/`, `routes/`, and `utils/`
- `uploads/` (if the application needs uploaded product images)

Do not upload `database/`, `config.zip`, local `.env` files, or development files into the public web directory. Import SQL files through phpMyAdmin instead.

Create a file named `.env` in `public_html/` (alongside `index.html`) with the actual database details and a new random JWT secret:

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_NAME=YOUR_CPANEL_DATABASE_NAME
DB_USER=YOUR_CPANEL_DATABASE_USER
DB_PASSWORD=YOUR_DATABASE_PASSWORD
DB_CHARSET=utf8mb4
JWT_SECRET_KEY=REPLACE_WITH_A_NEW_RANDOM_SECRET
JWT_ISSUER=princeac.in
JWT_EXPIRY_SECONDS=604800
```

Use the database name and username exactly as cPanel displays them, including any account prefix. Keep `.env` out of the `dist/` folder and never upload it anywhere except the protected server location.

## Build and upload the frontend

From the project root on your computer:

```powershell
npm install
npm run build
```

Upload the **contents** of `dist/` (not the `dist` folder itself) to `public_html/`. Keep the generated `.htaccess` file in place. The production API URL is already set to `https://princeac.in/api`.

The production build uses the Firebase configuration already present in the frontend source. If Firebase Google sign-in is used, add `princeac.in` to the authorized domains in the Firebase Console and confirm that the configured Firebase project is yours.

## Verify the deployment

1. Open `https://princeac.in` and refresh a nested frontend route (for example, `/login`); it should still load the React app.
2. Check `https://princeac.in/api/services/list`. A JSON API response confirms that Apache is routing API requests to PHP; database-dependent features require a valid database and schema.
3. Test sign-in, booking, contact forms, and admin pages after the database and admin seed are ready.
4. If the site is also served from `www.princeac.in`, choose one canonical hostname and ensure the Firebase authorized domain and SSL certificate cover it.

The `.htaccess` files in `public/` and `Backend/` provide SPA route fallback and API front-controller routing, and disable directory listings. If Webmiles reports an `.htaccess` or rewrite error, check that Apache `mod_rewrite` and `AllowOverride` are enabled for the domain.
