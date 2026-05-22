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
import React, { useState } from 'react';
import { Bell, Check, Clock, Info, Send, Users, Mail, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { notifications, employees } from '../data/mockData';
import toast from 'react-hot-toast';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var Notifications = () => {
  var _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    showSendForm = _useState2[0],
    setShowSendForm = _useState2[1];
  var _useState3 = useState({
      title: '',
      message: '',
      type: 'info',
      priority: 'normal',
      recipients: [],
      sendMethod: 'both' // email, sms, both
    }),
    _useState4 = _slicedToArray(_useState3, 2),
    notificationForm = _useState4[0],
    setNotificationForm = _useState4[1];
  var handleSendNotification = e => {
    e.preventDefault();

    // Simulate sending notification
    var selectedEmployees = employees.filter(emp => notificationForm.recipients.includes(emp.id) || notificationForm.recipients.includes('all'));
    var message = "Ubutumwa bwoherejwe ku bakozi ".concat(selectedEmployees.length);
    if (notificationForm.sendMethod === 'email') {
      message += ' binyuze kuri email';
    } else if (notificationForm.sendMethod === 'sms') {
      message += ' binyuze ku butumwa bugufi';
    } else {
      message += ' binyuze kuri email n\'ubutumwa bugufi';
    }
    toast.success(message);

    // Reset form
    setNotificationForm({
      title: '',
      message: '',
      type: 'info',
      priority: 'normal',
      recipients: [],
      sendMethod: 'both'
    });
    setShowSendForm(false);
  };
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-6 animate-fade-in",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "flex items-center justify-between",
      children: [/*#__PURE__*/_jsx("h1", {
        className: "text-2xl font-semibold text-gray-900 dark:text-white",
        children: "Amakuru"
      }), /*#__PURE__*/_jsxs("div", {
        className: "flex gap-3",
        children: [/*#__PURE__*/_jsx(Button, {
          variant: "ghost",
          size: "sm",
          children: "Menya byose nk'abyasomwe"
        }), /*#__PURE__*/_jsxs(Button, {
          variant: "primary",
          size: "sm",
          onClick: () => setShowSendForm(true),
          className: "gap-2",
          children: [/*#__PURE__*/_jsx(Send, {
            className: "h-4 w-4"
          }), "Ohereza ubutumwa"]
        })]
      })]
    }), /*#__PURE__*/_jsxs(Card, {
      children: [/*#__PURE__*/_jsx(CardHeader, {
        children: /*#__PURE__*/_jsxs(CardTitle, {
          className: "flex items-center gap-2",
          children: [/*#__PURE__*/_jsx(Bell, {
            className: "h-5 w-5 text-blue-600"
          }), "Amakuru ya vuba"]
        })
      }), /*#__PURE__*/_jsx(CardContent, {
        children: /*#__PURE__*/_jsx("div", {
          className: "space-y-4",
          children: notifications.map(notification => /*#__PURE__*/_jsxs("div", {
            className: "flex items-start gap-4 rounded-lg border p-4 ".concat(notification.unread ? 'border-blue-100 bg-blue-50 dark:border-blue-900 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700'),
            children: [/*#__PURE__*/_jsxs("div", {
              className: "flex-shrink-0",
              children: [notification.type === 'info' && /*#__PURE__*/_jsx(Info, {
                className: "h-5 w-5 text-blue-600"
              }), notification.type === 'success' && /*#__PURE__*/_jsx(Check, {
                className: "h-5 w-5 text-green-600"
              }), notification.type === 'warning' && /*#__PURE__*/_jsx(Clock, {
                className: "h-5 w-5 text-amber-600"
              })]
            }), /*#__PURE__*/_jsxs("div", {
              className: "flex-1",
              children: [/*#__PURE__*/_jsxs("div", {
                className: "flex items-center justify-between",
                children: [/*#__PURE__*/_jsx("h3", {
                  className: "font-medium text-gray-900 dark:text-white",
                  children: notification.title
                }), /*#__PURE__*/_jsx("span", {
                  className: "text-sm text-gray-500 dark:text-gray-400",
                  children: notification.time
                })]
              }), /*#__PURE__*/_jsx("p", {
                className: "mt-1 text-gray-600 dark:text-gray-300",
                children: notification.message
              })]
            })]
          }, notification.id))
        })
      })]
    }), /*#__PURE__*/_jsxs(Card, {
      children: [/*#__PURE__*/_jsx(CardHeader, {
        children: /*#__PURE__*/_jsx(CardTitle, {
          children: "Igenamiterere ry'amakuru"
        })
      }), /*#__PURE__*/_jsx(CardContent, {
        children: /*#__PURE__*/_jsxs("div", {
          className: "space-y-4",
          children: [/*#__PURE__*/_jsxs("div", {
            className: "flex items-center justify-between",
            children: [/*#__PURE__*/_jsxs("div", {
              children: [/*#__PURE__*/_jsx("p", {
                className: "font-medium",
                children: "Amakuru y'ibanze"
              }), /*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-500 dark:text-gray-400",
                children: "Kwakira amakuru muri browser yawe"
              })]
            }), /*#__PURE__*/_jsxs("label", {
              className: "relative inline-flex cursor-pointer items-center",
              children: [/*#__PURE__*/_jsx("input", {
                type: "checkbox",
                className: "peer sr-only",
                defaultChecked: true
              }), /*#__PURE__*/_jsx("div", {
                className: "peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"
              })]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            className: "flex items-center justify-between",
            children: [/*#__PURE__*/_jsxs("div", {
              children: [/*#__PURE__*/_jsx("p", {
                className: "font-medium",
                children: "Amakuru kuri email"
              }), /*#__PURE__*/_jsx("p", {
                className: "text-sm text-gray-500 dark:text-gray-400",
                children: "Kwakira incamake y'amakuru buri munsi"
              })]
            }), /*#__PURE__*/_jsxs("label", {
              className: "relative inline-flex cursor-pointer items-center",
              children: [/*#__PURE__*/_jsx("input", {
                type: "checkbox",
                className: "peer sr-only"
              }), /*#__PURE__*/_jsx("div", {
                className: "peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"
              })]
            })]
          })]
        })
      })]
    }), showSendForm && /*#__PURE__*/_jsx("div", {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4",
      children: /*#__PURE__*/_jsxs("div", {
        className: "w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800",
        children: [/*#__PURE__*/_jsx("h2", {
          className: "mb-4 text-xl font-semibold",
          children: "Ohereza ubutumwa ku bakozi"
        }), /*#__PURE__*/_jsxs("form", {
          onSubmit: handleSendNotification,
          className: "space-y-4",
          children: [/*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("label", {
              className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
              children: "Umutwe w'ubutumwa"
            }), /*#__PURE__*/_jsx("input", {
              type: "text",
              className: "input mt-1",
              value: notificationForm.title,
              onChange: e => setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                title: e.target.value
              })),
              required: true
            })]
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("label", {
              className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
              children: "Ubutumwa"
            }), /*#__PURE__*/_jsx("textarea", {
              className: "input mt-1",
              rows: 4,
              value: notificationForm.message,
              onChange: e => setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                message: e.target.value
              })),
              required: true
            })]
          }), /*#__PURE__*/_jsxs("div", {
            className: "grid grid-cols-1 gap-4 sm:grid-cols-2",
            children: [/*#__PURE__*/_jsxs("div", {
              children: [/*#__PURE__*/_jsx("label", {
                className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                children: "Ubwoko bw'ubutumwa"
              }), /*#__PURE__*/_jsxs("select", {
                className: "select mt-1",
                value: notificationForm.type,
                onChange: e => setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                  type: e.target.value
                })),
                children: [/*#__PURE__*/_jsx("option", {
                  value: "info",
                  children: "Amakuru"
                }), /*#__PURE__*/_jsx("option", {
                  value: "success",
                  children: "Intsinzi"
                }), /*#__PURE__*/_jsx("option", {
                  value: "warning",
                  children: "Iburira"
                }), /*#__PURE__*/_jsx("option", {
                  value: "error",
                  children: "Ikosa"
                })]
              })]
            }), /*#__PURE__*/_jsxs("div", {
              children: [/*#__PURE__*/_jsx("label", {
                className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                children: "Akamaro k'ubutumwa"
              }), /*#__PURE__*/_jsxs("select", {
                className: "select mt-1",
                value: notificationForm.priority,
                onChange: e => setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                  priority: e.target.value
                })),
                children: [/*#__PURE__*/_jsx("option", {
                  value: "low",
                  children: "Gito"
                }), /*#__PURE__*/_jsx("option", {
                  value: "normal",
                  children: "Gisanzwe"
                }), /*#__PURE__*/_jsx("option", {
                  value: "high",
                  children: "Gikomeye"
                })]
              })]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("label", {
              className: "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2",
              children: "Abakozi bazakira ubutumwa"
            }), /*#__PURE__*/_jsxs("div", {
              className: "space-y-2",
              children: [/*#__PURE__*/_jsxs("label", {
                className: "flex items-center",
                children: [/*#__PURE__*/_jsx("input", {
                  type: "checkbox",
                  className: "mr-2",
                  checked: notificationForm.recipients.includes('all'),
                  onChange: e => {
                    if (e.target.checked) {
                      setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                        recipients: ['all']
                      }));
                    } else {
                      setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                        recipients: []
                      }));
                    }
                  }
                }), "Abakozi bose"]
              }), !notificationForm.recipients.includes('all') && employees.map(employee => /*#__PURE__*/_jsxs("label", {
                className: "flex items-center",
                children: [/*#__PURE__*/_jsx("input", {
                  type: "checkbox",
                  className: "mr-2",
                  checked: notificationForm.recipients.includes(employee.id),
                  onChange: e => {
                    if (e.target.checked) {
                      setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                        recipients: [...notificationForm.recipients, employee.id]
                      }));
                    } else {
                      setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                        recipients: notificationForm.recipients.filter(id => id !== employee.id)
                      }));
                    }
                  }
                }), /*#__PURE__*/_jsxs("div", {
                  className: "flex items-center",
                  children: [/*#__PURE__*/_jsx("img", {
                    src: employee.avatar,
                    alt: employee.name,
                    className: "h-6 w-6 rounded-full mr-2"
                  }), /*#__PURE__*/_jsxs("span", {
                    children: [employee.name, " - ", employee.role]
                  })]
                })]
              }, employee.id))]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            children: [/*#__PURE__*/_jsx("label", {
              className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
              children: "Uburyo bwo kohereza"
            }), /*#__PURE__*/_jsxs("div", {
              className: "mt-2 space-y-2",
              children: [/*#__PURE__*/_jsxs("label", {
                className: "flex items-center",
                children: [/*#__PURE__*/_jsx("input", {
                  type: "radio",
                  name: "sendMethod",
                  value: "email",
                  className: "mr-2",
                  checked: notificationForm.sendMethod === 'email',
                  onChange: e => setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                    sendMethod: e.target.value
                  }))
                }), /*#__PURE__*/_jsx(Mail, {
                  className: "h-4 w-4 mr-1"
                }), "Email gusa"]
              }), /*#__PURE__*/_jsxs("label", {
                className: "flex items-center",
                children: [/*#__PURE__*/_jsx("input", {
                  type: "radio",
                  name: "sendMethod",
                  value: "sms",
                  className: "mr-2",
                  checked: notificationForm.sendMethod === 'sms',
                  onChange: e => setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                    sendMethod: e.target.value
                  }))
                }), /*#__PURE__*/_jsx(MessageSquare, {
                  className: "h-4 w-4 mr-1"
                }), "Ubutumwa bugufi gusa"]
              }), /*#__PURE__*/_jsxs("label", {
                className: "flex items-center",
                children: [/*#__PURE__*/_jsx("input", {
                  type: "radio",
                  name: "sendMethod",
                  value: "both",
                  className: "mr-2",
                  checked: notificationForm.sendMethod === 'both',
                  onChange: e => setNotificationForm(_objectSpread(_objectSpread({}, notificationForm), {}, {
                    sendMethod: e.target.value
                  }))
                }), /*#__PURE__*/_jsx(Users, {
                  className: "h-4 w-4 mr-1"
                }), "Email n'ubutumwa bugufi"]
              })]
            })]
          }), /*#__PURE__*/_jsxs("div", {
            className: "flex justify-end gap-3",
            children: [/*#__PURE__*/_jsx(Button, {
              type: "button",
              variant: "ghost",
              onClick: () => setShowSendForm(false),
              children: "Hagarika"
            }), /*#__PURE__*/_jsx(Button, {
              type: "submit",
              children: "Ohereza ubutumwa"
            })]
          })]
        })]
      })
    })]
  });
};
export default Notifications;