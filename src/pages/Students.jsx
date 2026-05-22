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
import { useNavigate } from 'react-router-dom';
import { DownloadCloud, Search, UserPlus } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import StudentForm from '../components/students/StudentForm';
import DeleteConfirmation from '../components/students/DeleteConfirmation';
import { students as initialStudents } from '../data/mockData';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var Students = () => {
  var navigate = useNavigate();
  var _useState = useState(initialStudents),
    _useState2 = _slicedToArray(_useState, 2),
    students = _useState2[0],
    setStudents = _useState2[1];
  var _useState3 = useState(''),
    _useState4 = _slicedToArray(_useState3, 2),
    searchQuery = _useState4[0],
    setSearchQuery = _useState4[1];
  var _useState5 = useState(false),
    _useState6 = _slicedToArray(_useState5, 2),
    showAddForm = _useState6[0],
    setShowAddForm = _useState6[1];
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    showEditForm = _useState8[0],
    setShowEditForm = _useState8[1];
  var _useState9 = useState(false),
    _useState0 = _slicedToArray(_useState9, 2),
    showDeleteConfirm = _useState0[0],
    setShowDeleteConfirm = _useState0[1];
  var _useState1 = useState(null),
    _useState10 = _slicedToArray(_useState1, 2),
    selectedStudent = _useState10[0],
    setSelectedStudent = _useState10[1];
  var handleAddStudent = data => {
    var newStudent = _objectSpread(_objectSpread({}, data), {}, {
      id: (students.length + 1).toString(),
      courses: [],
      attendance: 100,
      gpa: 0.0,
      status: 'Active',
      avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=150'
    });
    setStudents([...students, newStudent]);
    setShowAddForm(false);
  };
  var handleEditStudent = data => {
    var updatedStudents = students.map(student => student.id === selectedStudent.id ? _objectSpread(_objectSpread({}, student), data) : student);
    setStudents(updatedStudents);
    setShowEditForm(false);
    setSelectedStudent(null);
  };
  var handleDeleteStudent = () => {
    var updatedStudents = students.filter(student => student.id !== selectedStudent.id);
    setStudents(updatedStudents);
    setShowDeleteConfirm(false);
    setSelectedStudent(null);
  };
  var columns = [{
    id: 'name',
    header: 'Name',
    cell: student => /*#__PURE__*/_jsxs("div", {
      className: "flex items-center",
      children: [/*#__PURE__*/_jsx("div", {
        className: "h-10 w-10 flex-shrink-0",
        children: /*#__PURE__*/_jsx("img", {
          className: "h-10 w-10 rounded-full object-cover",
          src: student.avatar,
          alt: student.name
        })
      }), /*#__PURE__*/_jsxs("div", {
        className: "ml-4",
        children: [/*#__PURE__*/_jsx("div", {
          className: "font-medium text-gray-900 dark:text-white",
          children: student.name
        }), /*#__PURE__*/_jsxs("div", {
          className: "text-sm text-gray-500 dark:text-gray-400",
          children: ["ID: ", student.id]
        })]
      })]
    }),
    sortable: true
  }, {
    id: 'grade',
    header: 'Grade',
    cell: student => /*#__PURE__*/_jsxs("div", {
      className: "text-center",
      children: [/*#__PURE__*/_jsx("span", {
        className: "font-medium",
        children: student.grade
      }), /*#__PURE__*/_jsxs("span", {
        className: "ml-1 text-xs text-gray-500 dark:text-gray-400",
        children: ["(", student.section, ")"]
      })]
    }),
    sortable: true
  }, {
    id: 'email',
    header: 'Contact',
    cell: student => /*#__PURE__*/_jsxs("div", {
      children: [/*#__PURE__*/_jsx("div", {
        className: "text-sm",
        children: student.email
      }), /*#__PURE__*/_jsx("div", {
        className: "text-sm text-gray-500 dark:text-gray-400",
        children: student.phone
      })]
    }),
    sortable: true
  }, {
    id: 'attendance',
    header: 'Attendance',
    cell: student => /*#__PURE__*/_jsxs("div", {
      className: "flex items-center",
      children: [/*#__PURE__*/_jsx("div", {
        className: "mr-2 h-2 w-full max-w-[100px] rounded-full bg-gray-200 dark:bg-gray-700",
        children: /*#__PURE__*/_jsx("div", {
          className: "h-2 rounded-full bg-green-500",
          style: {
            width: "".concat(student.attendance, "%")
          }
        })
      }), /*#__PURE__*/_jsxs("span", {
        children: [student.attendance, "%"]
      })]
    }),
    sortable: true
  }, {
    id: 'gpa',
    header: 'GPA',
    cell: student => /*#__PURE__*/_jsx("div", {
      className: "text-center font-medium",
      children: student.gpa.toFixed(1)
    }),
    sortable: true
  }, {
    id: 'status',
    header: 'Status',
    cell: student => {
      var variant = 'gray';
      switch (student.status) {
        case 'Active':
          variant = 'green';
          break;
        case 'Inactive':
          variant = 'red';
          break;
        case 'Suspended':
          variant = 'yellow';
          break;
        case 'Transferred':
          variant = 'blue';
          break;
      }
      return /*#__PURE__*/_jsx(Badge, {
        variant: variant,
        children: student.status
      });
    },
    sortable: true
  }, {
    id: 'actions',
    header: 'Actions',
    cell: student => /*#__PURE__*/_jsxs("div", {
      className: "flex gap-2",
      children: [/*#__PURE__*/_jsx(Button, {
        variant: "ghost",
        size: "sm",
        onClick: e => {
          e.stopPropagation();
          setSelectedStudent(student);
          setShowEditForm(true);
        },
        children: "Edit"
      }), /*#__PURE__*/_jsx(Button, {
        variant: "ghost",
        size: "sm",
        onClick: e => {
          e.stopPropagation();
          setSelectedStudent(student);
          setShowDeleteConfirm(true);
        },
        children: "Delete"
      })]
    })
  }];
  var handleViewStudent = student => {
    navigate("/students/".concat(student.id));
  };
  return /*#__PURE__*/_jsxs("div", {
    className: "space-y-6 animate-fade-in",
    children: [/*#__PURE__*/_jsxs("div", {
      className: "flex flex-col sm:flex-row sm:items-center sm:justify-between",
      children: [/*#__PURE__*/_jsx("h1", {
        className: "text-2xl font-semibold text-gray-900 dark:text-white",
        children: "Students"
      }), /*#__PURE__*/_jsxs("div", {
        className: "mt-4 flex gap-3 sm:mt-0",
        children: [/*#__PURE__*/_jsxs(Button, {
          size: "sm",
          variant: "ghost",
          className: "gap-2",
          children: [/*#__PURE__*/_jsx(DownloadCloud, {
            className: "h-4 w-4"
          }), "Export"]
        }), /*#__PURE__*/_jsxs(Button, {
          size: "sm",
          variant: "primary",
          className: "gap-2",
          onClick: () => setShowAddForm(true),
          children: [/*#__PURE__*/_jsx(UserPlus, {
            className: "h-4 w-4"
          }), "Add Student"]
        })]
      })]
    }), /*#__PURE__*/_jsxs("div", {
      className: "rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800",
      children: [/*#__PURE__*/_jsx("div", {
        className: "border-b border-gray-200 p-4 dark:border-gray-700",
        children: /*#__PURE__*/_jsxs("div", {
          className: "relative",
          children: [/*#__PURE__*/_jsx("div", {
            className: "pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3",
            children: /*#__PURE__*/_jsx(Search, {
              className: "h-4 w-4 text-gray-400"
            })
          }), /*#__PURE__*/_jsx("input", {
            type: "text",
            className: "input pl-10",
            placeholder: "Search students by name, ID, or class...",
            value: searchQuery,
            onChange: e => setSearchQuery(e.target.value)
          })]
        })
      }), /*#__PURE__*/_jsx(DataTable, {
        data: students,
        columns: columns,
        onRowClick: handleViewStudent
      }), /*#__PURE__*/_jsx("div", {
        className: "border-t border-gray-200 p-4 text-right dark:border-gray-700",
        children: /*#__PURE__*/_jsxs("p", {
          className: "text-sm text-gray-500 dark:text-gray-400",
          children: ["Showing ", students.length, " of ", students.length, " students"]
        })
      })]
    }), showAddForm && /*#__PURE__*/_jsx(StudentForm, {
      onSubmit: handleAddStudent,
      onCancel: () => setShowAddForm(false)
    }), showEditForm && selectedStudent && /*#__PURE__*/_jsx(StudentForm, {
      onSubmit: handleEditStudent,
      onCancel: () => {
        setShowEditForm(false);
        setSelectedStudent(null);
      },
      initialData: selectedStudent,
      isEdit: true
    }), showDeleteConfirm && selectedStudent && /*#__PURE__*/_jsx(DeleteConfirmation, {
      title: "Delete Student",
      message: "Are you sure you want to delete ".concat(selectedStudent.name, "? This action cannot be undone."),
      onConfirm: handleDeleteStudent,
      onCancel: () => {
        setShowDeleteConfirm(false);
        setSelectedStudent(null);
      }
    })]
  });
};
export default Students;