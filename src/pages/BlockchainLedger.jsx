function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import React, { useState } from 'react';
import { Link2, Wallet, ShieldCheck, RefreshCw, PlusCircle, AlertTriangle, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { connectWallet, disconnectWallet, fetchChainRecords, recordOnChain, verifyRecord, isWalletAvailable } from '../services/blockchain';

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
function shortAddress(addr) {
  return "".concat(addr.slice(0, 6), "\u2026").concat(addr.slice(-4));
}
function formatAmount(cents) {
  return "$".concat((Number(cents) / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2
  }));
}
function formatTs(ts) {
  return new Date(Number(ts) * 1000).toLocaleString();
}
var TypeBadge = _ref => {
  var type = _ref.type;
  var styles = {
    sale: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    purchase: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    expense: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
  };
  return /*#__PURE__*/_jsx("span", {
    className: "rounded-full px-2 py-0.5 text-xs font-medium capitalize ".concat(styles[type] || 'bg-gray-100 text-gray-600'),
    children: type
  });
};

// ─── Main page ────────────────────────────────────────────────────────────────

var BlockchainLedger = () => {
  var _useState = useState(disconnectWallet()),
    _useState2 = _slicedToArray(_useState, 2),
    wallet = _useState2[0],
    setWallet = _useState2[1];
  var _useState3 = useState([]),
    _useState4 = _slicedToArray(_useState3, 2),
    records = _useState4[0],
    setRecords = _useState4[1];
  var _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    recording = _useState8[0],
    setRecording = _useState8[1];
  var _useState9 = useState({
      recordType: 'sale',
      amount: '',
      description: ''
    }),
    _useState0 = _slicedToArray(_useState9, 2),
    form = _useState0[0],
    setForm = _useState0[1];
  var walletAvailable = isWalletAvailable();

  // ── Wallet ──────────────────────────────────────────────────────────────────

  var handleConnect = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(function* () {
      try {
        var state = yield connectWallet();
        setWallet(state);
        toast.success("Wallet connected: ".concat(shortAddress(state.address)));
        loadRecords();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Connection failed');
      }
    });
    return function handleConnect() {
      return _ref2.apply(this, arguments);
    };
  }();
  var handleDisconnect = () => {
    setWallet(disconnectWallet());
    setRecords([]);
  };

  // ── Records ──────────────────────────────────────────────────────────────────

  var loadRecords = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(function* () {
      setLoading(true);
      try {
        var data = yield fetchChainRecords();
        setRecords(data);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to load records');
      } finally {
        setLoading(false);
      }
    });
    return function loadRecords() {
      return _ref3.apply(this, arguments);
    };
  }();
  var handleRecord = /*#__PURE__*/function () {
    var _ref4 = _asyncToGenerator(function* (e) {
      e.preventDefault();
      if (!form.amount || !form.description) {
        toast.error('Fill in all fields');
        return;
      }
      setRecording(true);
      try {
        var amountCents = Math.round(parseFloat(form.amount) * 100);
        var payload = {
          type: form.recordType,
          amount: amountCents,
          description: form.description,
          ts: Date.now()
        };
        var result = yield recordOnChain(form.recordType, amountCents, form.description, payload);
        toast.success("Recorded on-chain! TX: ".concat(result.txHash.slice(0, 10), "\u2026"));
        setForm({
          recordType: 'sale',
          amount: '',
          description: ''
        });
        loadRecords();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Transaction failed');
      } finally {
        setRecording(false);
      }
    });
    return function handleRecord(_x) {
      return _ref4.apply(this, arguments);
    };
  }();
  var handleVerify = /*#__PURE__*/function () {
    var _ref5 = _asyncToGenerator(function* (record) {
      try {
        var payload = {
          type: record.recordType,
          amount: Number(record.amount),
          description: record.description,
          ts: Number(record.timestamp) * 1000
        };
        var ok = yield verifyRecord(Number(record.id), payload);
        if (ok) {
          toast.success('Data hash verified ✓ — record is authentic');
        } else {
          toast.error('Hash mismatch — data may have been tampered with!');
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Verification failed');
      }
    });
    return function handleVerify(_x2) {
      return _ref5.apply(this, arguments);
    };
  }();
  var copyHash = hash => {
    navigator.clipboard.writeText(hash).then(() => toast.success('Hash copied'));
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-6 animate-fade-in",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flex items-center gap-2",
        children: [/*#__PURE__*/_jsx(Link2, {
          className: "h-6 w-6 text-indigo-600"
        }), /*#__PURE__*/_jsx("h1", {
          className: "text-2xl font-semibold text-gray-900 dark:text-white",
          children: "Blockchain Immutable Ledger"
        })]
      }), wallet.connected ? /*#__PURE__*/_jsxs("button", {
        onClick: handleDisconnect,
        className: "flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors",
        children: [/*#__PURE__*/_jsx(Wallet, {
          className: "h-4 w-4"
        }), shortAddress(wallet.address), " \u2014 Disconnect"]
      }) : /*#__PURE__*/_jsxs("button", {
        onClick: handleConnect,
        disabled: !walletAvailable,
        className: "flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors",
        children: [/*#__PURE__*/_jsx(Wallet, {
          className: "h-4 w-4"
        }), walletAvailable ? 'Connect MetaMask' : 'MetaMask not found']
      })]
    }), !walletAvailable && /*#__PURE__*/_jsxs("div", {
      className: "flex items-start gap-2 rounded-xl border border-yellow-300 bg-yellow-50 p-4 dark:border-yellow-700 dark:bg-yellow-900/20",
      children: [/*#__PURE__*/_jsx(AlertTriangle, {
        className: "h-5 w-5 flex-shrink-0 text-yellow-500 mt-0.5"
      }), /*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("p", {
          className: "font-medium text-yellow-800 dark:text-yellow-300",
          children: "MetaMask not detected"
        }), /*#__PURE__*/_jsxs("p", {
          className: "text-sm text-yellow-700 dark:text-yellow-400 mt-1",
          children: ["Install the", ' ', /*#__PURE__*/_jsx("a", {
            href: "https://metamask.io",
            target: "_blank",
            rel: "noopener noreferrer",
            className: "underline hover:no-underline",
            children: "MetaMask browser extension"
          }), ' ', "to interact with the blockchain ledger."]
        })]
      })]
    }), wallet.connected && /*#__PURE__*/_jsx("div", {
      className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
      children: [{
        label: 'Wallet',
        value: shortAddress(wallet.address)
      }, {
        label: 'Network',
        value: wallet.networkName
      }, {
        label: 'Status',
        value: wallet.isAuthorized ? 'Authorized recorder' : 'Read-only'
      }].map(_ref6 => {
        var label = _ref6.label,
          value = _ref6.value;
        return /*#__PURE__*/_jsx(Card, {
          children: /*#__PURE__*/_jsxs(CardContent, {
            className: "p-4",
            children: [/*#__PURE__*/_jsx("p", {
              className: "text-xs text-gray-500 dark:text-gray-400",
              children: label
            }), /*#__PURE__*/_jsx("p", {
              className: "mt-1 font-semibold text-gray-900 dark:text-white",
              children: value
            })]
          })
        }, label);
      })
    }), wallet.connected && wallet.isAuthorized && /*#__PURE__*/_jsxs(Card, {
      children: [/*#__PURE__*/_jsx(CardHeader, {
        children: /*#__PURE__*/_jsxs(CardTitle, {
          className: "flex items-center gap-2",
          children: [/*#__PURE__*/_jsx(PlusCircle, {
            className: "h-5 w-5 text-green-500"
          }), "Record Transaction On-Chain"]
        })
      }), /*#__PURE__*/_jsx(CardContent, {
        children: /*#__PURE__*/_jsxs("form", {
          onSubmit: handleRecord,
          className: "grid grid-cols-1 sm:grid-cols-4 gap-4",
          children: [/*#__PURE__*/_jsxs("select", {
            value: form.recordType,
            onChange: e => setForm(f => _objectSpread(_objectSpread({}, f), {}, {
              recordType: e.target.value
            })),
            className: "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white",
            children: [/*#__PURE__*/_jsx("option", {
              value: "sale",
              children: "Sale"
            }), /*#__PURE__*/_jsx("option", {
              value: "purchase",
              children: "Purchase"
            }), /*#__PURE__*/_jsx("option", {
              value: "expense",
              children: "Expense"
            })]
          }), /*#__PURE__*/_jsx("input", {
            type: "number",
            step: "0.01",
            placeholder: "Amount ($)",
            value: form.amount,
            onChange: e => setForm(f => _objectSpread(_objectSpread({}, f), {}, {
              amount: e.target.value
            })),
            className: "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          }), /*#__PURE__*/_jsx("input", {
            type: "text",
            placeholder: "Description",
            value: form.description,
            onChange: e => setForm(f => _objectSpread(_objectSpread({}, f), {}, {
              description: e.target.value
            })),
            className: "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          }), /*#__PURE__*/_jsxs("button", {
            type: "submit",
            disabled: recording,
            className: "flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors",
            children: [/*#__PURE__*/_jsx(RefreshCw, {
              className: "h-4 w-4 ".concat(recording ? 'animate-spin' : '')
            }), recording ? 'Signing…' : 'Submit']
          })]
        })
      })]
    }), /*#__PURE__*/_jsxs(Card, {
      children: [/*#__PURE__*/_jsx(CardHeader, {
        children: /*#__PURE__*/_jsxs("div", {
          className: "flex items-center justify-between",
          children: [/*#__PURE__*/_jsxs(CardTitle, {
            className: "flex items-center gap-2",
            children: [/*#__PURE__*/_jsx(ShieldCheck, {
              className: "h-5 w-5 text-indigo-500"
            }), "Immutable Ledger (", records.length, " records)"]
          }), wallet.connected && /*#__PURE__*/_jsxs("button", {
            onClick: loadRecords,
            disabled: loading,
            className: "flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 transition-colors",
            children: [/*#__PURE__*/_jsx(RefreshCw, {
              className: "h-3 w-3 ".concat(loading ? 'animate-spin' : '')
            }), "Refresh"]
          })]
        })
      }), /*#__PURE__*/_jsx(CardContent, {
        children: !wallet.connected ? /*#__PURE__*/_jsx("p", {
          className: "py-8 text-center text-sm text-gray-400",
          children: "Connect your wallet to view on-chain records."
        }) : loading ? /*#__PURE__*/_jsx("p", {
          className: "py-8 text-center text-sm text-gray-400",
          children: "Loading from blockchain\u2026"
        }) : records.length === 0 ? /*#__PURE__*/_jsx("p", {
          className: "py-8 text-center text-sm text-gray-400",
          children: "No records found on this contract."
        }) : /*#__PURE__*/_jsx("div", {
          className: "overflow-x-auto",
          children: /*#__PURE__*/_jsxs("table", {
            className: "w-full text-sm",
            children: [/*#__PURE__*/_jsx("thead", {
              children: /*#__PURE__*/_jsxs("tr", {
                className: "border-b dark:border-gray-700 text-left",
                children: [/*#__PURE__*/_jsx("th", {
                  className: "pb-3 pr-4 text-gray-500 font-medium",
                  children: "#"
                }), /*#__PURE__*/_jsx("th", {
                  className: "pb-3 pr-4 text-gray-500 font-medium",
                  children: "Type"
                }), /*#__PURE__*/_jsx("th", {
                  className: "pb-3 pr-4 text-gray-500 font-medium",
                  children: "Amount"
                }), /*#__PURE__*/_jsx("th", {
                  className: "pb-3 pr-4 text-gray-500 font-medium",
                  children: "Description"
                }), /*#__PURE__*/_jsx("th", {
                  className: "pb-3 pr-4 text-gray-500 font-medium",
                  children: "Recorded By"
                }), /*#__PURE__*/_jsx("th", {
                  className: "pb-3 pr-4 text-gray-500 font-medium",
                  children: "Timestamp"
                }), /*#__PURE__*/_jsx("th", {
                  className: "pb-3 pr-4 text-gray-500 font-medium",
                  children: "Data Hash"
                }), /*#__PURE__*/_jsx("th", {
                  className: "pb-3 text-gray-500 font-medium",
                  children: "Verify"
                })]
              })
            }), /*#__PURE__*/_jsx("tbody", {
              children: records.map(r => /*#__PURE__*/_jsxs("tr", {
                className: "border-b dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/50",
                children: [/*#__PURE__*/_jsx("td", {
                  className: "py-3 pr-4 text-gray-400",
                  children: r.id.toString()
                }), /*#__PURE__*/_jsx("td", {
                  className: "py-3 pr-4",
                  children: /*#__PURE__*/_jsx(TypeBadge, {
                    type: r.recordType
                  })
                }), /*#__PURE__*/_jsx("td", {
                  className: "py-3 pr-4 font-medium text-gray-900 dark:text-white",
                  children: formatAmount(r.amount)
                }), /*#__PURE__*/_jsx("td", {
                  className: "py-3 pr-4 text-gray-600 dark:text-gray-400 max-w-[160px] truncate",
                  children: r.description
                }), /*#__PURE__*/_jsx("td", {
                  className: "py-3 pr-4 font-mono text-xs text-gray-500",
                  children: shortAddress(r.recordedBy)
                }), /*#__PURE__*/_jsx("td", {
                  className: "py-3 pr-4 text-gray-500 whitespace-nowrap",
                  children: formatTs(r.timestamp)
                }), /*#__PURE__*/_jsx("td", {
                  className: "py-3 pr-4",
                  children: /*#__PURE__*/_jsxs("div", {
                    className: "flex items-center gap-1",
                    children: [/*#__PURE__*/_jsxs("span", {
                      className: "font-mono text-xs text-gray-400",
                      children: [r.dataHash.slice(0, 10), "\u2026"]
                    }), /*#__PURE__*/_jsx("button", {
                      onClick: () => copyHash(r.dataHash),
                      className: "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300",
                      children: /*#__PURE__*/_jsx(Copy, {
                        className: "h-3 w-3"
                      })
                    })]
                  })
                }), /*#__PURE__*/_jsx("td", {
                  className: "py-3",
                  children: /*#__PURE__*/_jsxs("button", {
                    onClick: () => handleVerify(r),
                    className: "flex items-center gap-1 rounded px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors",
                    children: [/*#__PURE__*/_jsx(ShieldCheck, {
                      className: "h-3 w-3"
                    }), "Verify"]
                  })
                })]
              }, r.id.toString()))
            })]
          })
        })
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-800 dark:bg-indigo-900/20",
      children: [/*#__PURE__*/_jsx("h3", {
        className: "font-medium text-indigo-800 dark:text-indigo-300 mb-1",
        children: "How immutability works"
      }), /*#__PURE__*/_jsxs("p", {
        className: "text-sm text-indigo-700 dark:text-indigo-400",
        children: ["Each transaction's data is hashed with ", /*#__PURE__*/_jsx("code", {
          className: "font-mono text-xs",
          children: "keccak256"
        }), " and stored on the Ethereum-compatible blockchain via the ", /*#__PURE__*/_jsx("strong", {
          children: "BusinessLedger"
        }), " smart contract. Once written, neither the hash nor the block can be altered \u2014 giving you a tamper-proof audit trail. Click ", /*#__PURE__*/_jsx("em", {
          children: "Verify"
        }), " on any row to confirm the off-chain data matches the on-chain hash."]
      })]
    })]
  });
};
export default BlockchainLedger;