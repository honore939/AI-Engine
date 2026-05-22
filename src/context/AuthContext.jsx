function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authApi } from '../services/api';
import toast from 'react-hot-toast';
import { jsx as _jsx } from "react/jsx-runtime";
var AuthContext = /*#__PURE__*/createContext(undefined);
var initialState = {
  user: null,
  token: null,
  birakora: false,
  byinjiye: false
};
function authReducer(state, action) {
  switch (action.type) {
    case 'GUTANGIRA_GUKORA':
      return _objectSpread(_objectSpread({}, state), {}, {
        birakora: true
      });
    case 'KWINJIRA_BYAGENZE_NEZA':
      return _objectSpread(_objectSpread({}, state), {}, {
        user: action.payload.user,
        token: action.payload.token,
        birakora: false,
        byinjiye: true
      });
    case 'KWINJIRA_BYANZE':
      return _objectSpread(_objectSpread({}, state), {}, {
        birakora: false
      });
    case 'GUSOHOKA':
      return initialState;
    case 'KUVUGURURA_UMUKORESHA':
      return _objectSpread(_objectSpread({}, state), {}, {
        user: action.payload
      });
    default:
      return state;
  }
}
export var AuthProvider = _ref => {
  var children = _ref.children;
  var _useReducer = useReducer(authReducer, initialState),
    _useReducer2 = _slicedToArray(_useReducer, 2),
    state = _useReducer2[0],
    dispatch = _useReducer2[1];
  useEffect(() => {
    var token = localStorage.getItem('token');
    var userData = localStorage.getItem('user');
    if (token && userData) {
      try {
        var user = JSON.parse(userData);
        dispatch({
          type: 'KWINJIRA_BYAGENZE_NEZA',
          payload: {
            user,
            token
          }
        });
        // Re-validate token with server in the background
        authApi.me().then(res => {
          var fresh = res.user;
          localStorage.setItem('user', JSON.stringify(fresh));
          dispatch({
            type: 'KUVUGURURA_UMUKORESHA',
            payload: fresh
          });
        }).catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          dispatch({
            type: 'GUSOHOKA'
          });
        });
      } catch (_unused) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);
  var kwinjira = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(function* (data) {
      dispatch({
        type: 'GUTANGIRA_GUKORA'
      });
      try {
        var res = yield authApi.login({
          email: data.email,
          password: data.ijambobanga
        });
        var user = res.user;
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(user));
        dispatch({
          type: 'KWINJIRA_BYAGENZE_NEZA',
          payload: {
            user,
            token: res.token
          }
        });
        toast.success('Welcome back!');
        return true;
      } catch (error) {
        dispatch({
          type: 'KWINJIRA_BYANZE'
        });
        toast.error(error instanceof Error ? error.message : 'Login failed');
        return false;
      }
    });
    return function kwinjira(_x) {
      return _ref2.apply(this, arguments);
    };
  }();
  var guhangaKonti = /*#__PURE__*/function () {
    var _ref3 = _asyncToGenerator(function* (data) {
      dispatch({
        type: 'GUTANGIRA_GUKORA'
      });
      try {
        var fd = new FormData();
        fd.append('fullName', data.amazina);
        fd.append('email', data.email);
        fd.append('phone', data.telefoni);
        fd.append('password', data.ijambobanga);
        fd.append('role', data.urwego);
        if (data.ubucuruzi) fd.append('business', JSON.stringify(data.ubucuruzi));
        var res = yield authApi.register(fd);
        var user = res.user;
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(user));
        dispatch({
          type: 'KWINJIRA_BYAGENZE_NEZA',
          payload: {
            user,
            token: res.token
          }
        });
        toast.success('Account created successfully!');
        return true;
      } catch (error) {
        dispatch({
          type: 'KWINJIRA_BYANZE'
        });
        toast.error(error instanceof Error ? error.message : 'Registration failed');
        return false;
      }
    });
    return function guhangaKonti(_x2) {
      return _ref3.apply(this, arguments);
    };
  }();
  var gusohoka = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dispatch({
      type: 'GUSOHOKA'
    });
    toast.success('Logged out successfully');
  };
  var kuvugururaMakuru = userData => {
    if (state.user) {
      var updatedUser = _objectSpread(_objectSpread({}, state.user), userData);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      dispatch({
        type: 'KUVUGURURA_UMUKORESHA',
        payload: updatedUser
      });
    }
  };
  return /*#__PURE__*/_jsx(AuthContext.Provider, {
    value: _objectSpread(_objectSpread({}, state), {}, {
      kwinjira,
      guhangaKonti,
      gusohoka,
      kuvugururaMakuru
    }),
    children: children
  });
};
export var useAuth = () => {
  var context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth igomba gukoreshwa imbere ya AuthProvider');
  }
  return context;
};