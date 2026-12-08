// API Helper for Prince AC Admin + ERP + CRM Backend

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export function getApiAssetUrl(path) {
    if (!path || typeof path !== 'string' || !path.trim()) {
        return '';
    }

    const trimmed = path.trim();

    // Already an absolute web, data, or blob asset URL
    if (/^(https?:|data:|blob:)/i.test(trimmed)) {
        return trimmed;
    }

    const cleanBase = BASE_URL.replace(/\/+$/, '');
    const apiBase = cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`;
    const fallbackOrigin = typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://princeac.in';
    const siteOrigin = new URL(BASE_URL, fallbackOrigin).origin;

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

/**
 * Fetch wrapper for making authenticated API requests
 * @param {string} endpoint - API route (e.g. '/dashboard/stats' or 'dashboard/stats')
 * @param {Object} options - fetch options (method, body, headers, etc.)
 */
export async function fetchApi(endpoint, options = {}) {
    const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${BASE_URL}${formattedEndpoint}`;

    const token = localStorage.getItem('prince_ac_admin_token') || localStorage.getItem('prince_ac_user_token');

    const isFormData = options.body instanceof FormData;
    const headers = {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...options.headers,
    };

    const hasAuthorizationHeader = Object.keys(headers)
        .some((header) => header.toLowerCase() === 'authorization');

    if (token && !hasAuthorizationHeader) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers,
    };

    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
        config.body = JSON.stringify(options.body);
    }

    try {
        const response = await fetch(url, config);

        // Handle HTTP Statuses
        if (response.status === 401) {
            let errorJson = null;
            try {
                errorJson = await response.json();
            } catch {
                // ignore
            }

            const isAuthRoute = endpoint.includes('/auth/');
            if (!isAuthRoute) {
                localStorage.removeItem('prince_ac_admin_token');
                localStorage.removeItem('prince_ac_admin_user');
                window.dispatchEvent(new Event('unauthorized_admin_access'));
            }

            return {
                success: false,
                message: errorJson?.message || (isAuthRoute ? 'Invalid email or password.' : 'Session expired or invalid credentials. Please log in again.'),
                data: null,
                status: 401,
            };
        }

        if (response.status === 403) {
            return {
                success: false,
                message: 'Access Denied: You do not have permission to perform this action.',
                data: null,
                status: 403,
            };
        }

        const json = await response.json();

        // Standardize response format: { success, message, data }
        return {
            success: json.success ?? response.ok,
            message: json.message || (response.ok ? 'Success' : 'Request failed'),
            data: json.data !== undefined ? json.data : json,
            status: response.status,
        };
    } catch (error) {
        console.error(`API Error [${endpoint}]:`, error);
        return {
            success: false,
            message: error.message || 'Unable to connect to backend server. Please check connection.',
            data: null,
            status: 500,
        };
    }
}

export const api = {
    get: (endpoint, options = {}) => fetchApi(endpoint, { method: 'GET', ...options }),
    post: (endpoint, body, options = {}) => fetchApi(endpoint, { method: 'POST', body, ...options }),
    put: (endpoint, body, options = {}) => fetchApi(endpoint, { method: 'PUT', body, ...options }),
    delete: (endpoint, options = {}) => fetchApi(endpoint, { method: 'DELETE', ...options }),
};

export default api;
