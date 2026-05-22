function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/**
 * src/services/api.ts
 * Centralized HTTP client for all backend calls.
 * Automatically attaches JWT, handles 401 → logout, and normalises errors.
 */
import { API_BASE as BASE_URL } from './baseUrl';

// ─── Types ────────────────────────────────────────────────────────────────────
// ─── Core fetch wrapper ───────────────────────────────────────────────────────
function request(_x, _x2, _x3) {
  return _request.apply(this, arguments);
} // ─── HTTP helpers ─────────────────────────────────────────────────────────────
function _request() {
  _request = _asyncToGenerator(function* (method, path, body) {
    var isForm = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : false;
    var token = localStorage.getItem('token');
    var headers = {};
    if (token) headers['Authorization'] = "Bearer ".concat(token);
    if (!isForm && body) headers['Content-Type'] = 'application/json';
    var res = yield fetch("".concat(BASE_URL).concat(path), {
      method,
      headers,
      body: isForm ? body : body ? JSON.stringify(body) : undefined
    });

    // Expire session only when an existing token is rejected on non-login routes.
    if (res.status === 401 && token && path !== '/api/auth/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
      throw new Error('Session expired. Please log in again.');
    }
    var json = yield res.json().catch(() => ({
      ok: false,
      message: 'Invalid server response'
    }));
    if (!res.ok) {
      throw new Error(json.message || "HTTP ".concat(res.status));
    }
    return json;
  });
  return _request.apply(this, arguments);
}
var _get = path => request('GET', path);
var post = (path, body) => request('POST', path, body);
var put = (path, body) => request('PUT', path, body);
var del = path => request('DELETE', path);
var form = (method, path, fd) => request(method, path, fd, true);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export var authApi = {
  login: d => post('/api/auth/login', d),
  register: fd => form('POST', '/api/auth/register', fd),
  me: () => _get('/api/auth/me'),
  logout: () => post('/api/auth/logout', {}),
  /** Request a password-reset link to be e-mailed */
  forgotPassword: email => post('/api/auth/forgot-password', {
    email
  }),
  /** Validate the reset token (used to show the reset form) */
  validateResetToken: token => _get("/api/auth/reset-password/".concat(token)),
  /** Submit new password with the reset token */
  resetPassword: (token, password) => post('/api/auth/reset-password', {
    token,
    password
  }),
  /** Change password when already logged in */
  changePassword: (currentPassword, newPassword) => post('/api/auth/change-password', {
    currentPassword,
    newPassword
  }),
  /** Update profile info (name, phone) and/or avatar */
  updateProfile: fd => form('PUT', '/api/auth/profile', fd)
};

// ─── Profile / avatar ─────────────────────────────────────────────────────────

export var profileApi = {
  update: fd => form('PUT', '/api/auth/profile', fd),
  uploadAvatar: file => {
    var fd = new FormData();
    fd.append('avatar', file);
    return form('PUT', '/api/auth/profile', fd);
  }
};

// ─── Products ─────────────────────────────────────────────────────────────────

export var productsApi = {
  list: () => _get('/api/products'),
  get: id => _get("/api/products/".concat(id)),
  create: fd => form('POST', '/api/products', fd),
  update: (id, fd) => form('PUT', "/api/products/".concat(id), fd),
  delete: id => del("/api/products/".concat(id))
};

// ─── Transactions ─────────────────────────────────────────────────────────────

export var transactionsApi = {
  list: () => _get('/api/transactions'),
  create: d => post('/api/transactions', d),
  delete: id => del("/api/transactions/".concat(id))
};

// ─── Expenses ─────────────────────────────────────────────────────────────────

export var expensesApi = {
  list: () => _get('/api/expenses'),
  create: fd => form('POST', '/api/expenses', fd),
  update: (id, d) => put("/api/expenses/".concat(id), d),
  delete: id => del("/api/expenses/".concat(id))
};

// ─── Analytics ────────────────────────────────────────────────────────────────

export var analyticsApi = {
  summary: () => _get('/api/analytics/summary'),
  forecast: () => _get('/api/analytics/forecast'),
  health: () => _get('/api/analytics/health'),
  chainRecords: () => _get('/api/analytics/chain/records'),
  chainCount: () => _get('/api/analytics/chain/count')
};

// ─── System config ────────────────────────────────────────────────────────────

export var configApi = {
  get: () => _get('/api/config'),
  update: d => put('/api/config', d),
  uploadLogo: file => {
    var fd = new FormData();
    fd.append('logo', file);
    return form('POST', '/api/config/logo', fd);
  }
};

// ─── Sales (new backend) ──────────────────────────────────────────────────────

export var salesApi = {
  list: params => {
    var qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return _get("/api/sales".concat(qs));
  },
  get: id => _get("/api/sales/".concat(id)),
  create: d => post('/api/sales', d),
  summary: () => _get('/api/sales/summary'),
  sync: ops => post('/api/sales/sync', {
    operations: ops
  })
};

// ─── Reports (new backend) ────────────────────────────────────────────────────

export var reportsApi = {
  dashboard: () => _get('/api/reports/dashboard'),
  aiAnalysis: () => _get('/api/reports/ai-analysis'),
  incomeStatement: (year, month) => {
    var qs = new URLSearchParams();
    if (year) qs.set('year', String(year));
    if (month) qs.set('month', String(month));
    return _get("/api/reports/income-statement?".concat(qs.toString()));
  },
  blockchainAudit: () => _get('/api/reports/blockchain-audit'),
  sendWhatsApp: () => post('/api/reports/send-whatsapp', {})
};