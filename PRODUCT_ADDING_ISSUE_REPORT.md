# Product creation issue report

## Cause

`ProductController::normalizeProductData()` validated uploaded image and PDF paths with a regular expression delimited by `#`, while the character class also contained a literal `#`. PHP treated that character as the closing delimiter, making `preg_match()` fail and rejecting valid upload paths with HTTP 422. Products without media therefore worked.

## Fix

Changed the regular-expression delimiter to `~`, preserving the accepted upload-path validation while allowing `#` in the filename character class.

## Verification

- PHP syntax check passed.
- Image and PDF upload-path validation both passed.
- Authenticated image upload, PDF upload, and product creation all passed end to end.
- Removed the temporary product and both uploaded test files after verification.
- Local product catalogue returned to its original 9 products.

The prior public-host HTTP/HTTPS connectivity checks were separate observations and did not explain the reported `localhost:8000` HTTP 422.
