# Prince AC — Production Backend Rollback Checklist

**Emergency Contact / Host:** MilesWeb Support & cPanel Admin  
**Target Directory:** `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private`  
**Purpose:** Provide a rapid, safe, and reliable procedure to restore the previous backend version in the event of an unexpected regression or deployment failure.

---

## Rollback Decision Criteria

Trigger a rollback immediately if any of the following occur post-deployment:
1. Public API requests to `https://princeac.in/api/services/list` return HTTP 500 or fatal PHP errors.
2. The frontend website fails to load product images or cannot communicate with the backend.
3. Database connection errors persist that cannot be resolved via `.env` credentials verification.
4. Core operational features (booking creation, technician scheduling, CRM login) fail with unrecoverable errors.

---

## Step 1: Prepare for Rollback

- [ ] Identify the exact backup created during Step 1 of the deployment:
  - Compressed file path: `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private_backup_YYYYMMDD_HHMMSS.tar.gz` (or `.zip`).
  - Database SQL dump: `princeac1_crm_backup_YYYYMMDD_HHMM.sql`.
- [ ] Confirm whether any new critical business records (customer bookings, payments) were created during the test window.
  > **Note:** If new customer bookings or payments occurred during the live window, do NOT restore the full database backup unless strictly necessary, as doing so would revert those new records.

---

## Step 2: Restore Backend Code

### Option A: Via SSH (Fastest)

1. Navigate to the parent directory:
   ```bash
   cd /var/www/eb647439-fd04-40bf-bfbb-07d83021babb
   ```

2. Move the failed release aside for analysis:
   ```bash
   mv princeac_private princeac_private_failed_$(date +%Y%m%d_%H%M%S)
   ```

3. Restore the pre-deployment backup archive:
   ```bash
   # If backup was tar.gz:
   tar -xzvf princeac_private_backup_*.tar.gz

   # If backup was zip:
   unzip princeac_private_backup_*.zip
   ```

4. Verify that `.env` and `uploads/` are present in the restored `princeac_private` folder:
   ```bash
   ls -la princeac_private/.env
   ls -la princeac_private/uploads/products/images/
   ```

5. Verify file permissions (preserve existing):
   ```bash
   # Standard baseline permissions if needed:
   find princeac_private -type d -exec chmod 755 {} \;
   find princeac_private -type f -exec chmod 644 {} \;
   # Avoid broad recursive chmod 775; adjust uploads only if write permissions are required
   ```

### Option B: Via cPanel File Manager

1. Open cPanel File Manager and navigate to `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/`.
2. Rename the current `princeac_private` folder to `princeac_private_failed`.
3. Right-click the backup ZIP archive (`princeac_private_backup_YYYYMMDD.zip`) and select **Extract**.
4. Confirm the extracted folder is named `princeac_private`.
5. Check that `.env` and `uploads/` exist inside `princeac_private`.

---

## Step 3: Database Rollback (Only If Schema Was Modified)

> **Important:** The current release (`PrinceAC_Backend_Production_Release.zip`) contains code-only fixes and performs **no automated database migrations**. Therefore, database restoration is typically **NOT required** unless a manual SQL script was executed during deployment.

If a database restoration is required:
1. Open cPanel **phpMyAdmin**.
2. Select database `princeac1_crm`.
3. Check for any new rows in `bookings` or `invoices` created during the deployment test window.
4. Click **Import** -> Choose file `princeac1_crm_backup_YYYYMMDD_HHMM.sql` -> Click **Go**.
5. Verify import completion without errors.

---

## Step 4: Post-Rollback Verification

Execute these verification checks to confirm the previous stable state is restored:

1. **API Sanity Check:**
   ```bash
   curl -i https://princeac.in/api/services/list
   ```
   Must return HTTP 200 with services JSON.

2. **Public Website Frontend:**
   Open `https://princeac.in` in an incognito window. Verify header, navigation, and service cards display properly.

3. **Product Catalog:**
   Open `https://princeac.in/products`. Confirm product listings render without broken UI.

4. **CRM Admin Login:**
   Log in to the CRM dashboard. Verify access to bookings, technician list, and leads.

5. **Server Error Log:**
   Inspect `/var/www/eb647439-fd04-40bf-bfbb-07d83021babb/princeac_private/error_log` to confirm no new fatal errors are logged.

---

## Post-Rollback Diagnostics

After service is restored, retain `princeac_private_failed` for analysis:
- Check `princeac_private_failed/error_log` for stack traces or configuration errors.
- Compare `.env` file between working and failed versions.
- Check file permissions and web server error logs.
