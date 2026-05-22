function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useState } from 'react';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var Layout = () => {
  var _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    sidebarOpen = _useState2[0],
    setSidebarOpen = _useState2[1];
  return /*#__PURE__*/_jsxs("div", {
    className: "flex h-screen bg-gray-50 dark:bg-gray-900",
    children: [/*#__PURE__*/_jsx(Sidebar, {
      open: sidebarOpen,
      setOpen: setSidebarOpen
    }), /*#__PURE__*/_jsxs("div", {
      className: "flex flex-1 flex-col overflow-hidden",
      children: [/*#__PURE__*/_jsx(Header, {
        onMenuClick: () => setSidebarOpen(true)
      }), /*#__PURE__*/_jsx("main", {
        className: "flex-1 overflow-y-auto p-4 md:p-6",
        children: /*#__PURE__*/_jsx("div", {
          className: "mx-auto max-w-7xl",
          children: /*#__PURE__*/_jsx(Outlet, {})
        })
      }), /*#__PURE__*/_jsx("footer", {
        className: "border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800",
        children: /*#__PURE__*/_jsxs("div", {
          className: "text-center text-sm text-gray-500 dark:text-gray-400",
          children: ["\xA9 ", new Date().getFullYear(), " Sisitemu y'Ubucuruzi. Uburenganzira bwose burabitswe."]
        })
      })]
    })]
  });
};
export default Layout;