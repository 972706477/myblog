"use strict";
"use client";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.Peel = Peel;
exports.createPeel = createPeel;
exports["default"] = void 0;
exports.supportsHtmlInCanvas = supportsHtmlInCanvas;
var _react = _interopRequireWildcard(require("react"));
var _objectWithoutProperties2 = _interopRequireDefault(require("@babel/runtime/helpers/objectWithoutProperties"));
var _slicedToArray2 = _interopRequireDefault(require("@babel/runtime/helpers/slicedToArray"));
var _defineProperty2 = _interopRequireDefault(require("@babel/runtime/helpers/defineProperty"));
var _excluded = ["children", "under", "className", "style"];
function _getRequireWildcardCache(e) { if ("function" != typeof WeakMap) return null; var r = new WeakMap(), t = new WeakMap(); return (_getRequireWildcardCache = function _getRequireWildcardCache(e) { return e ? t : r; })(e); }
function _interopRequireWildcard(e, r) { if (!r && e && e.__esModule) return e; if (null === e || "object" != typeof e && "function" != typeof e) return { "default": e }; var t = _getRequireWildcardCache(r); if (t && t.has(e)) return t.get(e); var n = { __proto__: null }, a = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var u in e) if ("default" !== u && {}.hasOwnProperty.call(e, u)) { var i = a ? Object.getOwnPropertyDescriptor(e, u) : null; i && (i.get || i.set) ? Object.defineProperty(n, u, i) : n[u] = e[u]; } return n["default"] = e, t && t.set(e, n), n; }
var __jsx = _react["default"].createElement;
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { (0, _defineProperty2["default"])(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t["return"] || t["return"](); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
var canvasDimensionLimits = new WeakMap();
function getCanvasPixelRatio(element, context) {
  var _window$visualViewpor;
  var scale = ((_window$visualViewpor = window.visualViewport) === null || _window$visualViewpor === void 0 ? void 0 : _window$visualViewpor.scale) || 1;
  var requested = Math.min(window.devicePixelRatio || 1, 2) * scale;
  var width = Math.max(element.clientWidth, 1);
  var height = Math.max(element.clientHeight, 1);
  var maxDimension = 8192;
  if (context) {
    var limit = canvasDimensionLimits.get(context);
    if (limit === undefined) {
      limit = Math.min(maxDimension, context.getParameter(context.MAX_TEXTURE_SIZE), context.getParameter(context.MAX_RENDERBUFFER_SIZE));
      canvasDimensionLimits.set(context, limit);
    }
    maxDimension = limit;
  }
  return Math.min(requested, maxDimension / Math.max(width, height), Math.sqrt(16777216 / (width * height)));
}
function createCanvasResizeObserver(onResize) {
  var viewport = window.visualViewport;
  var frame = 0;
  var disconnected = false;
  var schedule = function schedule() {
    if (frame || disconnected) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      onResize();
    });
  };
  var observer = new ResizeObserver(schedule);
  window.addEventListener("resize", schedule, {
    passive: true
  });
  viewport === null || viewport === void 0 || viewport.addEventListener("resize", schedule, {
    passive: true
  });
  return {
    observe: function observe(element, options) {
      observer.observe(element, options);
    },
    unobserve: function unobserve(element) {
      observer.unobserve(element);
    },
    disconnect: function disconnect() {
      disconnected = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      viewport === null || viewport === void 0 || viewport.removeEventListener("resize", schedule);
    }
  };
}
function isHtmlInCanvasBlocked() {
  var _userAgentData;
  if (typeof navigator === "undefined") return false;
  var platform = (_userAgentData = navigator.userAgentData) === null || _userAgentData === void 0 ? void 0 : _userAgentData.platform;
  return platform === "Android" || /Android/i.test(navigator.userAgent);
}
function prepareHtmlInCanvas(source, content) {
  if ("content" in source) {
    source.setAttribute("content", "drawable");
    content.setAttribute("drawable", "");
  } else {
    source.setAttribute("layoutsubtree", "");
  }
}
var captureBackdrops = new WeakMap();
function captureBackdrop(source) {
  var now = performance.now();
  var cached = captureBackdrops.get(source);
  if (cached && now - cached.at < 500) return cached.layers;
  var layers = [];
  for (var node = source; node; node = node.parentElement) {
    var color = getComputedStyle(node).backgroundColor;
    var alpha = 1;
    if (!color || color === "transparent") {
      alpha = 0;
    } else {
      var _rgba$1$split$;
      var slash = /\/\s*([\d.]+)(%?)\s*\)$/.exec(color);
      var rgba = /^rgba\(([^)]+)\)$/.exec(color);
      if (slash) alpha = Number(slash[1]) / (slash[2] ? 100 : 1);else if (rgba) alpha = Number((_rgba$1$split$ = rgba[1].split(",")[3]) !== null && _rgba$1$split$ !== void 0 ? _rgba$1$split$ : 1);
    }
    if (!(alpha > 0)) continue;
    layers.unshift(color);
    if (alpha >= 1) break;
  }
  captureBackdrops.set(source, {
    at: now,
    layers: layers
  });
  return layers;
}
function drawHtmlInCanvas(source, context, content) {
  var fillBackdrop = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : false;
  if (fillBackdrop) {
    var _iterator = _createForOfIteratorHelper(captureBackdrop(source)),
      _step;
    try {
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var color = _step.value;
        context.fillStyle = color;
        context.fillRect(0, 0, source.width, source.height);
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
  }
  var transform = context.drawElementImage(content, 0, 0);
  var canvas = source;
  if (transform && typeof canvas.updateElementGeometry === "function") {
    canvas.updateElementGeometry(content, {
      canvasTransform: transform
    });
  }
}
function createRectCache(element) {
  var current = element.getBoundingClientRect();
  var refresh = function refresh() {
    current = element.getBoundingClientRect();
  };
  var observer = new ResizeObserver(refresh);
  observer.observe(element);
  window.addEventListener("resize", refresh, {
    passive: true
  });
  window.addEventListener("scroll", refresh, {
    capture: true,
    passive: true
  });
  return {
    get current() {
      return current;
    },
    destroy: function destroy() {
      observer.disconnect();
      window.removeEventListener("resize", refresh);
      window.removeEventListener("scroll", refresh, true);
    }
  };
}
function resolveOptions(defaults, options) {
  var resolved = {};
  for (var _i = 0, _arr = Object.keys(options); _i < _arr.length; _i++) {
    var key = _arr[_i];
    var value = options[key];
    resolved[key] = value === undefined ? defaults[key] : value;
  }
  return resolved;
}
var DEFAULTS = {
  side: "left",
  mode: "cursor",
  reveal: 250,
  zone: 200,
  curl: 300,
  bow: 75,
  shade: 0.25,
  shine: 1,
  shineDistance: 1200,
  shineColor: "auto",
  bulge: 50,
  perspective: 2000,
  smoothing: 0.3
};
var SIDE_INDEX = {
  left: 0,
  right: 1,
  top: 2,
  bottom: 3
};
var SHEET_VERT = "#version 300 es\nprecision highp float;\nlayout(location = 0) in vec2 aGrid;\nuniform vec2 uRes;\nuniform float uSide;\nuniform float uPeel;\nuniform float uReveal;\nuniform float uCurl;\nuniform float uBow;\nuniform float uFocal;\nuniform float uZone;\nuniform float uBulge;\nuniform vec2 uPointer;\nout vec2 vUv;\nout float vShade;\nout vec2 vSide;\n\nconst float PI = 3.1415926;\n\nvoid main () {\n  vUv = aGrid;\n  vec2 p = aGrid * uRes;\n  float crossLen = (uSide < 1.5) ? uRes.y : uRes.x;\n  float u; float v;\n  if (uSide < 0.5) { u = p.x; v = p.y; }\n  else if (uSide < 1.5) { u = uRes.x - p.x; v = p.y; }\n  else if (uSide < 2.5) { u = p.y; v = p.x; }\n  else { u = uRes.y - p.y; v = p.x; }\n\n  float A = clamp(uPeel, 0.0, 1.0);\n  float f = A * uReveal;\n  float R = max(uCurl * A, 0.001);\n  float c0 = f + R;\n\n  float dvB = (uPointer.y - v) / max(crossLen * 0.28, 1.0);\n  float prox = clamp(1.0 - uPointer.x / max(c0 + uZone, 1.0), 0.0, 1.0);\n  float c = c0 + uBulge * A * prox * prox * exp(-dvB * dvB);\n\n  float x = u;\n  float z = 0.0;\n  float sh = 0.0;\n  if (A > 0.001 && u < c) {\n    float theta = (c - u) / R;\n    if (theta <= PI) {\n      x = c - R * sin(theta);\n      z = R * (1.0 - cos(theta));\n    } else {\n      x = c + (theta - PI) * R;\n      z = 2.0 * R;\n    }\n    sh = sin(clamp(theta, 0.0, PI));\n  }\n  z += uBow * A * sin(PI * v / max(crossLen, 1.0)) * clamp(z / max(R, 1.0), 0.0, 1.5);\n  z = clamp(z, -uFocal * 0.2, uFocal * 0.45);\n  vShade = sh * smoothstep(0.0, 0.08, A);\n  vSide = vec2(u, v);\n\n  vec2 q;\n  if (uSide < 0.5) q = vec2(x, v);\n  else if (uSide < 1.5) q = vec2(uRes.x - x, v);\n  else if (uSide < 2.5) q = vec2(v, x);\n  else q = vec2(v, uRes.y - x);\n\n  vec2 ndc = (q / uRes) * 2.0 - 1.0;\n  ndc.y = -ndc.y;\n  float w = (uFocal - z) / uFocal;\n  gl_Position = vec4(ndc, -z / uFocal, w);\n}";
var SHEET_FRAG = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nin float vShade;\nin vec2 vSide;\nout vec4 outColor;\nuniform sampler2D uContent;\nuniform float uShade;\nuniform float uMaxX;\nuniform float uShine;\nuniform vec3 uShineColor;\nuniform float uCross;\nuniform float uSpan;\nuniform vec2 uPointer;\n\nvoid main () {\n  vec2 uv = clamp(vUv, vec2(0.001), vec2(uMaxX - 0.001, 0.999));\n  vec4 tex = texture(uContent, uv);\n  float sh = 1.0 - clamp(uShade, 0.0, 1.0) * 0.7 * pow(max(vShade, 0.0), 1.3);\n  float du = max(vSide.x, 0.0);\n  float line = exp(-du / 2.5) + exp(-du / 18.0) * 0.25;\n  float dv = (vSide.y - uPointer.y) / max(uCross * 0.45, 1.0);\n  float prox = clamp(1.0 - uPointer.x / max(uSpan, 1.0), 0.0, 1.0);\n  float shine = uShine * line * exp(-dv * dv) * prox * prox;\n  vec3 rgb = mix(tex.rgb * sh, uShineColor, clamp(shine, 0.0, 1.0));\n  outColor = vec4(rgb * tex.a, tex.a);\n}";
var SEG = 96;
function supportsHtmlInCanvas() {
  if (typeof document === "undefined" || isHtmlInCanvasBlocked()) return false;
  var probe = document.createElement("canvas");
  var ctx = probe.getContext("2d");
  return Boolean(ctx && typeof ctx.drawElementImage === "function" && typeof probe.requestPaint === "function");
}
function createPeel(elements) {
  var _output$parentElement;
  var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  var config = _objectSpread(_objectSpread({}, DEFAULTS), resolveOptions(DEFAULTS, options));
  var source = elements.source,
    content = elements.content,
    output = elements.output,
    under = elements.under;
  var gl = output.getContext("webgl2", {
    alpha: true,
    depth: true,
    stencil: false,
    antialias: true,
    premultipliedAlpha: true
  });
  if (!gl || gl.isContextLost()) return null;
  var sourceCtx = source.getContext("2d");
  var paintable = source;
  var htmlInCanvas = Boolean(!isHtmlInCanvasBlocked() && source.contains(content) && sourceCtx && typeof sourceCtx.drawElementImage === "function" && typeof paintable.requestPaint === "function");
  if (htmlInCanvas) prepareHtmlInCanvas(source, content);
  var wake = function wake() {};
  var capture = function capture() {};
  if (htmlInCanvas) {
    paintable.onpaint = function () {
      return capture();
    };
  }
  function compile(type, text) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("Peel shader error:", gl.getShaderInfoLog(shader));
    }
    return shader;
  }
  function link(vertText, fragText) {
    var vert = compile(gl.VERTEX_SHADER, vertText);
    var frag = compile(gl.FRAGMENT_SHADER, fragText);
    var program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    var uniforms = {};
    var count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < count; i++) {
      var info = gl.getActiveUniform(program, i);
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
    return {
      program: program,
      vert: vert,
      frag: frag,
      uniforms: uniforms
    };
  }
  var sheet = link(SHEET_VERT, SHEET_FRAG);
  var gridVerts = new Float32Array((SEG + 1) * (SEG + 1) * 2);
  for (var y = 0; y <= SEG; y++) {
    for (var x = 0; x <= SEG; x++) {
      var i = (y * (SEG + 1) + x) * 2;
      gridVerts[i] = x / SEG;
      gridVerts[i + 1] = y / SEG;
    }
  }
  var gridIndices = new Uint32Array(SEG * SEG * 6);
  var offset = 0;
  for (var _y = 0; _y < SEG; _y++) {
    for (var _x = 0; _x < SEG; _x++) {
      var a = _y * (SEG + 1) + _x;
      var b = a + 1;
      var c = a + SEG + 1;
      var d = c + 1;
      gridIndices[offset++] = a;
      gridIndices[offset++] = c;
      gridIndices[offset++] = b;
      gridIndices[offset++] = b;
      gridIndices[offset++] = c;
      gridIndices[offset++] = d;
    }
  }
  var sheetVao = gl.createVertexArray();
  gl.bindVertexArray(sheetVao);
  var gridBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, gridVerts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridIndices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  var contentTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  var contentMaxX = 1;
  var hasTexture = false;
  if (under && htmlInCanvas) under.style.visibility = "hidden";
  capture = function capture() {
    if (!htmlInCanvas) return;
    try {
      sourceCtx.reset();
      drawHtmlInCanvas(source, sourceCtx, content);
      gl.bindTexture(gl.TEXTURE_2D, contentTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      sourceCtx.reset();
      hasTexture = true;
      wake();
    } catch (_unused) {}
  };
  function syncCanvasSize() {
    var dpr = getCanvasPixelRatio(output, gl);
    var width = Math.max(1, Math.round(output.clientWidth * dpr));
    var height = Math.max(1, Math.round(output.clientHeight * dpr));
    if (output.width !== width || output.height !== height) {
      output.width = width;
      output.height = height;
    }
    contentMaxX = Math.min(1, Math.max(0.05, content.clientWidth / Math.max(output.clientWidth, 1)));
    if (htmlInCanvas) {
      var sourceWidth = Math.max(1, Math.round(source.clientWidth * dpr));
      var sourceHeight = Math.max(1, Math.round(source.clientHeight * dpr));
      if (source.width !== sourceWidth || source.height !== sourceHeight) {
        source.width = sourceWidth;
        source.height = sourceHeight;
      }
      paintable.requestPaint();
    }
  }
  var peel = {
    a: 0,
    target: 0
  };
  var FAR = 1e4;
  var pointer = {
    u: FAR,
    v: 0,
    su: FAR,
    sv: 0
  };
  var shineRgb = [1, 1, 1];
  var probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  var probeCtx = probe.getContext("2d", {
    willReadFrequently: true
  });
  function syncShineColor() {
    if (config.shineColor !== "auto") {
      shineRgb = config.shineColor;
      return;
    }
    var luminance = 1;
    if (probeCtx) {
      var el = content;
      while (el) {
        var bg = getComputedStyle(el).backgroundColor;
        if (bg && bg !== "transparent") {
          probeCtx.clearRect(0, 0, 1, 1);
          probeCtx.fillStyle = bg;
          probeCtx.fillRect(0, 0, 1, 1);
          var _probeCtx$getImageDat = (0, _slicedToArray2["default"])(probeCtx.getImageData(0, 0, 1, 1).data, 4),
            r = _probeCtx$getImageDat[0],
            g = _probeCtx$getImageDat[1],
            _b = _probeCtx$getImageDat[2],
            _a = _probeCtx$getImageDat[3];
          if (_a > 0) {
            luminance = (0.2126 * r + 0.7152 * g + 0.0722 * _b) / 255;
            break;
          }
        }
        el = el.parentElement;
      }
    }
    shineRgb = luminance > 0.5 ? [0, 0, 0] : [1, 1, 1];
  }
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reducedMotion = motionQuery.matches;
  syncCanvasSize();
  syncShineColor();
  function render() {
    var _SIDE_INDEX$config$si;
    if (under && hasTexture && under.style.visibility === "hidden") {
      under.style.visibility = "";
    }
    var w = Math.max(output.clientWidth, 1);
    var h = Math.max(output.clientHeight, 1);
    var side = (_SIDE_INDEX$config$si = SIDE_INDEX[config.side]) !== null && _SIDE_INDEX$config$si !== void 0 ? _SIDE_INDEX$config$si : 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.useProgram(sheet.program);
    gl.bindVertexArray(sheetVao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(sheet.uniforms.uContent, 0);
    gl.uniform2f(sheet.uniforms.uRes, w, h);
    gl.uniform1f(sheet.uniforms.uSide, side);
    gl.uniform1f(sheet.uniforms.uPeel, peel.a);
    gl.uniform1f(sheet.uniforms.uReveal, Math.max(config.reveal, 0));
    gl.uniform1f(sheet.uniforms.uCurl, Math.max(config.curl, 1));
    gl.uniform1f(sheet.uniforms.uBow, config.bow);
    gl.uniform1f(sheet.uniforms.uFocal, Math.max(config.perspective, 200));
    gl.uniform1f(sheet.uniforms.uShade, config.shade);
    gl.uniform1f(sheet.uniforms.uZone, Math.max(config.zone, 1));
    gl.uniform1f(sheet.uniforms.uBulge, Math.max(config.bulge, 0));
    gl.uniform1f(sheet.uniforms.uShine, Math.max(config.shine, 0));
    gl.uniform3f(sheet.uniforms.uShineColor, shineRgb[0], shineRgb[1], shineRgb[2]);
    gl.uniform1f(sheet.uniforms.uCross, side < 1.5 ? h : w);
    gl.uniform1f(sheet.uniforms.uSpan, config.shineDistance > 0 ? config.shineDistance : side < 1.5 ? w : h);
    gl.uniform2f(sheet.uniforms.uPointer, pointer.su, pointer.sv);
    gl.uniform1f(sheet.uniforms.uMaxX, contentMaxX);
    gl.drawElements(gl.TRIANGLES, gridIndices.length, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
    gl.disable(gl.DEPTH_TEST);
  }
  function syncContentEvents() {
    var A = peel.a;
    var R = Math.max(config.curl * A, 0.001);
    var c = A * config.reveal + R + Math.max(config.bulge, 0) * A;
    var tailEnd = Math.max(c, 2 * c - Math.PI * R);
    var blocked = A > 0.02 && pointer.u < tailEnd;
    var next = blocked ? "none" : "auto";
    if (content.style.pointerEvents !== next) {
      content.style.pointerEvents = next;
    }
  }
  var raf = 0;
  var lastTime = performance.now();
  var destroyed = false;
  var running = false;
  var visible = true;
  function updateTarget() {
    if (config.mode === "hover") {
      var open = peel.target > 0.5;
      var limit = open ? peel.a * config.reveal + config.zone : config.zone;
      peel.target = pointer.u < limit ? 1 : 0;
      return;
    }
    var span = Math.max(config.zone + peel.a * config.reveal, 1);
    peel.target = Math.min(1, Math.max(0, 1 - pointer.u / span));
  }
  function frame(now) {
    if (destroyed) return;
    if (!visible) {
      running = false;
      return;
    }
    var delta = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    var tau = Math.max(config.smoothing, 1e-4);
    var k = reducedMotion ? 1 : 1 - Math.exp(-delta / tau);
    var kp = reducedMotion ? 1 : 1 - Math.exp(-delta / (tau * 0.45));
    pointer.su += (pointer.u - pointer.su) * kp;
    pointer.sv += (pointer.v - pointer.sv) * kp;
    updateTarget();
    peel.a += (peel.target - peel.a) * k;
    syncContentEvents();
    render();
    var settle = 0.5 / Math.max(config.reveal + config.curl, 1);
    if (Math.abs(peel.target - peel.a) < settle && Math.abs(pointer.u - pointer.su) < 0.5 && Math.abs(pointer.v - pointer.sv) < 0.5) {
      peel.a = peel.target;
      pointer.su = pointer.u;
      pointer.sv = pointer.v;
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (destroyed || running || !visible) return;
    running = true;
    lastTime = performance.now();
    raf = requestAnimationFrame(frame);
  }
  wake = start;
  start();
  function onMotionChange() {
    reducedMotion = motionQuery.matches;
    start();
  }
  motionQuery.addEventListener("change", onMotionChange);
  var themeTimer = 0;
  function onThemeShift() {
    syncShineColor();
    start();
    window.clearTimeout(themeTimer);
    themeTimer = window.setTimeout(function () {
      syncShineColor();
      start();
    }, 300);
  }
  var themeObserver = new MutationObserver(onThemeShift);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style", "data-theme"]
  });
  var schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  schemeQuery.addEventListener("change", onThemeShift);
  var observer = createCanvasResizeObserver(function () {
    syncCanvasSize();
    start();
  });
  observer.observe(output);
  observer.observe(content);
  var intersecting = true;
  function syncVisibility() {
    visible = intersecting && document.visibilityState !== "hidden";
    if (visible) {
      start();
    } else if (running) {
      cancelAnimationFrame(raf);
      running = false;
    }
  }
  var intersection = new IntersectionObserver(function (entries) {
    var _entries$isIntersecti, _entries;
    intersecting = (_entries$isIntersecti = (_entries = entries[entries.length - 1]) === null || _entries === void 0 ? void 0 : _entries.isIntersecting) !== null && _entries$isIntersecti !== void 0 ? _entries$isIntersecti : true;
    syncVisibility();
  });
  document.addEventListener("visibilitychange", syncVisibility);
  intersection.observe(output);
  var listenTarget = (_output$parentElement = output.parentElement) !== null && _output$parentElement !== void 0 ? _output$parentElement : output;
  function sideDistance(x, y, rect) {
    if (config.side === "right") return rect.width - x;
    if (config.side === "top") return y;
    if (config.side === "bottom") return rect.height - y;
    return x;
  }
  var rectCache = createRectCache(output);
  function onPointerMove(event) {
    if (!htmlInCanvas) return;
    var rect = rectCache.current;
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    pointer.u = sideDistance(x, y, rect);
    pointer.v = config.side === "top" || config.side === "bottom" ? x : y;
    updateTarget();
    start();
  }
  function onPointerLeave() {
    pointer.u = FAR;
    peel.target = 0;
    start();
  }
  listenTarget.addEventListener("pointermove", onPointerMove, {
    passive: true
  });
  listenTarget.addEventListener("pointerleave", onPointerLeave, {
    passive: true
  });
  return {
    setOptions: function setOptions(next) {
      next = resolveOptions(DEFAULTS, next);
      if (!Object.entries(next).some(function (_ref) {
        var _ref2 = (0, _slicedToArray2["default"])(_ref, 2),
          key = _ref2[0],
          value = _ref2[1];
        return config[key] !== value;
      })) return;
      Object.assign(config, next);
      syncShineColor();
      start();
    },
    resize: function resize() {
      syncCanvasSize();
      start();
    },
    destroy: function destroy() {
      destroyed = true;
      rectCache.destroy();
      cancelAnimationFrame(raf);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      themeObserver.disconnect();
      schemeQuery.removeEventListener("change", onThemeShift);
      window.clearTimeout(themeTimer);
      motionQuery.removeEventListener("change", onMotionChange);
      listenTarget.removeEventListener("pointermove", onPointerMove);
      listenTarget.removeEventListener("pointerleave", onPointerLeave);
      content.style.pointerEvents = "";
      if (under) under.style.visibility = "";
      gl.deleteTexture(contentTexture);
      gl.deleteProgram(sheet.program);
      gl.deleteShader(sheet.vert);
      gl.deleteShader(sheet.frag);
      gl.deleteBuffer(gridBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteVertexArray(sheetVao);
      if (htmlInCanvas) paintable.onpaint = null;
    }
  };
}
var emptySubscribe = function emptySubscribe() {
  return function () {};
};
function Peel(_ref3) {
  var children = _ref3.children,
    under = _ref3.under,
    className = _ref3.className,
    style = _ref3.style,
    options = (0, _objectWithoutProperties2["default"])(_ref3, _excluded);
  var sourceRef = (0, _react.useRef)(null);
  var contentRef = (0, _react.useRef)(null);
  var outputRef = (0, _react.useRef)(null);
  var underRef = (0, _react.useRef)(null);
  var instanceRef = (0, _react.useRef)(null);
  var _useState = (0, _react.useState)(options),
    initialOptions = _useState[0];
  var _useState2 = (0, _react.useState)(false),
    failed = _useState2[0],
    setFailed = _useState2[1];
  var supported = (0, _react.useSyncExternalStore)(emptySubscribe, supportsHtmlInCanvas, function () {
    return false;
  });
  var _native = supported && !failed;
  (0, _react.useEffect)(function () {
    var _underRef$current;
    var source = sourceRef.current;
    var content = contentRef.current;
    var output = outputRef.current;
    if (!source || !content || !output) return;
    instanceRef.current = createPeel({
      source: source,
      content: content,
      output: output,
      under: (_underRef$current = underRef.current) !== null && _underRef$current !== void 0 ? _underRef$current : undefined
    }, initialOptions);
    if (_native && !instanceRef.current) setFailed(true);
    return function () {
      var _instanceRef$current;
      (_instanceRef$current = instanceRef.current) === null || _instanceRef$current === void 0 || _instanceRef$current.destroy();
      instanceRef.current = null;
    };
  }, [initialOptions, _native]);
  (0, _react.useEffect)(function () {
    var _instanceRef$current2;
    (_instanceRef$current2 = instanceRef.current) === null || _instanceRef$current2 === void 0 || _instanceRef$current2.setOptions(options);
  });
  return __jsx("div", {
    className: className,
    style: _objectSpread({
      position: "relative"
    }, style)
  }, _native ? __jsx("div", {
    ref: underRef,
    style: {
      position: "absolute",
      inset: 0,
      overflow: "hidden",
      visibility: "hidden"
    }
  }, under) : null, __jsx("canvas", {
    ref: sourceRef
    // @ts-expect-error experimental html-in-canvas attribute
    ,
    layoutsubtree: "true",
    suppressHydrationWarning: true,
    style: _native ? {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none"
    } : {
      display: "none"
    }
  }, _native ? __jsx("div", {
    ref: contentRef,
    style: {
      position: "relative",
      width: "100%",
      height: "100%",
      overflow: "hidden",
      pointerEvents: "auto"
    }
  }, children) : null), !_native ? __jsx("div", {
    ref: contentRef,
    style: {
      position: "relative",
      width: "100%",
      height: "100%",
      overflow: "hidden"
    }
  }, children) : null, __jsx("canvas", {
    ref: outputRef,
    "aria-hidden": true,
    style: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none"
    }
  }));
}
var _default = exports["default"] = Peel;