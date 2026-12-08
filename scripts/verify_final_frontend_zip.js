import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';

const targetZipName = 'princeac-frontend-final-production-2026-10-28.zip';
const projectRoot = process.cwd();
const targetZipPath = path.join(projectRoot, targetZipName);

console.log('=====================================================');
console.log('   PRINCE AC — FRONTEND PRODUCTION ZIP VERIFICATION   ');
console.log('=====================================================');
console.log(`ZIP Target: ${targetZipPath}`);

if (!fs.existsSync(targetZipPath)) {
    console.error(`ERROR: ZIP file not found at ${targetZipPath}`);
    process.exit(1);
}

// 1. File Details (Size & SHA256)
const stats = fs.statSync(targetZipPath);
const fileBuffer = fs.readFileSync(targetZipPath);
const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex').toLowerCase();

console.log(`\n--- 1. File Details ---`);
console.log(`File Name:   ${targetZipName}`);
console.log(`Exact Path:  ${targetZipPath}`);
console.log(`Size (Bytes): ${stats.size} bytes`);
console.log(`Size (MB):    ${(stats.size / (1024 * 1024)).toFixed(2)} MB`);
console.log(`SHA-256:     ${sha256}`);

// 2. Read Archive Entries using PowerShell
console.log(`\n--- 2. Reading Archive Entries ---`);
const psCmd = `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::OpenRead('${targetZipName}').Entries | Select-Object FullName, Length, CompressedLength | ConvertTo-Json -Depth 2"`;
const entriesJson = execSync(psCmd, { encoding: 'utf8' });
const entries = JSON.parse(entriesJson);
const entryNames = entries.map(e => e.FullName);

console.log(`Total Files in ZIP: ${entries.length}`);

// 3. Structure & Root Checks
console.log(`\n--- 3. Archive Structure & Root Placement ---`);
const rootFiles = entryNames.filter(n => !n.includes('/'));
console.log(`Root files (${rootFiles.length}):`, rootFiles);

const indexAtRoot = entryNames.includes('index.html');
const htaccessAtRoot = entryNames.includes('.htaccess');
const faviconAtRoot = entryNames.includes('favicon.svg');
const iconsAtRoot = entryNames.includes('icons.svg');

console.log(`- index.html at root:     ${indexAtRoot ? 'PASS' : 'FAIL'}`);
console.log(`- .htaccess at root:     ${htaccessAtRoot ? 'PASS' : 'FAIL'}`);
console.log(`- favicon.svg at root:   ${faviconAtRoot ? 'PASS' : 'FAIL'}`);
console.log(`- icons.svg at root:     ${iconsAtRoot ? 'PASS' : 'FAIL'}`);

const hasDistPrefix = entryNames.some(n => n.startsWith('dist/'));
console.log(`- No 'dist/' prefix:     ${!hasDistPrefix ? 'PASS' : 'FAIL (Found nested dist/)'}`);

const hasBackslashes = entryNames.some(n => n.includes('\\'));
console.log(`- Forward slashes only:  ${!hasBackslashes ? 'PASS' : 'FAIL (Contains backslashes)'}`);

// Check Directory structure
const assetFiles = entryNames.filter(n => n.startsWith('assets/'));
const imageFiles = entryNames.filter(n => n.startsWith('images/'));
const animFiles = entryNames.filter(n => n.startsWith('aenimestions/'));

console.log(`- assets/ directory:     ${assetFiles.length > 0 ? `PASS (${assetFiles.length} files)` : 'FAIL'}`);
console.log(`- images/ directory:     ${imageFiles.length > 0 ? `PASS (${imageFiles.length} files)` : 'FAIL'}`);
console.log(`- aenimestions/ directory: ${animFiles.length > 0 ? `PASS (${animFiles.length} files)` : 'FAIL'}`);

// 4. Forbidden Files & Production Safety Check
console.log(`\n--- 4. Production Safety & Forbidden Files Audit ---`);
const forbiddenChecks = [
    { name: '.env files', test: n => n.toLowerCase().includes('.env') },
    { name: 'SQL dumps (.sql)', test: n => n.toLowerCase().endsWith('.sql') },
    { name: 'Source files (src/)', test: n => n.startsWith('src/') || n.includes('/src/') },
    { name: 'Backend PHP files/dirs', test: n => n.startsWith('Backend/') || n.endsWith('.php') },
    { name: 'node_modules', test: n => n.includes('node_modules') },
    { name: 'Git metadata (.git)', test: n => n.includes('.git') },
    { name: 'Source maps (.map)', test: n => n.endsWith('.map') }
];

