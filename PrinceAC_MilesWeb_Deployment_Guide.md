# Prince AC — MilesWeb Production Frontend Deployment Guide

This guide describes the step-by-step GUI procedure for deploying the **Prince AC & Services** production frontend release to **MilesWeb Hosting** via **mPanel / cPanel File Manager**.

---

## 1. Release Package Summary

- **Release Package:** `PrinceAC_Frontend_Production_Release.zip`
- **File Size:** ~92.21 MB (96,687,010 bytes)
- **SHA-256 Checksum:** `2f12fc7f7905cf2cb40b70272919732a3af4c5c7119cd18d560b9c0b4cad1290`
- **Archive Root Layout:** **Flat Root** (Extracting places `index.html`, `.htaccess`, and `assets/` directly in the target directory).
- **Target Hosting Directory:** `public_html`
- **Production Website:** [https://princeac.in](https://princeac.in)
- **Production API URL:** [https://princeac.in/api](https://princeac.in/api)

> [!CAUTION]
> **CRITICAL PRESERVATION NOTICE:**
> During frontend deployment, **DO NOT delete or overwrite**:
> 1. The private backend directory: `princeac_private/` (or any parent/sibling private backend files).
> 2. The production backend environment file: `.env` located in the backend parent directory.
> 3. The production database or database tables.
> 4. The uploaded product media directory: `princeac_private/uploads/` (where user-uploaded product images and PDFs are stored).

---

## 2. Pre-Deployment Step: Take a Fresh Backup of `public_html`

Before making any changes, create a safety restore point:

1. Log in to **MilesWeb mPanel / cPanel**.
2. Click **File Manager**.
3. Locate the `public_html` folder in the left navigation tree or main window.
4. Click to select `public_html`, then click **Compress** in the top toolbar.
5. Choose **Zip Archive** and specify the filename:
   ```text
   public_html_backup_PRE_FRONTEND_RELEASE.zip
   ```
6. Click **Compress Files**.
7. Download this backup ZIP to your local computer as an offline safety backup.

---

## 3. Upload & Extraction via MilesWeb File Manager

### Step 3.1: Navigate to `public_html`
1. Double-click to enter the `public_html` directory in File Manager.
2. Confirm the breadcrumb path shows: `Home / public_html`.

### Step 3.2: Upload the Release ZIP
1. In the top toolbar of File Manager, click **Upload**.
2. A new browser tab opens. Drag and drop or browse to select:
   ```text
   PrinceAC_Frontend_Production_Release.zip
   ```
3. Wait until the progress bar reaches **100%** and turns green.
4. Click the link at the bottom: **Go Back to "/public_html"**.

### Step 3.3: Extract the Release ZIP
1. In `public_html`, locate `PrinceAC_Frontend_Production_Release.zip`.
2. Right-click the file and select **Extract** (or click the file and choose **Extract** from the top menu).
3. The extraction confirmation dialog will appear. Ensure the extraction path is set to:
   ```text
   /public_html
   ```
   *(Do NOT add a subfolder like `/public_html/dist` or `/public_html/PrinceAC`)*.
4. Click **Extract Files**.
5. Once extraction completes, click **Close**.

### Step 3.4: Verify the Root Structure
In File Manager inside `public_html`, click **Reload** in the top menu and verify:
- [x] `index.html` is located **directly** inside `public_html`.
- [x] `.htaccess` is located **directly** inside `public_html` (enable "Show Hidden Files (dotfiles)" in File Manager Settings if not visible).
- [x] The `assets/` folder is present inside `public_html` and contains:
  - `index-BLe5cftk.js` (Production JavaScript bundle)
  - `index-BOYduAxH.css` (Production CSS stylesheet)
  - Brochure PDFs and product assets.
- [x] The `images/` folder is present inside `public_html`.
- [x] The `favicon.svg` and `icons.svg` files are present in `public_html`.

### Step 3.5: Clean Up the Uploaded ZIP
1. Right-click `PrinceAC_Frontend_Production_Release.zip` inside `public_html`.
2. Select **Delete**.
3. Check the box to skip Trash (or empty Trash later) to save hosting disk space.

---

## 4. Frontend `.htaccess` Verification & Safe Merge

The release archive includes a production-tested `.htaccess` with the following configuration:

```apache
Options -Indexes

<FilesMatch "^\.env(?:\..*)?$">
  Require all denied
</FilesMatch>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteRule ^uploads/(.*)$ api/uploads/$1 [L]
  RewriteRule ^api(?:/|$) - [L]
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
  RewriteRule ^ index.html [L]
</IfModule>
```

### Why this rule matters:
- **`RewriteRule ^uploads/(.*)$ api/uploads/$1 [L]`**: Automatically forwards legacy image URLs requesting `/uploads/products/images/...` to `/api/uploads/products/images/...`, ensuring legacy links load images as binary files rather than returning the SPA fallback `index.html`.
- **`RewriteRule ^api(?:/|$) - [L]`**: Ensures all `/api/...` requests pass directly through to Apache's backend without being intercepted by Vite's client-side routing.
- **`RewriteRule ^ index.html [L]`**: Serves `index.html` for client-side React routes like `/products`, `/about`, `/admin/dashboard`.

If you already had custom SSL redirection or cPanel-generated directives in `public_html/.htaccess`, keep those directives at the top and ensure the `<IfModule mod_rewrite.c>` block matches the above.

---

## 5. Post-Deployment Verification Checklist

Perform these verification steps after extraction:

### 1. Browser Cache Clearing
Because browsers aggressively cache JavaScript and CSS bundles, you must bypass your cache:
- **Chrome / Edge / Firefox (Windows):** Press `Ctrl + Shift + R` or `Ctrl + F5`.
- **Safari / Chrome (macOS):** Press `Cmd + Shift + R`.
- Alternatively, test in an **Incognito / Private Browsing window**.

### 2. Verify New Bundle Version
1. Open [https://princeac.in](https://princeac.in) in your browser.
2. Open Developer Tools (`F12`), go to the **Elements** tab or View Page Source (`Ctrl + U`).
3. Verify that `index.html` references the new bundle:
   ```html
   <script type="module" crossorigin src="/assets/index-BLe5cftk.js"></script>
   <link rel="stylesheet" crossorigin href="/assets/index-BOYduAxH.css">
   ```
   *(If you see `index-Cghrz62m.js`, the old bundle is still cached by Cloudflare, your browser, or server OPcache).*

### 3. Verify Products Page & Product Images
1. Navigate to: [https://princeac.in/products](https://princeac.in/products).
2. Verify all 8 canonical Blue Star products render their correct high-resolution images:
   - **Blue Star VRF V S Side Discharge VRF System** shows the side discharge VRF unit.
   - **Blue Star VRF V Plus Commercial System** shows the VRF V Plus commercial unit.
   - **Blue Star High-Efficiency Air Cooled Screw Chiller** shows the chiller system.
   - **Blue Star 4-Way Inverter Cassette AC** shows the 4-way cassette AC.
   - **Blue Star One Way Cassette AC** shows the 1-way cassette AC.
   - **Blue Star Next-Gen Inverter Split AC** shows the split AC.
   - **Blue Star Ducted And Packaged ACs** shows the G-Series split / ducted AC.
   - **Blue Star Air Cooled Ducted Split AC** shows the air cooled ducted unit.
3. Verify newly uploaded product(s) (e.g. Product #21):
   - Shows its uploaded image (`5273f4d53c5740a0_Trinetra.png`) via `/api/uploads/products/images/...`.
   - **Does NOT** show the first product's VRF image.
4. Verify category filters ("VRF Systems", "Cassette AC", "Split AC", "Ductable AC", "Chiller Systems", "All"):
   - Filter transitions do not cause images to disappear or leak across cards.
   - If an image fails to load, it displays the clean, neutral `Image unavailable` placeholder with an SVG icon, without continuous reloading.

### 4. Verify Admin CRM Product Management
1. Navigate to: [https://princeac.in/admin](https://princeac.in/admin).
2. Log in with admin credentials.
3. Open **Website Products Catalog** (`/admin/products`).
4. Verify that product thumbnails in the table render their own images cleanly.
5. Click **Add New Product** or **Edit**:
   - Verify image uploading and preview chip display correctly.
   - If an invalid URL is provided, the preview chip shows a neutral placeholder icon instead of throwing an unhandled loop.

### 5. Verify Brochure PDF Downloads
On the public products page, click **Download Brochure** on any product card:
- The corresponding PDF opens in a new tab or downloads immediately from `/assets/...`.

---

## 6. Rollback Procedure

If any critical issue occurs after deployment, you can restore the website to its exact previous state in under 60 seconds:

1. In **MilesWeb mPanel / cPanel**, open **File Manager**.
2. Navigate to `public_html`.
3. Select all files generated by the new release (`assets/`, `index.html`, etc.) and delete them.
4. Locate your backup file: `public_html_backup_PRE_FRONTEND_RELEASE.zip`.
5. Right-click and choose **Extract** into `/public_html`.
6. Confirm `index.html` is restored.
7. Clear browser cache and verify the site is back online.
