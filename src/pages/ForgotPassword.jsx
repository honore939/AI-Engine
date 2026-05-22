function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, Copy, ExternalLink } from 'lucide-react';
import { API_BASE } from '../services/baseUrl';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function ForgotPassword() {
  var _useState = useState(''),
    _useState2 = _slicedToArray(_useState, 2),
    email = _useState2[0],
    setEmail = _useState2[1];
  var _useState3 = useState(false),
    _useState4 = _slicedToArray(_useState3, 2),
    loading = _useState4[0],
    setLoading = _useState4[1];
  var _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    sent = _useState6[0],
    setSent = _useState6[1];
  var _useState7 = useState(''),
    _useState8 = _slicedToArray(_useState7, 2),
    devToken = _useState8[0],
    setDevToken = _useState8[1];
  var _useState9 = useState(''),
    _useState0 = _slicedToArray(_useState9, 2),
    error = _useState0[0],
    setError = _useState0[1];
  var handleSubmit = /*#__PURE__*/function () {
    var _ref = _asyncToGenerator(function* (e) {
      e.preventDefault();
      if (!email) return;
      setLoading(true);
      setError('');
      try {
        var r = yield fetch("".concat(API_BASE, "/api/auth/forgot-password"), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email
          })
        });
        var data = yield r.json();
        setSent(true);
        if (data.devToken) setDevToken(data.devToken);
      } catch (_unused) {
        setError('Connection error. Make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    });
    return function handleSubmit(_x) {
      return _ref.apply(this, arguments);
    };
  }();
  function copyToken() {
    navigator.clipboard.writeText(devToken).catch(() => {});
  }
  if (sent) {
    var resetUrl = "".concat(window.location.origin, "/reset-password/").concat(devToken);
    return /*#__PURE__*/_jsx("div", {
      className: "min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4",
      children: /*#__PURE__*/_jsxs("div", {
        className: "max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center",
        children: [/*#__PURE__*/_jsx(CheckCircle, {
          className: "w-16 h-16 text-green-500 mx-auto mb-4"
        }), /*#__PURE__*/_jsx("h2", {
          className: "text-2xl font-bold text-gray-900 dark:text-white mb-2",
          children: "Request Sent!"
        }), /*#__PURE__*/_jsxs("p", {
          className: "text-gray-600 dark:text-gray-300 mb-4",
          children: ["If ", /*#__PURE__*/_jsx("strong", {
            children: email
          }), " is registered, a reset link was generated."]
        }), devToken && /*#__PURE__*/_jsxs("div", {
          className: "mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-600 rounded-xl text-left",
          children: [/*#__PURE__*/_jsx("p", {
            className: "text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-2",
            children: "\u26A0 Development Mode \u2014 Reset Link"
          }), /*#__PURE__*/_jsx("p", {
            className: "text-xs text-amber-600 dark:text-amber-300 mb-3",
            children: "No email server configured. Use this link to reset your password:"
          }), /*#__PURE__*/_jsxs("div", {
            className: "flex items-center gap-2 mb-3",
            children: [/*#__PURE__*/_jsx("code", {
              className: "flex-1 text-xs bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded px-2 py-1 text-gray-700 dark:text-gray-300 break-all",
              children: resetUrl
            }), /*#__PURE__*/_jsx("button", {
              onClick: copyToken,
              title: "Copy",
              className: "p-1 text-amber-600 hover:text-amber-800",
              children: /*#__PURE__*/_jsx(Copy, {
                className: "w-4 h-4"
              })
            })]
          }), /*#__PURE__*/_jsxs(Link, {
            to: "/reset-password/".concat(devToken),
            className: "flex items-center justify-center gap-2 w-full py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-lg transition-colors",
            children: [/*#__PURE__*/_jsx(ExternalLink, {
              className: "w-4 h-4"
            }), " Open Reset Page"]
          })]
        }), /*#__PURE__*/_jsxs(Link, {
          to: "/",
          className: "mt-6 text-primary-600 hover:underline flex items-center justify-center gap-2 text-sm",
          children: [/*#__PURE__*/_jsx(ArrowLeft, {
            className: "w-4 h-4"
          }), " Back to Login"]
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
          children: /*#__PURE__*/_jsx(Mail, {
            className: "w-8 h-8 text-primary-600 dark:text-primary-400"
          })
        }), /*#__PURE__*/_jsx("h2", {
          className: "text-2xl font-bold text-gray-900 dark:text-white",
          children: "Forgot Password?"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-500 dark:text-gray-400 mt-2 text-sm",
          children: "Enter your registered email and we'll generate a reset link."
        })]
      }), error && /*#__PURE__*/_jsx("div", {
        className: "mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm",
        children: error
      }), /*#__PURE__*/_jsxs("form", {
        onSubmit: handleSubmit,
        className: "space-y-5",
        children: [/*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("label", {
            htmlFor: "email",
            className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1",
            children: "Email Address"
          }), /*#__PURE__*/_jsx("input", {
            id: "email",
            type: "email",
            required: true,
            value: email,
            onChange: e => setEmail(e.target.value),
            className: "w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
            placeholder: "admin@optifinance.rw",
            autoComplete: "email"
          })]
        }), /*#__PURE__*/_jsx("button", {
          type: "submit",
          disabled: loading,
          className: "w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors",
          children: loading ? 'Generating link…' : 'Send Reset Link'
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