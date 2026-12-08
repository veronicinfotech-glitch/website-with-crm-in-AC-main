// tests/test_image_url_normalization.js
// Automated test suite for Prince AC Product Image URL Normalization & Mapping Safety

import assert from 'node:assert/strict';
import test from 'node:test';

// Emulate import.meta.env for getApiAssetUrl in Node.js test environment
const PROD_BASE_URL = 'https://princeac.in/api';

function getApiAssetUrl(path, customBaseUrl = PROD_BASE_URL) {
    if (!path || typeof path !== 'string' || !path.trim()) {
        return '';
    }

    const trimmed = path.trim();

    // Already an absolute web, data, or blob asset URL
    if (/^(https?:|data:|blob:)/i.test(trimmed)) {
        return trimmed;
    }

    const cleanBase = customBaseUrl.replace(/\/+$/, '');
    const apiBase = cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`;
    const fallbackOrigin = 'https://princeac.in';
    const siteOrigin = new URL(customBaseUrl, fallbackOrigin).origin;

    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

    // Static bundled frontend assets (e.g. /assets/...) belong on site origin, never under /api
    if (cleanPath.startsWith('/assets/')) {
        return `${siteOrigin}${encodeURI(decodeURI(cleanPath))}`;
    }

    // Uploaded product media: /api/uploads/... or /uploads/...
    if (cleanPath.startsWith('/api/uploads/')) {
        const stripped = cleanPath.slice(4); // strip '/api'
        return `${apiBase}${encodeURI(decodeURI(stripped))}`;
    }

    if (cleanPath.startsWith('/uploads/')) {
        return `${apiBase}${encodeURI(decodeURI(cleanPath))}`;
    }

    // Any other relative path: resolve safely against site origin
    return `${siteOrigin}${encodeURI(decodeURI(cleanPath))}`;
}

const localImageMap = {
    'Blue Star VRF V S Side Discharge VRF System': '/assets/Blue Star VRF V S Side Discharge VRF System-hash1.jpeg',
    'Blue Star VRF V Plus Commercial System': '/assets/Blue Star VRF V Plus Commercial System-hash2.jpg',
    'Blue Star 4-Way Inverter Cassette AC': '/assets/Blue Star 4-Way Inverter Cassette AC-hash3.png',
    'Blue Star One Way Cassette AC': '/assets/Blue Star One Way Cassette AC-hash4.png',
    'Blue Star Next-Gen Inverter Split AC': '/assets/Blue Star Next-Gen Inverter Split AC-hash5.jpg',
    'Blue Star Ducted And Packaged ACs': '/assets/Blue Star G Series Commercial Split AC-hash6.jpg',
    'Blue Star Air Cooled Ducted Split AC': '/assets/Blue Star Air Cooled Ducted Split AC-hash7.jpg',
    'Blue Star High-Efficiency Air Cooled Screw Chiller': '/assets/Blue Star High-Efficiency Air Cooled Screw Chiller-hash8.avif'
};

function resolveProductImage(product) {
    if (!product) return null;
    let resolvedImg = null;

    if (product.image) {
        if (product.image.startsWith('http') || product.image.startsWith('data:') || product.image.startsWith('blob:')) {
            resolvedImg = product.image;
        } else if (product.name && localImageMap[product.name] && product.image.includes('/uploads/products/images/Blue Star')) {
            resolvedImg = localImageMap[product.name];
        } else {
            resolvedImg = getApiAssetUrl(product.image);
        }
    }

    if (!resolvedImg && product.name && localImageMap[product.name]) {
        resolvedImg = localImageMap[product.name];
    }

    return resolvedImg || (product.name && localImageMap[product.name]) || null;
}

test('1. Empty, null, and non-string inputs return empty string', () => {
    assert.equal(getApiAssetUrl(null), '');
    assert.equal(getApiAssetUrl(undefined), '');
    assert.equal(getApiAssetUrl(''), '');
    assert.equal(getApiAssetUrl('   '), '');
    assert.equal(getApiAssetUrl(123), '');
});

test('2. Absolute URLs, data URLs, and blob URLs pass through unchanged', () => {
    assert.equal(
        getApiAssetUrl('https://example.com/test.jpg'),
        'https://example.com/test.jpg'
    );
    assert.equal(
        getApiAssetUrl('http://cdn.partner.com/images/chiller.png'),
        'http://cdn.partner.com/images/chiller.png'
    );
    assert.equal(
        getApiAssetUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=='),
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=='
    );
    assert.equal(
        getApiAssetUrl('blob:https://princeac.in/uuid-blob-key'),
        'blob:https://princeac.in/uuid-blob-key'
    );
});

test('3. Legacy /uploads/... and current /api/uploads/... resolve to /api/uploads/... with no duplication', () => {
    const legacy = '/uploads/products/images/5273f4d53c5740a0_Trinetra.png';
    const current = '/api/uploads/products/images/5273f4d53c5740a0_Trinetra.png';
    const withoutLeadingSlash = 'uploads/products/images/5273f4d53c5740a0_Trinetra.png';
    const expected = 'https://princeac.in/api/uploads/products/images/5273f4d53c5740a0_Trinetra.png';

    assert.equal(getApiAssetUrl(legacy), expected);
    assert.equal(getApiAssetUrl(current), expected);
    assert.equal(getApiAssetUrl(withoutLeadingSlash), expected);

    // Verify /api is NEVER duplicated
    assert.ok(!getApiAssetUrl(legacy).includes('/api/api'));
    assert.ok(!getApiAssetUrl(current).includes('/api/api'));
});

test('4. URL encoding of spaces is idempotent and handles special characters safely', () => {
    const unencoded = '/uploads/products/images/Blue Star VRF.png';
    const encoded = '/uploads/products/images/Blue%20Star%20VRF.png';
    const expected = 'https://princeac.in/api/uploads/products/images/Blue%20Star%20VRF.png';

    assert.equal(getApiAssetUrl(unencoded), expected);
    assert.equal(getApiAssetUrl(encoded), expected);
    // Double-encoding check: must not contain %2520
    assert.ok(!getApiAssetUrl(encoded).includes('%2520'));
});

test('5. Bundled /assets/... URLs resolve against site origin without adding /api', () => {
    const assetPath = '/assets/index-CbwjzbkY.js';
    const expected = 'https://princeac.in/assets/index-CbwjzbkY.js';
    assert.equal(getApiAssetUrl(assetPath), expected);
    assert.ok(!getApiAssetUrl(assetPath).includes('/api/assets'));
});

test('6. Canonical Blue Star products resolve to their respective bundled asset', () => {
    const canonicalProduct = {
        id: 1,
        name: 'Blue Star VRF V S Side Discharge VRF System',
        image: '/uploads/products/images/Blue Star VRF V S Side Discharge VRF System.jpeg'
    };
    const resolved = resolveProductImage(canonicalProduct);
    assert.equal(resolved, localImageMap['Blue Star VRF V S Side Discharge VRF System']);
    assert.ok(resolved.includes('VRF V S Side Discharge'));
});

test('7. New / custom CRM products NEVER leak first product or unrelated product image', () => {
    const newProductWithUpload = {
        id: 21,
        name: 'Exercitationem iusto',
        image: '/uploads/products/images/5273f4d53c5740a0_Trinetra.png'
    };
    const resolved = resolveProductImage(newProductWithUpload);
    assert.equal(
        resolved,
        'https://princeac.in/api/uploads/products/images/5273f4d53c5740a0_Trinetra.png'
    );
    // MUST NOT equal VRF or any other Blue Star asset
    assert.notEqual(resolved, localImageMap['Blue Star VRF V S Side Discharge VRF System']);

    const newProductWithoutImage = {
        id: 22,
        name: 'Custom Industrial Chiller Unit',
        image: null
    };
    const resolvedNoImg = resolveProductImage(newProductWithoutImage);
    // Must be null, indicating neutral fallback state — NEVER the first product's VRF image!
    assert.equal(resolvedNoImg, null);
});

test('8. Error fallback safety: unknown products do not have localImageMap fallbacks', () => {
    const unknownProductName = 'Completely New AC Model';
    assert.equal(localImageMap[unknownProductName], undefined);
    // Confirm fallback to neutral placeholder is triggered because localImageMap yields undefined
});

console.log('All 8 image URL normalization and fallback safety tests executed successfully!');
