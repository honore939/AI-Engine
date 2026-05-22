function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import { useEffect, useState } from 'react';
import { CreditCard, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { API_BASE } from '../services/baseUrl';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var token = () => localStorage.getItem('token');
export default function Subscription() {
  var _useState = useState(null),
    _useState2 = _slicedToArray(_useState, 2),
    sub = _useState2[0],
    setSub = _useState2[1];
  var _useState3 = useState(true),
    _useState4 = _slicedToArray(_useState3, 2),
    loading = _useState4[0],
    setLoading = _useState4[1];
  var _useState5 = useState(''),
    _useState6 = _slicedToArray(_useState5, 2),
    error = _useState6[0],
    setError = _useState6[1];
  useEffect(() => {
    setLoading(true);
    fetch("".concat(API_BASE, "/api/auth/me"), {
      headers: {
        Authorization: "Bearer ".concat(token())
      }
    }).then(r => r.json()).then(/*#__PURE__*/function () {
      var _ref = _asyncToGenerator(function* (d) {
        if (d.ok) {
          // Fetch subscription via business
          var r2 = yield fetch("".concat(API_BASE, "/api/reports/dashboard"), {
            headers: {
              Authorization: "Bearer ".concat(token())
            }
          });
          if (r2.ok) {
            // Use hardcoded subscription info for now (endpoint to be added)
            setSub({
              plan_name: 'Trial',
              status: 'trial',
              start_date: new Date().toISOString().slice(0, 10),
              end_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
              max_users: 3,
              max_products: 50
            });
          }
        }
      });
      return function (_x) {
        return _ref.apply(this, arguments);
      };
    }()).catch(() => setError('Failed to load subscription info.')).finally(() => setLoading(false));
  }, []);
  var daysLeft = sub ? Math.max(0, Math.ceil((new Date(sub.end_date).getTime() - Date.now()) / 86400000)) : 0;
  var statusConfig = {
    trial: {
      color: 'text-blue-600',
      bg: 'bg-blue-50  border-blue-200',
      icon: Clock,
      label: 'Trial Period'
    },
    active: {
      color: 'text-green-600',
      bg: 'bg-green-50 border-green-200',
      icon: CheckCircle,
      label: 'Active'
    },
    expired: {
      color: 'text-red-600',
      bg: 'bg-red-50   border-red-200',
      icon: AlertTriangle,
      label: 'Expired'
    },
    suspended: {
      color: 'text-red-600',
      bg: 'bg-red-50   border-red-200',
      icon: AlertTriangle,
      label: 'Suspended'
    }
  };
  var cfg = sub ? statusConfig[sub.status] || statusConfig.trial : statusConfig.trial;
  if (loading) return /*#__PURE__*/_jsx("div", {
    className: "flex items-center justify-center h-64",
    children: /*#__PURE__*/_jsx("div", {
      className: "w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"
    })
  });
  return /*#__PURE__*/_jsxs("div", {
    className: "max-w-2xl mx-auto space-y-6",
    children: [/*#__PURE__*/_jsxs("h1", {
      className: "text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2",
      children: [/*#__PURE__*/_jsx(CreditCard, {
        className: "h-6 w-6 text-primary-600"
      }), " Subscription"]
    }), error && /*#__PURE__*/_jsx("div", {
      className: "p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg",
      children: error
    }), sub && /*#__PURE__*/_jsxs("div", {
      className: "rounded-xl border-2 p-6 ".concat(cfg.bg),
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flex items-start justify-between",
        children: [/*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsxs("div", {
            className: "flex items-center gap-2 mb-1",
            children: [/*#__PURE__*/_jsx(cfg.icon, {
              className: "h-5 w-5 ".concat(cfg.color)
            }), /*#__PURE__*/_jsx("span", {
              className: "font-bold text-lg ".concat(cfg.color),
              children: cfg.label
            })]
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-gray-700 dark:text-gray-300 font-semibold text-xl capitalize",
            children: [sub.plan_name, " Plan"]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "text-right",
          children: [/*#__PURE__*/_jsx("p", {
            className: "text-3xl font-bold text-gray-900 dark:text-white",
            children: daysLeft
          }), /*#__PURE__*/_jsx("p", {
            className: "text-sm text-gray-500",
            children: "days remaining"
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 gap-4 text-sm",
        children: [/*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("p", {
            className: "text-gray-500",
            children: "Start Date"
          }), /*#__PURE__*/_jsx("p", {
            className: "font-medium text-gray-900 dark:text-white",
            children: new Date(sub.start_date).toLocaleDateString()
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("p", {
            className: "text-gray-500",
            children: "Expires"
          }), /*#__PURE__*/_jsx("p", {
            className: "font-medium text-gray-900 dark:text-white",
            children: new Date(sub.end_date).toLocaleDateString()
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("p", {
            className: "text-gray-500",
            children: "Max Users"
          }), /*#__PURE__*/_jsx("p", {
            className: "font-medium text-gray-900 dark:text-white",
            children: sub.max_users
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [/*#__PURE__*/_jsx("p", {
            className: "text-gray-500",
            children: "Max Products"
          }), /*#__PURE__*/_jsx("p", {
            className: "font-medium text-gray-900 dark:text-white",
            children: sub.max_products
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6",
      children: [/*#__PURE__*/_jsx("h2", {
        className: "font-semibold text-gray-900 dark:text-white text-lg mb-4",
        children: "Available Plans"
      }), /*#__PURE__*/_jsxs("div", {
        className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "border-2 border-primary-500 rounded-xl p-5 relative",
          children: [/*#__PURE__*/_jsx("div", {
            className: "absolute -top-3 left-4 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full",
            children: "POPULAR"
          }), /*#__PURE__*/_jsx("p", {
            className: "font-bold text-lg text-gray-900 dark:text-white mt-2",
            children: "Monthly"
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-3xl font-bold text-primary-600 my-2",
            children: ["5,000 ", /*#__PURE__*/_jsx("span", {
              className: "text-base font-normal text-gray-500",
              children: "RWF/mo"
            })]
          }), /*#__PURE__*/_jsxs("ul", {
            className: "space-y-1 text-sm text-gray-600 dark:text-gray-300 mb-4",
            children: [/*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " Unlimited users"]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " Unlimited products"]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " AI insights & forecasting"]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " WhatsApp reports"]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " Blockchain audit trail"]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            className: "bg-primary-50 dark:bg-primary-900/20 rounded-lg p-3 text-sm text-primary-700 dark:text-primary-300",
            children: [/*#__PURE__*/_jsx("p", {
              className: "font-medium",
              children: "How to pay:"
            }), /*#__PURE__*/_jsxs("p", {
              children: ["Send RWF 5,000 via Mobile Money to ", /*#__PURE__*/_jsx("strong", {
                children: "+250 788 000 000"
              })]
            }), /*#__PURE__*/_jsx("p", {
              children: "Reference: your business name"
            })]
          })]
        }), /*#__PURE__*/_jsxs("div", {
          className: "border border-gray-200 dark:border-gray-600 rounded-xl p-5",
          children: [/*#__PURE__*/_jsx("p", {
            className: "font-bold text-lg text-gray-900 dark:text-white",
            children: "Yearly"
          }), /*#__PURE__*/_jsxs("p", {
            className: "text-3xl font-bold text-gray-900 dark:text-white my-2",
            children: ["50,000 ", /*#__PURE__*/_jsx("span", {
              className: "text-base font-normal text-gray-500",
              children: "RWF/yr"
            })]
          }), /*#__PURE__*/_jsx("p", {
            className: "text-green-600 text-sm font-medium mb-3",
            children: "Save 10,000 RWF (2 months free)"
          }), /*#__PURE__*/_jsxs("ul", {
            className: "space-y-1 text-sm text-gray-600 dark:text-gray-300 mb-4",
            children: [/*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " Everything in Monthly"]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " Priority support"]
            }), /*#__PURE__*/_jsxs("li", {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(CheckCircle, {
                className: "h-4 w-4 text-green-500"
              }), " Advanced AI reports"]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            className: "bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm text-gray-600 dark:text-gray-300",
            children: [/*#__PURE__*/_jsx("p", {
              className: "font-medium",
              children: "How to pay:"
            }), /*#__PURE__*/_jsxs("p", {
              children: ["Send RWF 50,000 via Mobile Money to ", /*#__PURE__*/_jsx("strong", {
                children: "+250 788 000 000"
              })]
            }), /*#__PURE__*/_jsx("p", {
              children: "Reference: your business name + YEARLY"
            })]
          })]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-300",
      children: [/*#__PURE__*/_jsx("p", {
        className: "font-medium mb-1",
        children: "After payment:"
      }), /*#__PURE__*/_jsxs("p", {
        children: ["Contact support via WhatsApp at ", /*#__PURE__*/_jsx("strong", {
          children: "+250 788 000 000"
        }), " with your payment confirmation. Your subscription will be activated within 2 hours."]
      })]
    })]
  });
}