# Prince AC — Frontend Production Test & Audit Report

**Report Date:** 2026-10-22  
**Target Environment:** Production (`https://princeac.in`)  
**Frontend Framework:** React 19.2.7 + Vite 8.1.5 + TailwindCSS v4  
**Target Hosting:** MilesWeb mPanel / cPanel (`public_html`)  
**Release Package:** `PrinceAC_Frontend_Production_Release.zip`  
**Archive SHA-256:** `2f12fc7f7905cf2cb40b70272919732a3af4c5c7119cd18d560b9c0b4cad1290`  

---

## 1. Executive Summary

A comprehensive frontend audit and root cause investigation of the Prince AC production website was performed. The investigation revealed why incorrect product images appeared on the live site, specifically why Blue Star VRF system images were being displayed against unrelated products, and why newly uploaded product images failed to load.

All identified root causes were systematically resolved using minimal, non-invasive React and URL normalization code fixes. Zero page layouts, visual styling, colors, typography, or UI components were altered. 100% of existing design and features have been strictly preserved.

The application has been verified through automated unit tests, linting, production build verification, and archive integrity validation. A standalone production deployment package (`PrinceAC_Frontend_Production_Release.zip`) has been generated and validated for direct extraction into `public_html`.

---

## 2. Root Cause Analysis: Product Image Mismatch & Failure

