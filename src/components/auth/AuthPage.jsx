function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import React, { useState } from 'react';
import { DollarSign } from 'lucide-react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var AuthPage = () => {
  var _useState = useState(true),
    _useState2 = _slicedToArray(_useState, 2),
    isLogin = _useState2[0],
    setIsLogin = _useState2[1];
  return /*#__PURE__*/_jsx("div", {
    className: "min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4",
    children: /*#__PURE__*/_jsx("div", {
      className: "w-full max-w-4xl",
      children: /*#__PURE__*/_jsx("div", {
        className: "bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden",
        children: /*#__PURE__*/_jsxs("div", {
          className: "flex flex-col lg:flex-row",
          children: [/*#__PURE__*/_jsxs("div", {
            className: "lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 p-8 lg:p-12 text-white",
            children: [/*#__PURE__*/_jsxs("div", {
              className: "flex items-center mb-8",
              children: [/*#__PURE__*/_jsx(DollarSign, {
                className: "h-10 w-10 mr-3"
              }), /*#__PURE__*/_jsx("h1", {
                className: "text-2xl lg:text-3xl font-bold",
                children: "Sisitemu y'Ubucuruzi"
              })]
            }), /*#__PURE__*/_jsxs("div", {
              className: "space-y-6",
              children: [/*#__PURE__*/_jsx("h2", {
                className: "text-xl lg:text-2xl font-semibold",
                children: "Genzura ubucuruzi bwawe neza"
              }), /*#__PURE__*/_jsxs("div", {
                className: "space-y-4",
                children: [/*#__PURE__*/_jsxs("div", {
                  className: "flex items-start",
                  children: [/*#__PURE__*/_jsx("div", {
                    className: "flex-shrink-0 w-2 h-2 bg-white rounded-full mt-2 mr-3"
                  }), /*#__PURE__*/_jsx("p", {
                    className: "text-blue-100",
                    children: "Kugenzura ibicuruzwa n'ububiko"
                  })]
                }), /*#__PURE__*/_jsxs("div", {
                  className: "flex items-start",
                  children: [/*#__PURE__*/_jsx("div", {
                    className: "flex-shrink-0 w-2 h-2 bg-white rounded-full mt-2 mr-3"
                  }), /*#__PURE__*/_jsx("p", {
                    className: "text-blue-100",
                    children: "Gukurikirana amafaranga yinjiye n'yasohotse"
                  })]
                }), /*#__PURE__*/_jsxs("div", {
                  className: "flex items-start",
                  children: [/*#__PURE__*/_jsx("div", {
                    className: "flex-shrink-0 w-2 h-2 bg-white rounded-full mt-2 mr-3"
                  }), /*#__PURE__*/_jsx("p", {
                    className: "text-blue-100",
                    children: "Raporo z'imikorere y'ubucuruzi"
                  })]
                }), /*#__PURE__*/_jsxs("div", {
                  className: "flex items-start",
                  children: [/*#__PURE__*/_jsx("div", {
                    className: "flex-shrink-0 w-2 h-2 bg-white rounded-full mt-2 mr-3"
                  }), /*#__PURE__*/_jsx("p", {
                    className: "text-blue-100",
                    children: "Sisitemu ikora neza kuri smartphone"
                  })]
                })]
              })]
            })]
          }), /*#__PURE__*/_jsx("div", {
            className: "lg:w-1/2 p-8 lg:p-12 flex items-center justify-center",
            children: isLogin ? /*#__PURE__*/_jsx(LoginForm, {
              onSwitchToRegister: () => setIsLogin(false)
            }) : /*#__PURE__*/_jsx(RegisterForm, {
              onSwitchToLogin: () => setIsLogin(true)
            })
          })]
        })
      })
    })
  });
};
export default AuthPage;