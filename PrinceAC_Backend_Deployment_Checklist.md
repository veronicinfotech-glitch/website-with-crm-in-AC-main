# Prince AC — Production Backend Deployment Checklist

**Target Server:** MilesWeb Shared / Cloud Hosting  
**Private Backend Path:** `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private`  
**Package to Deploy:** `PrinceAC_Backend_Production_Release.zip`  
**API Base URL:** `https://princeac.in/api`  

---

## Pre-Deployment Verification

- [ ] Confirm you have administrative cPanel / SSH access to MilesWeb.
- [ ] Confirm PHP 8.1 or PHP 8.2 is active in cPanel PHP Selector with the following extensions enabled:
  - `pdo_mysql`
  - `fileinfo`
  - `mbstring`
  - `json`
  - `openssl`
- [ ] Confirm PHP settings in cPanel:
  - `upload_max_filesize = 25M`
  - `post_max_size = 30M`
  - `memory_limit = 256M`
  - `max_execution_time = 120`

---

## Step 1: Create Pre-Deployment Backups

Before uploading or replacing any files, create timestamped backups of both the code and database:

### A. Database Backup
1. In cPanel, navigate to **phpMyAdmin** or **Backup Wizard**.
2. Select database `princeac1_crm`.
3. Click **Export** -> **Quick** -> **Format: SQL** -> **Go**.
4. Save the export file locally as `princeac1_crm_backup_YYYYMMDD_HHMM.sql`.

### B. Backend Directory Backup (SSH or File Manager)
**Via SSH:**
```bash
cd /var/www/eb647439-fd04-40bf-bfbb-07d83021babb
tar -czvf princeac_private_backup_$(date +%Y%m%d_%H%M%S).tar.gz princeac_private/
```
**Via cPanel File Manager:**
1. Navigate to `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/`.
2. Right-click the `princeac_private` directory and select **Compress** -> **Zip Archive**.
3. Name the archive `princeac_private_backup_YYYYMMDD.zip`.

---

## Step 2: Upload Release Package

1. Upload `PrinceAC_Backend_Production_Release.zip` directly into:
   `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/`
2. Confirm the uploaded file size matches **71,170 bytes (~69.5 KB)**.
3. Check the SHA-256 hash if SSH is available:
   ```bash
   sha256sum PrinceAC_Backend_Production_Release.zip
   # Expected: 25c62601281ad7a92fd114fec732e91d6d542ddd1fcabb9e42220659241b5be1
   ```

---

## Step 3: Extract Package into `princeac_private`

The archive is pre-structured with `index.php` at its root. Extracting directly into `princeac_private` will merge updated PHP files with existing folders while preserving existing `.env` and uploaded media.

### Option A: Via SSH
```bash
cd /var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private
unzip -o PrinceAC_Backend_Production_Release.zip
rm PrinceAC_Backend_Production_Release.zip
```

### Option B: Via cPanel File Manager
1. Navigate into `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/`.
2. Select `PrinceAC_Backend_Production_Release.zip`.
3. Click **Extract** in the top toolbar.
4. When prompted for extraction directory, confirm it specifies the current directory:
   `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private`
5. Click **Extract File(s)**.
6. Delete the uploaded `.zip` archive to save disk space.

---

## Step 4: Verify Persistence of Essential Files

Confirm that persistent runtime data was NOT modified or replaced:
- [ ] Confirm `.env` still exists and contains production credentials (`DB_NAME=princeac1_crm`, etc.).
- [ ] Confirm `uploads/products/images/` still contains all existing uploaded images.
- [ ] Confirm `uploads/products/pdfs/` still contains all existing uploaded brochures.
- [ ] Confirm `index.php` is located directly at `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/index.php`.

---

## Step 5: Verify Permissions (Preserve Existing)

On MilesWeb cPanel hosting (typically PHP-FPM / suPHP), PHP processes run under your cPanel user account.

1. **Preserve existing permissions:** Do NOT run broad recursive `chmod -R 775` across existing files or the uploads directory. Broad permissions changes can create security vulnerabilities and may trigger internal server errors on hosts running suPHP or FastCGI.
2. **Standard baseline permissions:**
   - Directories: `755` (standard read/execute)
   - Files: `644` (standard read-only)
   - `.env`: `600` or `640` (restrict to owner/group; keep private)
3. **Uploads directory check:**
   Inspect the hosting environment to confirm PHP has write access to the product media folders (`uploads/products/images` and `uploads/products/pdfs`). Only if the web server / PHP process reports write failures, adjust permissions specifically on the target upload directories rather than recursively across all files:
   ```bash
   # Verify existing upload directory permissions:
   ls -ld /var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/uploads/products/*

   # Only if upload permissions need to be set:
   chmod 755 /var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/uploads
   chmod 755 /var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/uploads/products/images
   chmod 755 /var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/uploads/products/pdfs
   # Note: Use 775 on upload directories only if your specific hosting environment requires group write access.
   ```

---

## Step 6: Post-Deployment Smoke Tests

Execute these smoke tests to verify the deployment in production:

### Test 1: Public Services API (Sanity Check)
```bash
curl -i https://princeac.in/api/services/list
```
- **Expected:** HTTP 200 OK, `Content-Type: application/json`, returning list of active AC services.

### Test 2: Static Image Serving via `/api/uploads/`
```bash
curl -i https://princeac.in/api/uploads/products/images/2d962569d84e9e1c_Trinetra.png
```
- **Expected:** HTTP 200 OK, `Content-Type: image/png` (actual PNG binary data, NOT HTML).

### Test 3: Static Image Serving via `/uploads/`
```bash
curl -i https://princeac.in/uploads/products/images/2d962569d84e9e1c_Trinetra.png
```
- **Expected:** HTTP 200 OK, `Content-Type: image/png`.

### Test 4: Missing Image 404 Response
```bash
curl -i https://princeac.in/api/uploads/products/images/missing_sample_image.png
```
- **Expected:** HTTP 404 Not Found, `Content-Type: application/json`, body: `{"success":false,"message":"File not found"}` (NOT the React SPA `index.html`).

### Test 5: Directory Traversal Defense
```bash
curl -i https://princeac.in/api/uploads/../../.env
```
- **Expected:** HTTP 400 Bad Request, `Content-Type: application/json`, body: `{"success":false,"message":"Invalid file path"}`.

### Test 6: Protected Reports Endpoint Requires Authorization
```bash
curl -i https://princeac.in/api/reports/business-summary
```
- **Expected:** HTTP 401 Unauthorized (`{"success":false,"message":"Missing authentication token"}`).

### Test 7: Technician Assignment Validation
Submit an assignment with an invalid/non-existent booking ID via authenticated POST:
- **Expected:** HTTP 422 Unprocessable Entity, body: `{"success":false,"message":"Booking #999999 does not exist."}` (prevents MySQL FK error 1452).

---

## Deployment Sign-off

- [ ] All smoke tests passed.
- [ ] No PHP syntax or database errors in `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/error_log`.
- [ ] Website public products catalog renders images correctly.
- [ ] CRM admin dashboard, schedule, and reports modules operate normally.
