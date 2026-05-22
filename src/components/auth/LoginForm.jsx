function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, KeyRound, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE } from '../../services/baseUrl';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
export default function LoginForm(_ref) {
  var onSwitchToRegister = _ref.onSwitchToRegister;
  var _useAuth = useAuth(),
    kwinjira = _useAuth.kwinjira,
    birakora = _useAuth.birakora;
  var _useState = useState(''),
    _useState2 = _slicedToArray(_useState, 2),
    email = _useState2[0],
    setEmail = _useState2[1];
  var _useState3 = useState(''),
    _useState4 = _slicedToArray(_useState3, 2),
    password = _useState4[0],
    setPassword = _useState4[1];
  var _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    showPw = _useState6[0],
    setShowPw = _useState6[1];
  var _useState7 = useState(''),
    _useState8 = _slicedToArray(_useState7, 2),
    error = _useState8[0],
    setError = _useState8[1];

  // Pending verification state
  var _useState9 = useState(false),
    _useState0 = _slicedToArray(_useState9, 2),
    pending = _useState0[0],
    setPending = _useState0[1];
  var _useState1 = useState(null),
    _useState10 = _slicedToArray(_useState1, 2),
    pendingUserId = _useState10[0],
    setPendingUserId = _useState10[1];
  var _useState11 = useState(''),
    _useState12 = _slicedToArray(_useState11, 2),
    code = _useState12[0],
    setCode = _useState12[1];
  var _useState13 = useState(false),
    _useState14 = _slicedToArray(_useState13, 2),
    verifying = _useState14[0],
    setVerifying = _useState14[1];
  var _useState15 = useState(''),
    _useState16 = _slicedToArray(_useState15, 2),
    verifyError = _useState16[0],
    setVerifyError = _useState16[1];
  function handleLogin(_x) {
    return _handleLogin.apply(this, arguments);
  }
  function _handleLogin() {
    _handleLogin = _asyncToGenerator(function* (e) {
      e.preventDefault();
      setError('');
      var ok = yield kwinjira({
        email,
        ijambobanga: password
      });
      if (!ok) {
        // Check if it was a pending-verification error
        try {
          var r = yield fetch("".concat(API_BASE, "/api/auth/login"), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              email,
              password
            })
          });
          var data = yield r.json();
          if (data.pending) {
            setPendingUserId(data.userId);
            setPending(true);
            setError('');
            return;
          }
          setError(data.message || 'Login failed. Check your email and password.');
        } catch (_unused) {
          setError('Connection error. Is the backend running?');
        }
      }
    });
    return _handleLogin.apply(this, arguments);
  }
  function handleVerify(_x2) {
    return _handleVerify.apply(this, arguments);
  }
  function _handleVerify() {
    _handleVerify = _asyncToGenerator(function* (e) {
      e.preventDefault();
      setVerifyError('');
      if (code.length !== 4) return setVerifyError('Enter the 4-digit code.');
      setVerifying(true);
      try {
        var r = yield fetch("".concat(API_BASE, "/api/auth/verify-code"), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: pendingUserId,
            code
          })
        });
        var data = yield r.json();
        if (!r.ok) throw new Error(data.message || 'Verification failed.');
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.reload();
      } catch (err) {
        setVerifyError(err.message);
      } finally {
        setVerifying(false);
      }
    });
    return _handleVerify.apply(this, arguments);
  }
  if (pending) {
    return /*#__PURE__*/_jsxs("div", {
      className: "w-full max-w-md space-y-6",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "text-center",
        children: [/*#__PURE__*/_jsx("div", {
          className: "w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4",
          children: /*#__PURE__*/_jsx(KeyRound, {
            className: "w-8 h-8 text-primary-600"
          })
        }), /*#__PURE__*/_jsx("h2", {
          className: "text-2xl font-bold text-gray-900 dark:text-white",
          children: "Account Pending"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-500 dark:text-gray-400 mt-2 text-sm",
          children: "Your account is awaiting approval. Enter the 4-digit code your admin received via WhatsApp."
        })]
      }), verifyError && /*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm",
        children: [/*#__PURE__*/_jsx(AlertTriangle, {
          className: "h-4 w-4 flex-shrink-0"
        }), " ", verifyError]
      }), /*#__PURE__*/_jsxs("form", {
        onSubmit: handleVerify,
        className: "space-y-4",
        children: [/*#__PURE__*/_jsx("input", {
          maxLength: 4,
          value: code,
          onChange: e => setCode(e.target.value.replace(/\D/g, '')),
          placeholder: "_ _ _ _",
          className: "w-full text-center text-3xl font-bold tracking-widest px-4 py-4 border-2 border-primary-300 rounded-xl focus:outline-none focus:border-primary-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        }), /*#__PURE__*/_jsx("button", {
          type: "submit",
          className: "w-full py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors",
          children: verifying ? 'Verifying...' : 'Verify & Enter'
        }), /*#__PURE__*/_jsx("button", {
          type: "button",
          onClick: () => setPending(false),
          className: "w-full text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300",
          children: "\u2190 Back to login"
        })]
      })]
    });
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "w-full max-w-md space-y-6",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "text-center",
      children: [/*#__PURE__*/_jsx("div", {
        className: "inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4",
        children: /*#__PURE__*/_jsx("span", {
          className: "text-white font-black text-xl",
          children: "OF"
        })
      }), /*#__PURE__*/_jsx("h2", {
        className: "text-2xl font-bold text-gray-900 dark:text-white",
        children: "Welcome to OptiFinance"
      }), /*#__PURE__*/_jsx("p", {
        className: "text-gray-500 dark:text-gray-400 mt-1 text-sm",
        children: "Sign in to your business account"
      })]
    }), error && /*#__PURE__*/_jsxs("div", {
      className: "flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm",
      children: [/*#__PURE__*/_jsx(AlertTriangle, {
        className: "h-4 w-4 flex-shrink-0"
      }), " ", error]
    }), /*#__PURE__*/_jsxs("form", {
      onSubmit: handleLogin,
      className: "space-y-4",
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("label", {
          className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1",
          children: "Email Address"
        }), /*#__PURE__*/_jsx("input", {
          type: "email",
          required: true,
          value: email,
          onChange: e => setEmail(e.target.value),
          placeholder: "admin@optifinance.rw",
          className: "w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
          autoComplete: "email"
        })]
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsxs("div", {
          className: "flex justify-between items-center mb-1",
          children: [/*#__PURE__*/_jsx("label", {
            className: "text-sm font-medium text-gray-700 dark:text-gray-300",
            children: "Password"
          }), /*#__PURE__*/_jsx(Link, {
            to: "/forgot-password",
            className: "text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium",
            children: "Forgot password?"
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "relative",
          children: [/*#__PURE__*/_jsx("input", {
            type: showPw ? 'text' : 'password',
            required: true,
            value: password,
            onChange: e => setPassword(e.target.value),
            placeholder: "Enter your password",
            className: "w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
            autoComplete: "current-password"
          }), /*#__PURE__*/_jsx("button", {
            type: "button",
            onClick: () => setShowPw(p => !p),
            className: "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300",
            children: showPw ? /*#__PURE__*/_jsx(EyeOff, {
              className: "h-5 w-5"
            }) : /*#__PURE__*/_jsx(Eye, {
              className: "h-5 w-5"
            })
          })]
        })]
      }), /*#__PURE__*/_jsx("button", {
        type: "submit",
        className: "w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors",
        children: birakora ? /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx("div", {
            className: "w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
          }), " Signing in..."]
        }) : /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx(LogIn, {
            className: "h-4 w-4"
          }), " Sign In"]
        })
      })]
    }), /*#__PURE__*/_jsx("div", {
      className: "text-center pt-2 border-t border-gray-100 dark:border-gray-700",
      children: /*#__PURE__*/_jsxs("p", {
        className: "text-sm text-gray-500 dark:text-gray-400",
        children: ["Don't have an account?", ' ', /*#__PURE__*/_jsx("button", {
          onClick: onSwitchToRegister,
          className: "text-primary-600 font-semibold hover:underline dark:text-primary-400",
          children: "Create account"
        })]
      })
    }), /*#__PURE__*/_jsx("div", {
      className: "text-center",
      children: /*#__PURE__*/_jsx("p", {
        className: "text-xs text-gray-400",
        children: "Demo: admin@optifinance.rw / Admin@1234"
      })
    })]
  });
}