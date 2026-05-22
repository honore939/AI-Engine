function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
import React, { useState, useRef } from 'react';
import { Camera, Upload, X, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
var CameraCapture = _ref => {
  var onImageCapture = _ref.onImageCapture,
    onClose = _ref.onClose;
  var _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    isCamera = _useState2[0],
    setIsCamera = _useState2[1];
  var _useState3 = useState(null),
    _useState4 = _slicedToArray(_useState3, 2),
    capturedImage = _useState4[0],
    setCapturedImage = _useState4[1];
  var _useState5 = useState(null),
    _useState6 = _slicedToArray(_useState5, 2),
    stream = _useState6[0],
    setStream = _useState6[1];
  var _useState7 = useState(false),
    _useState8 = _slicedToArray(_useState7, 2),
    isLoading = _useState8[0],
    setIsLoading = _useState8[1];
  var videoRef = useRef(null);
  var canvasRef = useRef(null);
  var fileInputRef = useRef(null);
  var startCamera = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator(function* () {
      try {
        setIsLoading(true);
        var mediaStream = yield navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: {
              ideal: 640
            },
            height: {
              ideal: 480
            }
          }
        });
        setStream(mediaStream);
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
        setIsCamera(true);
      } catch (_unused) {
        alert('Could not open camera. Please allow camera access.');
      } finally {
        setIsLoading(false);
      }
    });
    return function startCamera() {
      return _ref2.apply(this, arguments);
    };
  }();
  var stopCamera = () => {
    stream === null || stream === void 0 || stream.getTracks().forEach(t => t.stop());
    setStream(null);
    setIsCamera(false);
  };
  var capturePhoto = () => {
    var _canvas$getContext;
    if (!videoRef.current || !canvasRef.current) return;
    var canvas = canvasRef.current;
    var video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    (_canvas$getContext = canvas.getContext('2d')) === null || _canvas$getContext === void 0 || _canvas$getContext.drawImage(video, 0, 0);
    setCapturedImage(canvas.toDataURL('image/jpeg', 0.8));
    stopCamera();
  };
  var handleFileSelect = e => {
    var _e$target$files;
    var file = (_e$target$files = e.target.files) === null || _e$target$files === void 0 ? void 0 : _e$target$files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Image too large (max 5 MB).');
      return;
    }
    var reader = new FileReader();
    reader.onload = ev => {
      var _ev$target;
      return setCapturedImage((_ev$target = ev.target) === null || _ev$target === void 0 ? void 0 : _ev$target.result);
    };
    reader.readAsDataURL(file);
  };
  var confirmImage = () => {
    if (!capturedImage) return;
    fetch(capturedImage).then(r => r.blob()).then(blob => {
      onImageCapture(new File([blob], 'profile-photo.jpg', {
        type: 'image/jpeg'
      }));
      onClose();
    });
  };
  return /*#__PURE__*/_jsx("div", {
    className: "fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4",
    children: /*#__PURE__*/_jsxs("div", {
      className: "w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "mb-4 flex items-center justify-between",
        children: [/*#__PURE__*/_jsx("h2", {
          className: "text-xl font-semibold text-gray-900 dark:text-white",
          children: "Add Profile Photo"
        }), /*#__PURE__*/_jsx("button", {
          onClick: onClose,
          className: "rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-700",
          children: /*#__PURE__*/_jsx(X, {
            className: "h-5 w-5"
          })
        })]
      }), isLoading && /*#__PURE__*/_jsx("div", {
        className: "py-8 text-center",
        children: /*#__PURE__*/_jsx("div", {
          className: "mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"
        })
      }), !isCamera && !capturedImage && !isLoading && /*#__PURE__*/_jsxs("div", {
        className: "space-y-3",
        children: [/*#__PURE__*/_jsxs(Button, {
          onClick: startCamera,
          className: "w-full gap-2",
          variant: "primary",
          children: [/*#__PURE__*/_jsx(Camera, {
            className: "h-5 w-5"
          }), " Take photo with camera"]
        }), /*#__PURE__*/_jsxs(Button, {
          onClick: () => {
            var _fileInputRef$current;
            return (_fileInputRef$current = fileInputRef.current) === null || _fileInputRef$current === void 0 ? void 0 : _fileInputRef$current.click();
          },
          className: "w-full gap-2",
          variant: "secondary",
          children: [/*#__PURE__*/_jsx(Upload, {
            className: "h-5 w-5"
          }), " Upload from device"]
        }), /*#__PURE__*/_jsx("input", {
          ref: fileInputRef,
          type: "file",
          accept: "image/*",
          onChange: handleFileSelect,
          className: "hidden"
        })]
      }), isCamera && !capturedImage && /*#__PURE__*/_jsxs("div", {
        className: "space-y-4",
        children: [/*#__PURE__*/_jsx("video", {
          ref: videoRef,
          autoPlay: true,
          playsInline: true,
          className: "w-full rounded-lg"
        }), /*#__PURE__*/_jsx("canvas", {
          ref: canvasRef,
          className: "hidden"
        }), /*#__PURE__*/_jsxs("div", {
          className: "flex gap-3",
          children: [/*#__PURE__*/_jsx(Button, {
            onClick: stopCamera,
            variant: "ghost",
            className: "flex-1",
            children: "Cancel"
          }), /*#__PURE__*/_jsxs(Button, {
            onClick: capturePhoto,
            variant: "primary",
            className: "flex-1 gap-2",
            children: [/*#__PURE__*/_jsx(Camera, {
              className: "h-4 w-4"
            }), " Capture"]
          })]
        })]
      }), capturedImage && /*#__PURE__*/_jsxs("div", {
        className: "space-y-4",
        children: [/*#__PURE__*/_jsx("img", {
          src: capturedImage,
          alt: "Preview",
          className: "max-h-64 w-full rounded-lg object-cover"
        }), /*#__PURE__*/_jsxs("div", {
          className: "flex gap-3",
          children: [/*#__PURE__*/_jsxs(Button, {
            onClick: () => {
              setCapturedImage(null);
              startCamera();
            },
            variant: "ghost",
            className: "flex-1 gap-2",
            children: [/*#__PURE__*/_jsx(RotateCcw, {
              className: "h-4 w-4"
            }), " Retake"]
          }), /*#__PURE__*/_jsx(Button, {
            onClick: confirmImage,
            variant: "primary",
            className: "flex-1",
            children: "Use this photo"
          })]
        })]
      })]
    })
  });
};
export default CameraCapture;