| Issue Discovered | Technical Root Cause | Resolution Implemented |
| :--- | :--- | :--- |
| **1. Stale Production Frontend Bundle** | The live website was serving an older build (`index-Cghrz62m.js`) where `getApiAssetUrl()` stripped `/api` and generated URLs like `https://princeac.in/uploads/...`. Because `uploads/` is housed in the private backend directory (`princeac_private/uploads/`), Apache served `index.html` (Content-Type: `text/html`) instead of the actual image. | Updated `src/services/api.js` to ensure `/api/uploads/...` is always preserved and never stripped, correctly pointing to the backend's static image route. Added rewrite rule in `public/.htaccess` so legacy `/uploads/...` requests are also rewritten to `api/uploads/...`. |
| **2. Infinite Retry Loop in `onError` Handler** | In `ProductsPage.jsx` and `ProductsModule.jsx`, the image error handler checked `if (localImageMap[product.name] && e.target.src !== localImageMap[product.name])`. Because `e.target.src` is fully-qualified with the origin (`https://princeac.in/assets/...`) and encoded, it never strictly equaled Vite's bundled path string, causing an infinite image reloading loop. | Replaced the imperative error handler with a declarative subcomponent (`ProductCardImage` / `ProductTableThumb`) with single-attempt fallback state and isolated React lifecycle management. |
| **3. Imperative DOM Mutation Causing Card State Leakage** | When an image failed, `onError` executed `e.currentTarget.style.display = 'none'` and `parent.appendChild(ph)`. Because React's virtual DOM reconciliation does not track direct style changes or imperatively appended DOM nodes, filter changes or re-renders left nodes hidden or displaying phantom placeholders, and cards retained previous products' images (such as the first product's VRF image). | Eliminated all imperative DOM manipulation. Images and fallback placeholders are now rendered conditionally in pure React JSX with state keyed to `[product.id, product.image]`. |
| **4. Inappropriate Fallback for Unrelated Products** | Fallback logic previously risked substituting the canonical local asset map or the first product's VRF image when an image was missing or failed. | Strictly restricted `localImageMap` lookups to the exact 8 canonical Blue Star product names. For any unknown, custom, or uploaded product, image failure transitions immediately to a neutral, visually consistent `Image unavailable` SVG placeholder. |

---

## 3. Detailed Audit of Verification Checks

### Check 1: Automated Unit Tests
- **Test File:** `tests/test_image_url_normalization.js`
- **Command:** `npm test` (`node tests/test_image_url_normalization.js`)
- **Status:** **PASSED (8/8 tests passed, 0 failures)**
- **Coverage:**
  1. `null`, `undefined`, empty string, and whitespace input handling (returns `''`).
  2. Absolute URLs (`http://`, `https://`, `data:`, `blob:`) pass through untouched.
  3. Legacy `/uploads/...` and `/api/uploads/...` paths normalize to `${apiBase}/uploads/...` with no duplicate `/api` prefix.
  4. Idempotent space encoding (`Blue Star` -> `Blue%20Star`) without double-encoding (`%2520`).
  5. Bundled `/assets/...` paths resolve against site origin without adding `/api`.
  6. Canonical 8 Blue Star products map to their bundled assets.
  7. Non-canonical CRM products (e.g. ID #21) never map to VRF or another product's image.
  8. Missing images for unknown products cleanly trigger the neutral fallback state.

### Check 2: Code Linting
- **Command:** `npm run lint` (`oxlint`)
- **Status:** **PASSED (0 errors, 130 pre-existing unused variable warnings)**
- **Verification:** No new syntax errors, linting violations, or regressions introduced.

### Check 3: Production Build
- **Command:** `npm run build` (`vite build`)
- **Status:** **PASSED (Exit code 0)**
- **Output Artifacts:**
  - `dist/index.html` (815 bytes) — Verified correct entry point referencing new hashed assets.
  - `dist/assets/index-BLe5cftk.js` (958.65 kB) — Verified production bundle containing updated URL logic and React subcomponents.
  - `dist/assets/index-BOYduAxH.css` (247.41 kB) — Verified complete stylesheet.
  - `dist/.htaccess` (369 bytes) — Verified rewrite rules included.
  - 83 total assets including brochure PDFs, images, and fonts.

### Check 4: Bundle Content & Secret Verification
- **Checks Performed:**
  - Hardcoded development URLs: Zero instances of `localhost:8000` or private development paths.
  - Production API Base: Compiled cleanly to `https://princeac.in/api`.
  - Secrets & Environment variables: No `.env` contents, API keys, or private tokens bundled.

### Check 5: Live API Compatibility Check
- **Endpoint Checked:** `https://princeac.in/api/products/list?active_only=1`
- **Status:** **VERIFIED**
  - Confirmed 9 active products returned (8 original Blue Star + Product #21 `Exercitationem iusto`).
  - Confirmed Product #21 returns image path `/uploads/products/images/5273f4d53c5740a0_Trinetra.png`.
  - Verified live URL `https://princeac.in/api/uploads/products/images/5273f4d53c5740a0_Trinetra.png` returns **HTTP 200 image/png** (29,088 bytes).
  - Confirmed that with our new bundle, Product #21 loads this image directly and never falls back to the VRF image.

### Check 6: Release Archive Integrity
- **Archive File:** `PrinceAC_Frontend_Production_Release.zip`
- **Integrity Check:** `zipfile.testzip()` returned `None` (Zero corrupted files, all 83 CRCs valid).
- **Archive Size:** 96,687,010 bytes (92.21 MB).
- **Archive SHA-256:** `2f12fc7f7905cf2cb40b70272919732a3af4c5c7119cd18d560b9c0b4cad1290`.
- **Root Layout:** Verified flat root layout. Extracting into `public_html` places `index.html` directly in `public_html`.

---

## 4. Summary of Files Changed

| File Path | Description of Changes |
| :--- | :--- |
| `src/services/api.js` | Updated `getApiAssetUrl()` to preserve `/api/uploads/...`, normalize `/uploads/...` to `${apiBase}/uploads/...`, prevent duplicate `/api` prefixes, safely resolve `/assets/...` against site origin, and idempotently encode spaces. |
| `src/components/ProductsPage.jsx` | Added declarative `ProductCardImage` subcomponent with isolated fallback and error state. Eliminated imperative `onError` DOM mutations (`style.display = 'none'` and `appendChild`). Removed unused variables. |
| `src/components/admin/ProductsModule.jsx` | Added declarative `ProductTableThumb` subcomponent for table view and `ModalImagePreview` for modal image editing. Eliminated imperative DOM mutations and looping error handlers. |
| `src/components/Navbar/Navbar.jsx` | Added `e.currentTarget.onerror = null` in brand logo fallback to prevent error event loops. |
| `src/components/admin/AdminSidebar.jsx` | Added `e.currentTarget.onerror = null` in brand logo fallback to prevent error event loops. |
| `package.json` | Added `"test": "node tests/test_image_url_normalization.js"` test script. |
| `tests/test_image_url_normalization.js` | Created focused automated regression test suite covering URL normalization, idempotent encoding, and product-to-image mapping isolation. |
| `public/.htaccess` | Frontend `.htaccess` with `/uploads/` rewrite rule and SPA fallback. |

---

## 5. Limitations & Notes for Deployment

1. **Client Browser Caching:** Because visitors' browsers cache previously downloaded JS bundles, users who recently visited `princeac.in` may retain `index-Cghrz62m.js` in cache until they perform a hard refresh (`Ctrl + Shift + R`) or until their cache header expires. The new HTML entry point (`index.html`) references the newly hashed file `index-BLe5cftk.js`, so new visitors or users upon fresh load will immediately fetch the updated code.
2. **MilesWeb mPanel API:** MilesWeb does not expose a public, unauthenticated CLI/API upload endpoint for shared cPanel accounts. Deployment must be carried out via mPanel File Manager GUI upload and extract, as detailed in `PrinceAC_MilesWeb_Deployment_Guide.md`.
3. **Database & Private Backend:** The frontend release is completely standalone and does not require modifying, migrating, or resetting the MySQL database or backend PHP files.
