function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import { Bell, Search, Settings, Sun, Moon } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { API_BASE } from '../../services/baseUrl';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var Header = _ref => {
  var onMenuClick = _ref.onMenuClick;
  var _useState = useState(''),
    _useState2 = _slicedToArray(_useState, 2),
    searchValue = _useState2[0],
    setSearchValue = _useState2[1];
  var _useTheme = useTheme(),
    theme = _useTheme.theme,
    toggleTheme = _useTheme.toggleTheme;
  var _useAuth = useAuth(),
    user = _useAuth.user,
    gusohoka = _useAuth.gusohoka;
  var navigate = useNavigate();
  var avatarUrl = (user === null || user === void 0 ? void 0 : user.avatarUrl) ? "".concat(API_BASE).concat(user.avatarUrl) : null;
  return /*#__PURE__*/_jsx("header", {
    className: "border-b border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800",
    children: /*#__PURE__*/_jsxs("div", {
      className: "flex items-center justify-between",
      children: [/*#__PURE__*/_jsx("div", {
        className: "flex items-center md:hidden",
        children: /*#__PURE__*/_jsx("button", {
          onClick: onMenuClick,
          className: "btn-ghost btn rounded-md p-2",
          "aria-label": "Open sidebar",
          children: /*#__PURE__*/_jsx("svg", {
            className: "h-6 w-6",
            fill: "none",
            stroke: "currentColor",
            viewBox: "0 0 24 24",
            xmlns: "http://www.w3.org/2000/svg",
            children: /*#__PURE__*/_jsx("path", {
              strokeLinecap: "round",
              strokeLinejoin: "round",
              strokeWidth: 2,
              d: "M4 6h16M4 12h16M4 18h16"
            })
          })
        })
      }), /*#__PURE__*/_jsx("div", {
        className: "relative hidden flex-1 md:block lg:max-w-xl",
        children: /*#__PURE__*/_jsxs("div", {
          className: "relative",
          children: [/*#__PURE__*/_jsx("div", {
            className: "pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3",
            children: /*#__PURE__*/_jsx(Search, {
              className: "h-4 w-4 text-gray-400"
            })
          }), /*#__PURE__*/_jsx("input", {
            type: "search",
            className: "input pl-10",
            placeholder: "Shakisha ibicuruzwa, ibikorwa, n'ibindi...",
            value: searchValue,
            onChange: e => setSearchValue(e.target.value)
          })]
        })
      }), /*#__PURE__*/_jsxs("div", {
        className: "flex items-center space-x-3",
        children: [/*#__PURE__*/_jsx("button", {
          className: "btn-ghost btn rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700",
          onClick: toggleTheme,
          "aria-label": theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode',
          children: theme === 'light' ? /*#__PURE__*/_jsx(Moon, {
            className: "h-5 w-5"
          }) : /*#__PURE__*/_jsx(Sun, {
            className: "h-5 w-5"
          })
        }), /*#__PURE__*/_jsxs("button", {
          className: "btn-ghost btn rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700",
          "aria-label": "Notifications",
          children: [/*#__PURE__*/_jsx(Bell, {
            className: "h-5 w-5"
          })]
        }), /*#__PURE__*/_jsx("button", {
          className: "btn-ghost btn rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700",
          onClick: () => navigate('/profile'),
          "aria-label": "Settings",
          children: /*#__PURE__*/_jsx(Settings, {
            className: "h-5 w-5"
          })
        }), /*#__PURE__*/_jsx("div", {
          className: "relative ml-3",
          children: /*#__PURE__*/_jsx("div", {
            className: "flex items-center",
            children: /*#__PURE__*/_jsxs(Link, {
              to: "/profile",
              className: "flex rounded-full bg-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-gray-700",
              "aria-label": "User menu",
              children: [/*#__PURE__*/_jsx("span", {
                className: "sr-only",
                children: "Open user menu"
              }), avatarUrl ? /*#__PURE__*/_jsx("img", {
                className: "h-8 w-8 rounded-full object-cover",
                src: avatarUrl,
                alt: (user === null || user === void 0 ? void 0 : user.amazina) || 'User'
              }) : /*#__PURE__*/_jsx("div", {
                className: "h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold",
                children: ((user === null || user === void 0 ? void 0 : user.amazina) || 'U').charAt(0).toUpperCase()
              })]
            })
          })
        }), /*#__PURE__*/_jsx("button", {
          className: "rounded-md border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/40 dark:text-red-400 dark:hover:bg-red-900/20",
          onClick: gusohoka,
          "aria-label": "Logout",
          children: "Logout"
        })]
      })]
    })
  });
};
export default Header;