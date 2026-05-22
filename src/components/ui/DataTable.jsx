function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { cn } from '../../utils/cn';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
function DataTable(_ref) {
  var data = _ref.data,
    columns = _ref.columns,
    _ref$searchable = _ref.searchable,
    searchable = _ref$searchable === void 0 ? false : _ref$searchable,
    _ref$searchPlaceholde = _ref.searchPlaceholder,
    searchPlaceholder = _ref$searchPlaceholde === void 0 ? 'Search...' : _ref$searchPlaceholde,
    className = _ref.className,
    onRowClick = _ref.onRowClick;
  var _useState = useState(null),
    _useState2 = _slicedToArray(_useState, 2),
    sortColumn = _useState2[0],
    setSortColumn = _useState2[1];
  var _useState3 = useState('asc'),
    _useState4 = _slicedToArray(_useState3, 2),
    sortDirection = _useState4[0],
    setSortDirection = _useState4[1];
  var _useState5 = useState(''),
    _useState6 = _slicedToArray(_useState5, 2),
    searchQuery = _useState6[0],
    setSearchQuery = _useState6[1];
  var handleSort = columnId => {
    if (sortColumn === columnId) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnId);
      setSortDirection('asc');
    }
  };

  // Function to filter data based on search query
  var filteredData = React.useMemo(() => {
    if (!searchQuery) return data;
    return data.filter(item => {
      // Convert item to string representation for simple searching
      var itemStr = JSON.stringify(item).toLowerCase();
      return itemStr.includes(searchQuery.toLowerCase());
    });
  }, [data, searchQuery]);

  // Function to sort data
  var sortedData = React.useMemo(() => {
    if (!sortColumn) return filteredData;
    return [...filteredData].sort((a, b) => {
      if (a[sortColumn] === b[sortColumn]) return 0;
      var comparison = a[sortColumn] < b[sortColumn] ? -1 : 1;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredData, sortColumn, sortDirection]);
  return /*#__PURE__*/_jsxs("div", {
    className: cn('overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700', className),
    children: [searchable && /*#__PURE__*/_jsx("div", {
      className: "border-b border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800",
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
          placeholder: searchPlaceholder,
          value: searchQuery,
          onChange: e => setSearchQuery(e.target.value)
        })]
      })
    }), /*#__PURE__*/_jsx("div", {
      className: "overflow-x-auto",
      children: /*#__PURE__*/_jsxs("table", {
        className: "min-w-full divide-y divide-gray-200 dark:divide-gray-700",
        children: [/*#__PURE__*/_jsx("thead", {
          className: "bg-gray-50 dark:bg-gray-700",
          children: /*#__PURE__*/_jsx("tr", {
            children: columns.map(column => /*#__PURE__*/_jsx("th", {
              scope: "col",
              className: "px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300",
              children: column.sortable ? /*#__PURE__*/_jsxs("button", {
                className: "group inline-flex items-center gap-1",
                onClick: () => handleSort(column.id),
                children: [column.header, /*#__PURE__*/_jsx("span", {
                  className: "ml-1",
                  children: sortColumn === column.id ? sortDirection === 'asc' ? /*#__PURE__*/_jsx(ChevronUp, {
                    className: "h-4 w-4"
                  }) : /*#__PURE__*/_jsx(ChevronDown, {
                    className: "h-4 w-4"
                  }) : /*#__PURE__*/_jsx("div", {
                    className: "h-4 w-4 text-gray-200 opacity-0 group-hover:opacity-100 dark:text-gray-600",
                    children: /*#__PURE__*/_jsx(ChevronDown, {
                      className: "h-4 w-4"
                    })
                  })
                })]
              }) : column.header
            }, column.id))
          })
        }), /*#__PURE__*/_jsx("tbody", {
          className: "divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800",
          children: sortedData.length > 0 ? sortedData.map(item => /*#__PURE__*/_jsx("tr", {
            className: cn('transition-colors hover:bg-gray-50 dark:hover:bg-gray-700', onRowClick && 'cursor-pointer'),
            onClick: () => onRowClick && onRowClick(item),
            children: columns.map(column => /*#__PURE__*/_jsx("td", {
              className: "whitespace-nowrap px-6 py-4 text-sm text-gray-900 dark:text-white",
              children: column.cell(item)
            }, "".concat(item.id, "-").concat(column.id)))
          }, item.id)) : /*#__PURE__*/_jsx("tr", {
            children: /*#__PURE__*/_jsx("td", {
              colSpan: columns.length,
              className: "px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400",
              children: "No data available"
            })
          })
        })]
      })
    })]
  });
}
export default DataTable;