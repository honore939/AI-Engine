const configuredApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const directDevApiUrl = (import.meta.env.VITE_DIRECT_API_URL || 'http://localhost:5001').trim().replace(/\/+$/, '');

function isViteProxyContext() {
	if (typeof window === 'undefined') return false;
	const { hostname, port, protocol } = window.location;
	const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
	const isDevPort = port === '5173' || port === '5174';
	return isLocalHost && isDevPort && (protocol === 'http:' || protocol === 'https:');
}

function needsDirectBackendUrl() {
	if (typeof window === 'undefined') return false;
	const { protocol, hostname, port } = window.location;

	// Capacitor / local webview does not use Vite proxy, so use backend URL directly.
	if (protocol === 'capacitor:' || protocol === 'ionic:' || protocol === 'file:') return true;

	// localhost without Vite dev server port is usually mobile/webview runtime.
	return hostname === 'localhost' && !port;
}

function resolveApiBase() {
	if (configuredApiUrl) return configuredApiUrl;
	if (isViteProxyContext()) return '';
	if (needsDirectBackendUrl()) return directDevApiUrl;

	// Default to relative paths so production reverse proxies can route /api.
	return '';
}

export const API_BASE = resolveApiBase();