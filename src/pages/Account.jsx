import React from 'react';
import { Camera, Key, Mail, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var Account = () => {
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-6 animate-fade-in",
    children: [/*#__PURE__*/_jsx("h1", {
      className: "text-2xl font-semibold text-gray-900 dark:text-white",
      children: "Account Settings"
    }), /*#__PURE__*/_jsxs("div", {
      className: "grid grid-cols-1 gap-6 lg:grid-cols-3",
      children: [/*#__PURE__*/_jsx(Card, {
        className: "lg:col-span-1",
        children: /*#__PURE__*/_jsx(CardContent, {
          className: "pt-6",
          children: /*#__PURE__*/_jsxs("div", {
            className: "text-center",
            children: [/*#__PURE__*/_jsxs("div", {
              className: "relative mx-auto h-32 w-32",
              children: [/*#__PURE__*/_jsx("div", {
                className: "h-full w-full rounded-full bg-blue-600 text-white flex items-center justify-center text-4xl font-bold",
                children: "A"
              }), /*#__PURE__*/_jsx("button", {
                className: "absolute bottom-0 right-0 rounded-full bg-blue-600 p-2 text-white hover:bg-blue-700",
                children: /*#__PURE__*/_jsx(Camera, {
                  className: "h-5 w-5"
                })
              })]
            }), /*#__PURE__*/_jsx("h2", {
              className: "mt-4 text-xl font-semibold",
              children: "Admin User"
            }), /*#__PURE__*/_jsx("p", {
              className: "text-sm text-gray-500 dark:text-gray-400",
              children: "admin@edumanage.com"
            })]
          })
        })
      }), /*#__PURE__*/_jsxs("div", {
        className: "space-y-6 lg:col-span-2",
        children: [/*#__PURE__*/_jsxs(Card, {
          children: [/*#__PURE__*/_jsx(CardHeader, {
            children: /*#__PURE__*/_jsxs(CardTitle, {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(User, {
                className: "h-5 w-5 text-blue-600"
              }), "Personal Information"]
            })
          }), /*#__PURE__*/_jsx(CardContent, {
            children: /*#__PURE__*/_jsxs("form", {
              className: "space-y-4",
              children: [/*#__PURE__*/_jsxs("div", {
                className: "grid grid-cols-1 gap-4 sm:grid-cols-2",
                children: [/*#__PURE__*/_jsxs("div", {
                  children: [/*#__PURE__*/_jsx("label", {
                    className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                    children: "First Name"
                  }), /*#__PURE__*/_jsx("input", {
                    type: "text",
                    className: "input mt-1",
                    defaultValue: "Admin"
                  })]
                }), /*#__PURE__*/_jsxs("div", {
                  children: [/*#__PURE__*/_jsx("label", {
                    className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                    children: "Last Name"
                  }), /*#__PURE__*/_jsx("input", {
                    type: "text",
                    className: "input mt-1",
                    defaultValue: "User"
                  })]
                })]
              }), /*#__PURE__*/_jsx(Button, {
                variant: "primary",
                children: "Save Changes"
              })]
            })
          })]
        }), /*#__PURE__*/_jsxs(Card, {
          children: [/*#__PURE__*/_jsx(CardHeader, {
            children: /*#__PURE__*/_jsxs(CardTitle, {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(Mail, {
                className: "h-5 w-5 text-blue-600"
              }), "Contact Information"]
            })
          }), /*#__PURE__*/_jsx(CardContent, {
            children: /*#__PURE__*/_jsxs("form", {
              className: "space-y-4",
              children: [/*#__PURE__*/_jsxs("div", {
                children: [/*#__PURE__*/_jsx("label", {
                  className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                  children: "Email Address"
                }), /*#__PURE__*/_jsx("input", {
                  type: "email",
                  className: "input mt-1",
                  defaultValue: "admin@edumanage.com"
                })]
              }), /*#__PURE__*/_jsxs("div", {
                children: [/*#__PURE__*/_jsx("label", {
                  className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                  children: "Phone Number"
                }), /*#__PURE__*/_jsx("input", {
                  type: "tel",
                  className: "input mt-1",
                  defaultValue: "+1 (555) 123-4567"
                })]
              }), /*#__PURE__*/_jsx(Button, {
                variant: "primary",
                children: "Update Contact Info"
              })]
            })
          })]
        }), /*#__PURE__*/_jsxs(Card, {
          children: [/*#__PURE__*/_jsx(CardHeader, {
            children: /*#__PURE__*/_jsxs(CardTitle, {
              className: "flex items-center gap-2",
              children: [/*#__PURE__*/_jsx(Key, {
                className: "h-5 w-5 text-blue-600"
              }), "Change Password"]
            })
          }), /*#__PURE__*/_jsx(CardContent, {
            children: /*#__PURE__*/_jsxs("form", {
              className: "space-y-4",
              children: [/*#__PURE__*/_jsxs("div", {
                children: [/*#__PURE__*/_jsx("label", {
                  className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                  children: "Current Password"
                }), /*#__PURE__*/_jsx("input", {
                  type: "password",
                  className: "input mt-1"
                })]
              }), /*#__PURE__*/_jsxs("div", {
                children: [/*#__PURE__*/_jsx("label", {
                  className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                  children: "New Password"
                }), /*#__PURE__*/_jsx("input", {
                  type: "password",
                  className: "input mt-1"
                })]
              }), /*#__PURE__*/_jsxs("div", {
                children: [/*#__PURE__*/_jsx("label", {
                  className: "block text-sm font-medium text-gray-700 dark:text-gray-300",
                  children: "Confirm New Password"
                }), /*#__PURE__*/_jsx("input", {
                  type: "password",
                  className: "input mt-1"
                })]
              }), /*#__PURE__*/_jsx(Button, {
                variant: "primary",
                children: "Change Password"
              })]
            })
          })]
        })]
      })]
    })]
  });
};
export default Account;