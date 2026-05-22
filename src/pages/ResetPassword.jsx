function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle, XCircle, Eye, EyeOff } from 'lucide-react';
import { API_BASE } from '../services/baseUrl';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function ResetPassword() {
  var _useParams = useParams(),
    token = _useParams.token;
  var navigate = useNavigate();
  var _useState = useState('validating'),
    _useState2 = _slicedToArray(_useState, 2),
    status = _useState2[0],
    setStatus = _useState2[1];
  var _useState3 = useState(''),
    _useState4 = _slicedToArray(_useState3, 2),
    password = _useState4[0],
    setPassword = _useState4[1];
  var _useState5 = useState(''),
    _useState6 = _slicedToArray(_useState5, 2),
    confirm = _useState6[0],
    setConfirm = _useState6[1];
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    showPw = _useState8[0],
    setShowPw = _useState8[1];
  var _useState9 = useState(false),
    _useState0 = _slicedToArray(_useState9, 2),
    loading = _useState0[0],
    setLoading = _useState0[1];
  var _useState1 = useState(false),
    _useState10 = _slicedToArray(_useState1, 2),
    success = _useState10[0],
    setSuccess = _useState10[1];
  var _useState11 = useState(''),
    _useState12 = _slicedToArray(_useState11, 2),
    error = _useState12[0],
    setError = _useState12[1];
  useEffect(() => {
    if (!token) {
      setStatus('invalid');
      return;
    }
    fetch("".concat(API_BASE, "/api/auth/reset-password/").concat(token)).then(r => r.json()).then(d => setStatus(d.ok ? 'valid' : 'invalid')).catch(() => setStatus('invalid'));
  }, [token]);
  var handleSubmit = /*#__PURE__*/function () {
    var _ref = _asyncToGenerator(function* (e) {
      e.preventDefault();
      setError('');
      if (password !== confirm) return setError('Passwords do not match.');
      if (password.length < 8) return setError('Password must be at least 8 characters.');
      if (!token) return;
      setLoading(true);
      try {
        var r = yield fetch("".concat(API_BASE, "/api/auth/reset-password"), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            token,
            password
          })
        });
        var data = yield r.json();
        if (!r.ok) throw new Error(data.message || 'Reset failed.');
        setSuccess(true);
        setTimeout(() => navigate('/'), 3000);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    });
    return function handleSubmit(_x) {
      return _ref.apply(this, arguments);
    };
  }();
  if (status === 'validating') {
    return /*#__PURE__*/_jsx("div", {
      className: "min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900",
      children: /*#__PURE__*/_jsxs("div", {
        className: "text-center",
        children: [/*#__PURE__*/_jsx("div", {
          className: "w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-500 dark:text-gray-400",
          children: "Validating reset link\u2026"
        })]
      })
    });
  }
  if (status === 'invalid') {
    return /*#__PURE__*/_jsx("div", {
      className: "min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4",
      children: /*#__PURE__*/_jsxs("div", {
        className: "max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center",
        children: [/*#__PURE__*/_jsx(XCircle, {
          className: "w-16 h-16 text-red-500 mx-auto mb-4"
        }), /*#__PURE__*/_jsx("h2", {
          className: "text-2xl font-bold text-gray-900 dark:text-white mb-2",
          children: "Link Expired"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-600 dark:text-gray-300 mb-6",
          children: "This password reset link is invalid or has expired (links expire after 1 hour)."
        }), /*#__PURE__*/_jsx(Link, {
          to: "/forgot-password",
          className: "inline-block px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-colors",
          children: "Request a new link"
        }), /*#__PURE__*/_jsx("div", {
          className: "mt-4",
          children: /*#__PURE__*/_jsxs(Link, {
            to: "/",
            className: "text-sm text-gray-500 hover:underline flex items-center justify-center gap-1",
            children: [/*#__PURE__*/_jsx(ArrowLeft, {
              className: "w-3 h-3"
            }), " Back to Login"]
          })
        })]
      })
    });
  }
  if (success) {
    return /*#__PURE__*/_jsx("div", {
      className: "min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4",
      children: /*#__PURE__*/_jsxs("div", {
        className: "max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center",
        children: [/*#__PURE__*/_jsx(CheckCircle, {
          className: "w-16 h-16 text-green-500 mx-auto mb-4"
        }), /*#__PURE__*/_jsx("h2", {
          className: "text-2xl font-bold text-gray-900 dark:text-white mb-2",
          children: "Password Reset Successfully!"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-600 dark:text-gray-300",
          children: "You can now sign in with your new password. Redirecting\u2026"
        }), /*#__PURE__*/_jsx(Link, {
          to: "/",
          className: "mt-4 inline-block text-primary-600 hover:underline text-sm",
          children: "Go to Login now"
        })]
      })
    });
  }
  return /*#__PURE__*/_jsx("div", {
    className: "min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4",
    children: /*#__PURE__*/_jsxs("div", {
      className: "max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "text-center mb-8",
        children: [/*#__PURE__*/_jsx("div", {
          className: "w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4",
          children: /*#__PURE__*/_jsx(Lock, {
            className: "w-8 h-8 text-primary-600 dark:text-primary-400"
          })
        }), /*#__PURE__*/_jsx("h2", {
          className: "text-2xl font-bold text-gray-900 dark:text-white",
          children: "Set New Password"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-500 dark:text-gray-400 mt-2 text-sm",
          children: "Choose a strong password of at least 8 characters."
        })]
      }), error && /*#__PURE__*/_jsx("div", {
        className: "mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm",
        children: error
      }), /*#__PURE__*/_jsxs("form", {
        onSubmit: handleSubmit,
        className: "space-y-5",
        children: [/*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("label", {
            className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1",
            children: "New Password"
          }), /*#__PURE__*/_jsxs("div", {
            className: "relative",
            children: [/*#__PURE__*/_jsx("input", {
              type: showPw ? 'text' : 'password',
              required: true,
              minLength: 8,
              value: password,
              onChange: e => setPassword(e.target.value),
              className: "w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
              placeholder: "Min. 8 characters",
              autoComplete: "new-password"
            }), /*#__PURE__*/_jsx("button", {
              type: "button",
              onClick: () => setShowPw(p => !p),
              className: "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600",
              children: showPw ? /*#__PURE__*/_jsx(EyeOff, {
                className: "h-5 w-5"
              }) : /*#__PURE__*/_jsx(Eye, {
                className: "h-5 w-5"
              })
            })]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("label", {
            className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1",
            children: "Confirm New Password"
          }), /*#__PURE__*/_jsx("input", {
            type: "password",
            required: true,
            value: confirm,
            onChange: e => setConfirm(e.target.value),
            className: "w-full px-4 py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ".concat(confirm && confirm !== password ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'),
            placeholder: "Repeat new password",
            autoComplete: "new-password"
          }), confirm && confirm !== password && /*#__PURE__*/_jsx("p", {
            className: "text-xs text-red-500 mt-1",
            children: "Passwords do not match"
          })]
        }), /*#__PURE__*/_jsx("button", {
          type: "submit",
          disabled: loading || Boolean(confirm && confirm !== password),
          className: "w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors",
          children: loading ? 'Resetting…' : 'Reset Password'
        })]
      }), /*#__PURE__*/_jsx("div", {
        className: "mt-6 text-center",
        children: /*#__PURE__*/_jsxs(Link, {
          to: "/",
          className: "text-sm text-primary-600 hover:underline flex items-center justify-center gap-2",
          children: [/*#__PURE__*/_jsx(ArrowLeft, {
            className: "w-4 h-4"
          }), " Back to Login"]
        })
      })]
    })
  });
}