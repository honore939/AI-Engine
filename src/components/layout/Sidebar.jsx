import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Package, CreditCard, Receipt, FileText, TrendingUp, Home, User, X, DollarSign, Brain, Link2, Settings, ShoppingCart, Star } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';
import { API_BASE } from '../../services/baseUrl';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
var Sidebar = _ref => {
  var open = _ref.open,
    setOpen = _ref.setOpen;
  var location = useLocation();
  var _useAuth = useAuth(),
    user = _useAuth.user;
  var avatarUrl = (user === null || user === void 0 ? void 0 : user.avatarUrl) ? "".concat(API_BASE).concat(user.avatarUrl) : null;
  var role = (user === null || user === void 0 ? void 0 : user.role) || (user === null || user === void 0 ? void 0 : user.urwego) || 'employee';
  var navigation = [{
    name: 'Dashboard',
    href: '/',
    icon: Home
  }, {
    name: 'Products',
    href: '/products',
    icon: Package
  }, {
    name: 'Record Sale',
    href: '/sales',
    icon: ShoppingCart
  }, {
    name: 'Transactions',
    href: '/transactions',
    icon: CreditCard
  }, {
    name: 'Expenses',
    href: '/expenses',
    icon: Receipt
  }, {
    name: 'Income Statement',
    href: '/income-statement',
    icon: FileText
  }, {
    name: 'Profit & Loss',
    href: '/profit-loss',
    icon: TrendingUp
  }, {
    name: 'Reports',
    href: '/reports',
    icon: BarChart3
  }, {
    name: 'AI Analytics',
    href: '/analytics',
    icon: Brain
  }, {
    name: 'Blockchain Ledger',
    href: '/blockchain',
    icon: Link2
  }, {
    name: 'Profile',
    href: '/profile',
    icon: User
  }, {
    name: 'Settings',
    href: '/settings',
    icon: Settings
  }, {
    name: 'Subscription',
    href: '/subscription',
    icon: Star,
    adminOnly: false
  }];
  return /*#__PURE__*/_jsxs(_Fragment, {
    children: [open && /*#__PURE__*/_jsx("div", {
      className: "fixed inset-0 z-40 bg-gray-600 bg-opacity-75 transition-opacity md:hidden",
      onClick: () => setOpen(false)
    }), /*#__PURE__*/_jsxs("aside", {
      className: cn('fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white transition-transform duration-300 ease-in-out dark:bg-gray-800 md:relative md:translate-x-0', open ? 'translate-x-0' : '-translate-x-full'),
      children: [/*#__PURE__*/_jsxs("div", {
        className: "flex flex-1 flex-col overflow-y-auto border-r border-gray-200 pt-5 dark:border-gray-700",
        children: [/*#__PURE__*/_jsxs("div", {
          className: "flex items-center justify-between px-4",
          children: [/*#__PURE__*/_jsxs(Link, {
            to: "/",
            className: "flex items-center",
            children: [/*#__PURE__*/_jsx("div", {
              className: "flex items-center justify-center w-8 h-8 rounded-lg bg-primary-700",
              children: /*#__PURE__*/_jsx(DollarSign, {
                className: "h-5 w-5 text-white"
              })
            }), /*#__PURE__*/_jsx("span", {
              className: "ml-2 text-xl font-bold text-gray-900 dark:text-white",
              children: "OptiFinance"
            })]
          }), /*#__PURE__*/_jsx("button", {
            onClick: () => setOpen(false),
            className: "btn-ghost btn rounded-md p-2 md:hidden",
            "aria-label": "Close sidebar",
            children: /*#__PURE__*/_jsx(X, {
              className: "h-6 w-6"
            })
          })]
        }), /*#__PURE__*/_jsx("nav", {
          className: "mt-8 flex-1 space-y-1 px-2",
          children: navigation.map(item => {
            var isActive = location.pathname === item.href;
            return /*#__PURE__*/_jsxs(Link, {
              to: item.href,
              className: cn('group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors', isActive ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white'),
              onClick: () => setOpen(false),
              children: [/*#__PURE__*/_jsx(item.icon, {
                className: cn('mr-3 h-5 w-5 flex-shrink-0', isActive ? 'text-blue-600 dark:text-blue-300' : 'text-gray-400 group-hover:text-gray-500 dark:text-gray-400 dark:group-hover:text-white')
              }), item.name]
            }, item.name);
          })
        })]
      }), /*#__PURE__*/_jsx("div", {
        className: "border-t border-gray-200 p-4 dark:border-gray-700",
        children: /*#__PURE__*/_jsxs("div", {
          className: "flex items-center",
          children: [/*#__PURE__*/_jsx("div", {
            className: "flex-shrink-0",
            children: avatarUrl ? /*#__PURE__*/_jsx("img", {
              className: "h-8 w-8 rounded-full object-cover",
              src: avatarUrl,
              alt: (user === null || user === void 0 ? void 0 : user.amazina) || 'User'
            }) : /*#__PURE__*/_jsx("div", {
              className: "h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold",
              children: ((user === null || user === void 0 ? void 0 : user.amazina) || 'U').charAt(0).toUpperCase()
            })
          }), /*#__PURE__*/_jsxs("div", {
            className: "ml-3",
            children: [/*#__PURE__*/_jsx("p", {
              className: "text-sm font-medium text-gray-900 dark:text-white",
              children: (user === null || user === void 0 ? void 0 : user.amazina) || 'Umukoresha'
            }), /*#__PURE__*/_jsx("p", {
              className: "text-xs text-gray-500 dark:text-gray-400",
              children: (user === null || user === void 0 ? void 0 : user.email) || ''
            })]
          })]
        })
      })]
    })]
  });
};
export default Sidebar;