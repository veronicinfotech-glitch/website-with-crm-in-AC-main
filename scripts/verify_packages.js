import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const frontendZip = 'princeac-frontend-production-2026-10-27.zip';
const backendZip = 'princeac-backend-production-2026-10-27.zip';

console.log('=== VERIFYING FRONTEND ZIP ===');
const psFrontendCmd = `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::OpenRead('${frontendZip}').Entries | Select-Object FullName, Length | ConvertTo-Json -Depth 2"`;
const frontendEntriesJson = execSync(psFrontendCmd, { encoding: 'utf8' });
const frontendEntries = JSON.parse(frontendEntriesJson);

console.log(`Frontend Zip Total Entries: ${frontendEntries.length}`);
const frontendNames = frontendEntries.map(e => e.FullName);

// Check root files
console.log('index.html at root:', frontendNames.includes('index.html'));
console.log('.htaccess at root:', frontendNames.includes('.htaccess'));
console.log('assets/ present:', frontendNames.some(n => n.startsWith('assets/')));
console.log('images/ present:', frontendNames.some(n => n.startsWith('images/')));
console.log('Has backslashes:', frontendNames.some(n => n.includes('\\')));
console.log('Has .env:', frontendNames.some(n => n.toLowerCase().includes('.env')));
console.log('Has node_modules:', frontendNames.some(n => n.includes('node_modules')));
console.log('Has src/:', frontendNames.some(n => n.startsWith('src/')));
console.log('Has Backend/:', frontendNames.some(n => n.startsWith('Backend/')));

console.log('\n=== VERIFYING BACKEND ZIP ===');
const psBackendCmd = `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::OpenRead('${backendZip}').Entries | Select-Object FullName, Length | ConvertTo-Json -Depth 2"`;
const backendEntriesJson = execSync(psBackendCmd, { encoding: 'utf8' });
const backendEntries = JSON.parse(backendEntriesJson);

console.log(`Backend Zip Total Entries: ${backendEntries.length}`);
const backendNames = backendEntries.map(e => e.FullName);

console.log('index.php at root:', backendNames.includes('index.php'));
console.log('.htaccess at root:', backendNames.includes('.htaccess'));
console.log('.env.example at root:', backendNames.includes('.env.example'));
console.log('config/ present:', backendNames.some(n => n.startsWith('config/')));
console.log('controllers/ present:', backendNames.some(n => n.startsWith('controllers/')));
console.log('models/ present:', backendNames.some(n => n.startsWith('models/')));
console.log('routes/ present:', backendNames.some(n => n.startsWith('routes/')));
console.log('utils/ present:', backendNames.some(n => n.startsWith('utils/')));
console.log('middleware/ present:', backendNames.some(n => n.startsWith('middleware/')));
console.log('Has backslashes:', backendNames.some(n => n.includes('\\')));
console.log('Has real .env:', backendNames.some(n => n === '.env' || n.endsWith('/.env')));
console.log('Has uploads/:', backendNames.some(n => n.startsWith('uploads/')));
console.log('Has config.zip:', backendNames.includes('config.zip'));
console.log('Has test scripts:', backendNames.some(n => n.toLowerCase().includes('test_') || n.toLowerCase().includes('check_')));
console.log('Has node_modules:', backendNames.some(n => n.includes('node_modules')));

console.log('\nBackend Files List:');
backendNames.sort().forEach(n => console.log('  ' + n));

console.log('\nFrontend Files Sample / Structure:');
const rootFiles = frontendNames.filter(n => !n.includes('/'));
console.log('Root files in Frontend ZIP:', rootFiles);

const assetFiles = frontendNames.filter(n => n.startsWith('assets/'));
console.log(`Assets files in Frontend ZIP (${assetFiles.length} files):`);
assetFiles.forEach(n => console.log('  ' + n));

console.log('\n=== FILE INTEGRITY DETAILS ===');
function getDetails(file) {
  const stat = fs.statSync(file);
  const hash = execSync(`powershell -NoProfile -Command "(Get-FileHash -Path '${file}' -Algorithm SHA256).Hash.ToLower()"`, { encoding: 'utf8' }).trim();
  return {
    file,
    sizeBytes: stat.size,
    sizeMB: (stat.size / (1024 * 1024)).toFixed(2) + ' MB',
    sha256: hash
  };
}

console.log(JSON.stringify(getDetails(frontendZip), null, 2));
console.log(JSON.stringify(getDetails(backendZip), null, 2));