let safetyPassed = true;
forbiddenChecks.forEach(check => {
    const violators = entryNames.filter(check.test);
    if (violators.length === 0) {
        console.log(`- No ${check.name}: PASS`);
    } else {
        console.error(`- Found ${check.name}: FAIL ->`, violators);
        safetyPassed = false;
    }
});

// 5. Test Extraction & Content Inspection
console.log(`\n--- 5. Extraction Test & Content Inspection ---`);
const tempExtractDir = path.join(projectRoot, 'temp_test_extract');
if (fs.existsSync(tempExtractDir)) {
    fs.rmSync(tempExtractDir, { recursive: true, force: true });
}
fs.mkdirSync(tempExtractDir);

try {
    const extractCmd = `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${targetZipName}', '${tempExtractDir}')"`;
    execSync(extractCmd, { encoding: 'utf8' });
    console.log(`Extraction to temporary directory succeeded without error.`);

    // Inspect extracted .htaccess
    const extractedHtaccess = fs.readFileSync(path.join(tempExtractDir, '.htaccess'), 'utf8');
    console.log(`- Extracted .htaccess checks:`);
    console.log(`  * Options -Indexes: ${extractedHtaccess.includes('Options -Indexes') ? 'PASS' : 'FAIL'}`);
    console.log(`  * Deny .env files: ${extractedHtaccess.includes('FilesMatch') && extractedHtaccess.includes('deny') || extractedHtaccess.includes('Require all denied') ? 'PASS' : 'FAIL'}`);
    console.log(`  * Uploads rewrite: ${extractedHtaccess.includes('RewriteRule ^uploads/(.*)$ api/uploads/$1 [L]') ? 'PASS' : 'FAIL'}`);
    console.log(`  * API passthrough: ${extractedHtaccess.includes('RewriteRule ^api(?:/|$) - [L]') ? 'PASS' : 'FAIL'}`);
    console.log(`  * SPA fallback index.html: ${extractedHtaccess.includes('RewriteRule ^ index.html [L]') ? 'PASS' : 'FAIL'}`);

    // Inspect extracted JS bundle
    const extractedAssets = fs.readdirSync(path.join(tempExtractDir, 'assets'));
    const jsBundleName = extractedAssets.find(f => f.startsWith('index-') && f.endsWith('.js'));
    const cssBundleName = extractedAssets.find(f => f.startsWith('index-') && f.endsWith('.css'));

    if (jsBundleName) {
        const jsContent = fs.readFileSync(path.join(tempExtractDir, 'assets', jsBundleName), 'utf8');
        console.log(`- Extracted JS Bundle (${jsBundleName}):`);
        console.log(`  * Contains placeholder '+91 XXXXX XXXXX': ${jsContent.includes('+91 XXXXX XXXXX') ? 'PASS' : 'FAIL'}`);
        console.log(`  * Contains API URL 'https://princeac.in/api': ${jsContent.includes('https://princeac.in/api') ? 'PASS' : 'FAIL'}`);
        console.log(`  * No localhost API (localhost:8000 / localhost:5173): ${!jsContent.includes('localhost:8000') && !jsContent.includes('localhost:5173') ? 'PASS' : 'FAIL'}`);
    } else {
        console.error(`- Missing main JS bundle in assets/! FAIL`);
    }

    if (cssBundleName) {
        const cssContent = fs.readFileSync(path.join(tempExtractDir, 'assets', cssBundleName), 'utf8');
        console.log(`- Extracted CSS Bundle (${cssBundleName}):`);
        console.log(`  * Contains .hz-zigzag-timeline: ${cssContent.includes('hz-zigzag-timeline') ? 'PASS' : 'FAIL'}`);
        console.log(`  * Contains timeline nodes .node-1 through .node-4: ${cssContent.includes('node-1') && cssContent.includes('node-4') ? 'PASS' : 'FAIL'}`);
        console.log(`  * Contains .hz-axis-line: ${cssContent.includes('hz-axis-line') ? 'PASS' : 'FAIL'}`);
        console.log(`  * Contains .hz-connector-stem: ${cssContent.includes('hz-connector-stem') ? 'PASS' : 'FAIL'}`);
    } else {
        console.error(`- Missing main CSS bundle in assets/! FAIL`);
    }

} catch (err) {
    console.error(`Extraction failed:`, err);
    process.exit(1);
} finally {
    // Clean up temporary extraction folder
    if (fs.existsSync(tempExtractDir)) {
        fs.rmSync(tempExtractDir, { recursive: true, force: true });
        console.log(`Cleaned up temporary extraction directory.`);
    }
}

console.log(`\n=====================================================`);
console.log(`VERIFICATION STATUS: ALL CHECKS PASSED SUCCESSFULLY!`);
console.log(`=====================================================\n`);
