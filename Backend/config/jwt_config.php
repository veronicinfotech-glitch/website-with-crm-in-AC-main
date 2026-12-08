<?php
/**
 * JWT Configuration
 * Prince AC Backend
 */

$jwtSecret = getenv('JWT_SECRET_KEY') ?: ($_ENV['JWT_SECRET_KEY'] ?? 'CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_KEY_1234567890');
$jwtAlgo = getenv('JWT_ALGO') ?: ($_ENV['JWT_ALGO'] ?? 'HS256');
$jwtIssuer = getenv('JWT_ISSUER') ?: ($_ENV['JWT_ISSUER'] ?? 'princeac.com');
$jwtExpiry = getenv('JWT_EXPIRY_SECONDS') ? (int)getenv('JWT_EXPIRY_SECONDS') : (isset($_ENV['JWT_EXPIRY_SECONDS']) ? (int)$_ENV['JWT_EXPIRY_SECONDS'] : 604800);

if (!defined('JWT_SECRET_KEY')) {
    define('JWT_SECRET_KEY', $jwtSecret);
}
if (!defined('JWT_ALGO')) {
    define('JWT_ALGO', $jwtAlgo);
}
if (!defined('JWT_ISSUER')) {
    define('JWT_ISSUER', $jwtIssuer);
}
if (!defined('JWT_EXPIRY_SECONDS')) {
    define('JWT_EXPIRY_SECONDS', $jwtExpiry);
}
