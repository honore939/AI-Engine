function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import React, { useEffect, useState, useRef } from 'react';
import { Settings as SettingsIcon, Globe, Bell, Link2, Mail, Lock, Upload, Save } from 'lucide-react';
import { configApi } from '../services/api';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
var TABS = [{
  id: 'general',
  label: 'General',
  icon: SettingsIcon
}, {
  id: 'notifications',
  label: 'Notifications',
  icon: Bell
}, {
  id: 'blockchain',
  label: 'Blockchain',
  icon: Link2
}, {
  id: 'smtp',
  label: 'Email / SMTP',
  icon: Mail
}, {
  id: 'security',
  label: 'Security',
  icon: Lock
}];
var DEFAULT = {
  appName: 'BizManager',
  currency: 'USD',
  taxRate: 0,
  fiscalYearStart: 1,
  lowStockThreshold: 5,
  notifyLowStock: true,
  notifyNewSale: true,
  notifyNewUser: true,
  blockchainEnabled: false,
  blockchainNetwork: 'localhost',
  contractAddress: '',
  smtpHost: '',
  smtpPort: 587,
  smtpUser: '',
  smtpFrom: '',
  timezone: 'UTC',
  dateFormat: 'MM/DD/YYYY',
  language: 'en',
  logoUrl: ''
};
export default function Settings() {
  var _useAuth = useAuth(),
    user = _useAuth.user;
  var _useState = useState('general'),
    _useState2 = _slicedToArray(_useState, 2),
    tab = _useState2[0],
    setTab = _useState2[1];
  var _useState3 = useState(DEFAULT),
    _useState4 = _slicedToArray(_useState3, 2),
    config = _useState4[0],
    setConfig = _useState4[1];
  var _useState5 = useState(true),
    _useState6 = _slicedToArray(_useState5, 2),
    loading = _useState6[0],
    setLoading = _useState6[1];
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    saving = _useState8[0],
    setSaving = _useState8[1];
  var _useState9 = useState({}),
    _useState0 = _slicedToArray(_useState9, 2),
    changed = _useState0[0],
    setChanged = _useState0[1];
  var logoRef = useRef(null);

  // Password change
  var _useState1 = useState(''),
    _useState10 = _slicedToArray(_useState1, 2),
    curPwd = _useState10[0],
    setCurPwd = _useState10[1];
  var _useState11 = useState(''),
    _useState12 = _slicedToArray(_useState11, 2),
    newPwd = _useState12[0],
    setNewPwd = _useState12[1];
  var _useState13 = useState(''),
    _useState14 = _slicedToArray(_useState13, 2),
    cnfPwd = _useState14[0],
    setCnfPwd = _useState14[1];
  var _useState15 = useState(false),
    _useState16 = _slicedToArray(_useState15, 2),
    pwdBusy = _useState16[0],
    setPwdBusy = _useState16[1];
  useEffect(() => {
    configApi.get().then(res => setConfig(res.config)).catch(() => toast.error('Failed to load configuration')).finally(() => setLoading(false));
  }, []);
  function patch(key, value) {
    setConfig(c => _objectSpread(_objectSpread({}, c), {}, {
      [key]: value
    }));
    setChanged(c => _objectSpread(_objectSpread({}, c), {}, {
      [key]: value
    }));
  }
  function handleSave() {
    return _handleSave.apply(this, arguments);
  }
  function _handleSave() {
    _handleSave = _asyncToGenerator(function* () {
      if (!Object.keys(changed).length) return;
      setSaving(true);
      try {
        var res = yield configApi.update(changed);
        setConfig(res);
        setChanged({});
        toast.success('Configuration saved.');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Save failed');
      } finally {
        setSaving(false);
      }
    });
    return _handleSave.apply(this, arguments);
  }
  function handleLogoUpload(_x) {
    return _handleLogoUpload.apply(this, arguments);
  }
  function _handleLogoUpload() {
    _handleLogoUpload = _asyncToGenerator(function* (e) {
      var _e$target$files;
      var file = (_e$target$files = e.target.files) === null || _e$target$files === void 0 ? void 0 : _e$target$files[0];
      if (!file) return;
      try {
        var res = yield configApi.uploadLogo(file);
        setConfig(c => _objectSpread(_objectSpread({}, c), {}, {
          logoUrl: res.logoUrl
        }));
        toast.success('Logo updated.');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Upload failed');
      }
    });
    return _handleLogoUpload.apply(this, arguments);
  }
  function handleChangePwd(_x2) {
    return _handleChangePwd.apply(this, arguments);
  }
  function _handleChangePwd() {
    _handleChangePwd = _asyncToGenerator(function* (e) {
      e.preventDefault();
      if (newPwd !== cnfPwd) {
        toast.error('Passwords do not match.');
        return;
      }
      if (newPwd.length < 8) {
        toast.error('Password must be at least 8 characters.');
        return;
      }
      setPwdBusy(true);
      try {
        yield authApi.changePassword(curPwd, newPwd);
        toast.success('Password changed successfully.');
        setCurPwd('');
        setNewPwd('');
        setCnfPwd('');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Change failed');
      } finally {
        setPwdBusy(false);
      }
    });
    return _handleChangePwd.apply(this, arguments);
  }
  var isAdmin = (user === null || user === void 0 ? void 0 : user.urwego) === 'umuyobozi' || (user === null || user === void 0 ? void 0 : user.urwego) === 'admin';
  if (loading) {
    return /*#__PURE__*/_jsx("div", {
      className: "flex items-center justify-center h-64",
      children: /*#__PURE__*/_jsx("div", {
        className: "w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
      })
    });
  }
  return /*#__PURE__*/_jsxs("div", {
    className: "max-w-4xl mx-auto px-4 py-8",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "flex items-center justify-between mb-8",
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("h1", {
          className: "text-2xl font-bold text-gray-900 dark:text-white",
          children: "Settings"
        }), /*#__PURE__*/_jsx("p", {
          className: "text-gray-500 dark:text-gray-400 mt-1",
          children: "Manage system configuration"
        })]
      }), isAdmin && /*#__PURE__*/_jsxs("button", {
        onClick: handleSave,
        className: "flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg transition-colors",
        children: [/*#__PURE__*/_jsx(Save, {
          className: "w-4 h-4"
        }), saving ? 'Saving�' : 'Save Changes']
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "flex gap-6",
      children: [/*#__PURE__*/_jsx("nav", {
        className: "w-48 flex-shrink-0",
        children: /*#__PURE__*/_jsx("ul", {
          className: "space-y-1",
          children: TABS.map(t => /*#__PURE__*/_jsx("li", {
            children: /*#__PURE__*/_jsxs("button", {
              onClick: () => setTab(t.id),
              className: "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ".concat(tab === t.id ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'),
              children: [/*#__PURE__*/_jsx(t.icon, {
                className: "w-4 h-4"
              }), t.label]
            })
          }, t.id))
        })
      }), /*#__PURE__*/_jsxs("div", {
        className: "flex-1 bg-white dark:bg-gray-800 rounded-2xl shadow p-6",
        children: [tab === 'general' && /*#__PURE__*/_jsxs("div", {
          className: "space-y-6",
          children: [/*#__PURE__*/_jsxs("h2", {
            className: "text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2",
            children: [/*#__PURE__*/_jsx(Globe, {
              className: "w-5 h-5"
            }), " General Settings"]
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("label", {
              className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2",
              children: "App Logo"
            }), /*#__PURE__*/_jsxs("div", {
              className: "flex items-center gap-4",
              children: [config.logoUrl ? /*#__PURE__*/_jsx("img", {
                src: config.logoUrl,
                alt: "logo",
                className: "w-16 h-16 object-contain rounded-lg border"
              }) : /*#__PURE__*/_jsx("div", {
                className: "w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center",
                children: /*#__PURE__*/_jsx(SettingsIcon, {
                  className: "w-6 h-6 text-gray-400"
                })
              }), isAdmin && /*#__PURE__*/_jsxs(_Fragment, {
                children: [/*#__PURE__*/_jsxs("button", {
                  onClick: () => {
                    var _logoRef$current;
                    return (_logoRef$current = logoRef.current) === null || _logoRef$current === void 0 ? void 0 : _logoRef$current.click();
                  },
                  className: "flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors",
                  children: [/*#__PURE__*/_jsx(Upload, {
                    className: "w-4 h-4"
                  }), " Upload Logo"]
                }), /*#__PURE__*/_jsx("input", {
                  ref: logoRef,
                  type: "file",
                  accept: "image/*",
                  className: "hidden",
                  onChange: handleLogoUpload
                })]
              })]
            })]
          }), /*#__PURE__*/_jsx(Field, {
            label: "Application Name",
            disabled: !isAdmin,
            children: /*#__PURE__*/_jsx("input", {
              type: "text",
              value: config.appName,
              disabled: !isAdmin,
              onChange: e => patch('appName', e.target.value),
              className: inputCls(isAdmin)
            })
          }), /*#__PURE__*/_jsxs("div", {
            className: "grid grid-cols-2 gap-4",
            children: [/*#__PURE__*/_jsx(Field, {
              label: "Currency",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("select", {
                value: config.currency,
                disabled: !isAdmin,
                onChange: e => patch('currency', e.target.value),
                className: inputCls(isAdmin),
                children: ['USD', 'EUR', 'GBP', 'RWF', 'KES', 'UGX'].map(c => /*#__PURE__*/_jsx("option", {
                  children: c
                }, c))
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "Tax Rate (%)",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("input", {
                type: "number",
                min: 0,
                max: 100,
                step: 0.01,
                value: config.taxRate,
                disabled: !isAdmin,
                onChange: e => patch('taxRate', Number(e.target.value)),
                className: inputCls(isAdmin)
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "Timezone",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("select", {
                value: config.timezone,
                disabled: !isAdmin,
                onChange: e => patch('timezone', e.target.value),
                className: inputCls(isAdmin),
                children: ['UTC', 'Africa/Kigali', 'Africa/Nairobi', 'Europe/London', 'America/New_York'].map(t => /*#__PURE__*/_jsx("option", {
                  children: t
                }, t))
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "Date Format",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("select", {
                value: config.dateFormat,
                disabled: !isAdmin,
                onChange: e => patch('dateFormat', e.target.value),
                className: inputCls(isAdmin),
                children: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'].map(f => /*#__PURE__*/_jsx("option", {
                  children: f
                }, f))
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "Language",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsxs("select", {
                value: config.language,
                disabled: !isAdmin,
                onChange: e => patch('language', e.target.value),
                className: inputCls(isAdmin),
                children: [/*#__PURE__*/_jsx("option", {
                  value: "en",
                  children: "English"
                }), /*#__PURE__*/_jsx("option", {
                  value: "rw",
                  children: "Kinyarwanda"
                }), /*#__PURE__*/_jsx("option", {
                  value: "fr",
                  children: "Fran\uFFFDais"
                })]
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "Fiscal Year Start (Month)",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("select", {
                value: config.fiscalYearStart,
                disabled: !isAdmin,
                onChange: e => patch('fiscalYearStart', Number(e.target.value)),
                className: inputCls(isAdmin),
                children: [...Array(12)].map((_, i) => /*#__PURE__*/_jsx("option", {
                  value: i + 1,
                  children: new Date(2000, i).toLocaleString('en', {
                    month: 'long'
                  })
                }, i + 1))
              })
            })]
          })]
        }), tab === 'notifications' && /*#__PURE__*/_jsxs("div", {
          className: "space-y-6",
          children: [/*#__PURE__*/_jsxs("h2", {
            className: "text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2",
            children: [/*#__PURE__*/_jsx(Bell, {
              className: "w-5 h-5"
            }), " Notification Settings"]
          }), /*#__PURE__*/_jsx(Field, {
            label: "Low Stock Alert Threshold (units)",
            disabled: !isAdmin,
            children: /*#__PURE__*/_jsx("input", {
              type: "number",
              min: 1,
              value: config.lowStockThreshold,
              disabled: !isAdmin,
              onChange: e => patch('lowStockThreshold', Number(e.target.value)),
              className: inputCls(isAdmin)
            })
          }), /*#__PURE__*/_jsx(Toggle, {
            label: "Notify on Low Stock",
            value: config.notifyLowStock,
            disabled: !isAdmin,
            onChange: v => patch('notifyLowStock', v)
          }), /*#__PURE__*/_jsx(Toggle, {
            label: "Notify on New Sale",
            value: config.notifyNewSale,
            disabled: !isAdmin,
            onChange: v => patch('notifyNewSale', v)
          }), /*#__PURE__*/_jsx(Toggle, {
            label: "Notify on New User",
            value: config.notifyNewUser,
            disabled: !isAdmin,
            onChange: v => patch('notifyNewUser', v)
          })]
        }), tab === 'blockchain' && /*#__PURE__*/_jsxs("div", {
          className: "space-y-6",
          children: [/*#__PURE__*/_jsxs("h2", {
            className: "text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2",
            children: [/*#__PURE__*/_jsx(Link2, {
              className: "w-5 h-5"
            }), " Blockchain Settings"]
          }), /*#__PURE__*/_jsx(Toggle, {
            label: "Enable Blockchain Ledger",
            value: config.blockchainEnabled,
            disabled: !isAdmin,
            onChange: v => patch('blockchainEnabled', v)
          }), /*#__PURE__*/_jsx(Field, {
            label: "Network",
            disabled: !isAdmin,
            children: /*#__PURE__*/_jsxs("select", {
              value: config.blockchainNetwork,
              disabled: !isAdmin,
              onChange: e => patch('blockchainNetwork', e.target.value),
              className: inputCls(isAdmin),
              children: [/*#__PURE__*/_jsx("option", {
                value: "localhost",
                children: "Localhost (Hardhat)"
              }), /*#__PURE__*/_jsx("option", {
                value: "sepolia",
                children: "Sepolia Testnet"
              }), /*#__PURE__*/_jsx("option", {
                value: "polygon",
                children: "Polygon Mainnet"
              })]
            })
          }), /*#__PURE__*/_jsx(Field, {
            label: "Contract Address",
            disabled: !isAdmin,
            children: /*#__PURE__*/_jsx("input", {
              type: "text",
              value: config.contractAddress,
              disabled: !isAdmin,
              placeholder: "0x...",
              onChange: e => patch('contractAddress', e.target.value),
              className: inputCls(isAdmin)
            })
          })]
        }), tab === 'smtp' && /*#__PURE__*/_jsxs("div", {
          className: "space-y-6",
          children: [/*#__PURE__*/_jsxs("h2", {
            className: "text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2",
            children: [/*#__PURE__*/_jsx(Mail, {
              className: "w-5 h-5"
            }), " Email / SMTP Settings"]
          }), /*#__PURE__*/_jsxs("div", {
            className: "grid grid-cols-2 gap-4",
            children: [/*#__PURE__*/_jsx(Field, {
              label: "SMTP Host",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("input", {
                type: "text",
                value: config.smtpHost,
                disabled: !isAdmin,
                placeholder: "smtp.gmail.com",
                onChange: e => patch('smtpHost', e.target.value),
                className: inputCls(isAdmin)
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "SMTP Port",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("input", {
                type: "number",
                value: config.smtpPort,
                disabled: !isAdmin,
                onChange: e => patch('smtpPort', Number(e.target.value)),
                className: inputCls(isAdmin)
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "SMTP Username",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("input", {
                type: "text",
                value: config.smtpUser,
                disabled: !isAdmin,
                placeholder: "you@gmail.com",
                onChange: e => patch('smtpUser', e.target.value),
                className: inputCls(isAdmin)
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "From Address",
              disabled: !isAdmin,
              children: /*#__PURE__*/_jsx("input", {
                type: "email",
                value: config.smtpFrom,
                disabled: !isAdmin,
                placeholder: "noreply@biz.rw",
                onChange: e => patch('smtpFrom', e.target.value),
                className: inputCls(isAdmin)
              })
            })]
          }), /*#__PURE__*/_jsx(Field, {
            label: "SMTP Password",
            disabled: !isAdmin,
            children: /*#__PURE__*/_jsx("input", {
              type: "password",
              disabled: !isAdmin,
              placeholder: "\uFFFD\uFFFD\uFFFD\uFFFD\uFFFD\uFFFD\uFFFD\uFFFD",
              onChange: e => patch('smtpPassword', e.target.value),
              className: inputCls(isAdmin)
            })
          })]
        }), tab === 'security' && /*#__PURE__*/_jsxs("div", {
          className: "space-y-6",
          children: [/*#__PURE__*/_jsxs("h2", {
            className: "text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2",
            children: [/*#__PURE__*/_jsx(Lock, {
              className: "w-5 h-5"
            }), " Change Password"]
          }), /*#__PURE__*/_jsxs("form", {
            onSubmit: handleChangePwd,
            className: "space-y-4 max-w-md",
            children: [/*#__PURE__*/_jsx(Field, {
              label: "Current Password",
              children: /*#__PURE__*/_jsx("input", {
                type: "password",
                required: true,
                value: curPwd,
                onChange: e => setCurPwd(e.target.value),
                className: inputCls(true),
                autoComplete: "current-password"
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "New Password",
              children: /*#__PURE__*/_jsx("input", {
                type: "password",
                required: true,
                minLength: 8,
                value: newPwd,
                onChange: e => setNewPwd(e.target.value),
                className: inputCls(true),
                autoComplete: "new-password"
              })
            }), /*#__PURE__*/_jsx(Field, {
              label: "Confirm New Password",
              children: /*#__PURE__*/_jsx("input", {
                type: "password",
                required: true,
                value: cnfPwd,
                onChange: e => setCnfPwd(e.target.value),
                className: inputCls(true),
                autoComplete: "new-password"
              })
            }), /*#__PURE__*/_jsx("button", {
              type: "submit",
              disabled: pwdBusy,
              className: "w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors",
              children: pwdBusy ? 'Updating�' : 'Update Password'
            })]
          })]
        })]
      })]
    })]
  });
}

// -- Helpers -------------------------------------------------------------------

function inputCls(editable) {
  return "w-full px-3 py-2 rounded-lg border text-sm ".concat(editable ? 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 cursor-not-allowed');
}
function Field(_ref) {
  var label = _ref.label,
    children = _ref.children,
    _ref$disabled = _ref.disabled,
    disabled = _ref$disabled === void 0 ? false : _ref$disabled;
  return /*#__PURE__*/_jsxs("div", {
    children: [/*#__PURE__*/_jsxs("label", {
      className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1",
      children: [label, disabled && /*#__PURE__*/_jsx("span", {
        className: "ml-1 text-xs text-gray-400",
        children: "(admin only)"
      })]
    }), children]
  });
}
function Toggle(_ref2) {
  var label = _ref2.label,
    value = _ref2.value,
    disabled = _ref2.disabled,
    onChange = _ref2.onChange;
  return /*#__PURE__*/_jsxs("div", {
    className: "flex items-center justify-between py-2",
    children: [/*#__PURE__*/_jsx("span", {
      className: "text-sm font-medium text-gray-700 dark:text-gray-300",
      children: label
    }), /*#__PURE__*/_jsx("button", {
      type: "button",
      disabled: disabled,
      onClick: () => !disabled && onChange(!value),
      className: "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ".concat(value ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600', " ").concat(disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'),
      children: /*#__PURE__*/_jsx("span", {
        className: "inline-block h-4 w-4 transform rounded-full bg-white transition-transform ".concat(value ? 'translate-x-6' : 'translate-x-1')
      })
    })]
  });
}