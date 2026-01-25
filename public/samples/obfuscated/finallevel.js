;
(function () {
  ;
  (function () {
    for (var a = 0, b = ["ms", "moz", "webkit", "o"], c = 0; c < b.length && !window.requestAnimationFrame; ++c) window.requestAnimationFrame = window[b[c] + "RequestAnimationFrame"], window.cancelAnimationFrame = window[b[c] + "CancelAnimationFrame"] || window[b[c] + "CancelRequestAnimationFrame"];
    window.requestAnimationFrame || (window.requestAnimationFrame = function (b) {
      var c = (new Date).getTime(), f = Math.max(0, 16 - (c - a)), k = window.setTimeout(function () {
        b(c + f);
      }, f);
      a = c + f;
      return k;
    });
    window.cancelAnimationFrame || (window.cancelAnimationFrame = function (a) {
      clearTimeout(a);
    });
  }());
  function aa() {
    this.ma = this.d = null;
    this.Aa = {};
    this.Md = null;
    return this;
  }
  aa.prototype = {};
  function ba() {
    for (var a = "", b = 0; 7 > b; b++) a += "0123456789ABCDEFGHIKLMNOPQRSTUVWXYZabcdefghiklmnopqrstuvwxyz"[Math.floor(60 * Math.random())];
    return a;
  }
  function ca(a) {
    a.Md = requestAnimationFrame(function () {
      ca(a);
    });
    da(a);
    ea(a);
  }
  function ea(a) {
    for (var b in a.Aa) if (a.Aa.hasOwnProperty(b)) {
      var c = a.Aa[b];
      c.Ga && a.d < c.Ga || (c.Ga = false, c.g(), c.Od || fa(a, b));
    }
  }
  function da(a) {
    var b = (new Date).getTime();
    a.ma = null == a.ma ? 0 : b - a.d;
    a.d = b;
  }
  function fa(a, b) {
    b && a.Aa[b] && delete a.Aa[b];
  }
  function q(a, b, c, d) {
    for (var e = ba(); e in a.Aa;) e = ba();
    a.Aa[e] = { g: b, Ga: d ? (new Date).getTime() + d : 0, Od: c || false };
    return e;
  }
  function ga() {
    this.ce = document.location.protocol + "//" + document.location.host;
    return this;
  }
  ga.prototype = {};
  function ia(a) {
    var b = r, c = [], d = document.styleSheets;
    if (b && b.length) {
      var e = [], f = Array.prototype.slice.call(document.getElementsByTagName("img")), e = e.concat(f);
      b && (e = e.concat(b));
      b = [];
      for (f = 0; e[f]; f++) {
        var k = e[f].src;
        k && b.push(ja(a, k));
      }
      b.length && (c = c.concat(b));
    }
    for (e = 0; d[e]; e++) {
      a: {
        b = d[e];
        if ("object" === typeof b && b.cssRules && (b = b.cssRules, 0 < b.length)) {
          f = b;
          break a;
        }
        f = [];
      }
      b = a;
      k = [];
      if (f.length) for (var n = 0; f[n]; n++) {
        var m;
        a: {
          m = f[n];
          if ("object" === typeof m && (m = m.style) && m.backgroundImage && "none" !== m.backgroundImage && "initial" !== m.backgroundImage && -1 === m.backgroundImage.indexOf("data:image") && (m = m.backgroundImage, -1 !== m.indexOf("url("))) {
            m = ja(b, m);
            break a;
          }
          m = false;
        }
        m && k.push(m);
      }
      b = k;
      b.length && (c = c.concat(b));
    }
    a = c;
    c = [];
    for (d = 0; a[d]; d++) e = a[d], -1 === c.indexOf(e) && c.push(e);
    return c;
  }
  function ja(a, b) {
    var c = a.ce;
    b = b.replace('url("', "");
    b = b.replace("url(", "");
    b = b.replace('")', "");
    for (b = b.replace(")", ""); 0 <= b.indexOf("../");) b = b.replace("../", "");
    if (-1 === b.indexOf("http")) {
      var d = "/";
      b[0] == d && (d = "");
      b = c + d + b;
    }
    return b;
  }
  function ka(a, b) {
    this.o = a;
    this.links = b;
    this.Xc = this.cb = this.ec = 0;
    this.A = false;
    return this;
  }
  ka.prototype = {
    ub: function () {
      this.Xc = 100 / this.links.length;
    }
  };
  function la(a, b) {
    "function" === typeof b && (a.A = b);
    a.ub();
    var c = a.o.V;
    if (c && 1 === c.nodeType) if (c = getComputedStyle(c, null).maxWidth) a.ec = "none" === c ? 0 : parseInt(c); else throw Error("Max width processing element not found"); else throw Error("Can not find progress element");
    ma(a);
  }
  function ma(a) {
    if (0 < a.links.length) {
      var b = a.links[0], c = new Image;
      c.addEventListener("error", function () {
        alert("Error loading");
      }, false);
      c.addEventListener("load", function () {
        a.cb += a.Xc;
        100 < a.cb && (a.cb = 100);
        var b = a.o.V;
        b && a.ec && (b.style.width = a.cb / 100 * a.ec + "px");
        a.links.shift();
        ma(a);
      }, false);
      c.src = b;
    } else "function" === typeof a.A && a.A();
  }
  function na(a, b, c, d, e, f, k, n, m) {
    this.ge = a;
    this.V = this.h = false;
    this.jb = b;
    this.Ia = d;
    this.ib = c;
    this.Ha = e;
    this.Eb = k;
    this.Va = n;
    this.Gb = m;
    this.od = f;
    this.rc = null;
    return this;
  }
  na.prototype = {
    createElement: function (a, b, c, d) {
      a = document.createElement(a);
      var e, f = "";
      b && (a.id = b);
      c && (a.className = c);
      if (d) {
        if ("object" === typeof d) 1 === d.nodeType ? e = d : f = "Expected element with nodeType - 1. Received argument with nodeType - " + d.nodeType; else if ("string" === typeof d) {
          if ((e = document.getElementById(d)) || (e = Array.prototype.slice.call(document.getElementsByClassName(d))), !e || "object" === typeof e && 0 === e.length) f = "Undefined parent element.";
        } else f = "Unexpected argument received.";
        if (f) throw Error(f);
        if (0 < e.length) for (b = 0; b < e.length; b++) c = a.cloneNode(true), e[b].appendChild(c); else e.appendChild(a);
      }
      return a;
    }, Bb: function () {
      var a = this.h;
      a && (a.parentNode.removeChild(a), this.h = false);
    }
  };
  function oa(a) {
    if (a.h) {
      var b = parseFloat(a.h.style.height) || a.h.offsetHeight, c = parseFloat(a.h.style.opacity);
      if ((parseFloat(a.h.style.width) || a.h.offsetWidth) === a.Ia && b === a.Ha && c === a.Va) return true;
    }
    return false;
  }
  function pa(a, b, c) {
    b || (b = a.ge);
    if ("object" === typeof b) for (var d = 0; d < b.length; d++) {
      var e = b[d];
      c = e.parentElement || c;
      if (!c) throw Error("Unknown parent element");
      var f = a.createElement(e.D, e.C, e.Ad, c);
      e.parentElement && (a.h = f);
      e.Lc && (a.V = f);
      e.Qa && (f.innerHTML = e.Qa);
      e.attributeName && f.setAttribute(e.attributeName, e.we);
      e.na && pa(a, e.na, f);
    }
  }
  function qa(a, b, c, d) {
    if (a.h) a.h.style.width = b + a.od, a.h.style.height = c + a.od, a.h.style.opacity = d; else throw Error("Unknown parent element");
  }
  function sa(a, b, c, d, e, f) {
    if (a.h) {
      var k = false, n = false, m = false, g = f.ma, l = parseFloat(a.h.style.width) || a.h.offsetWidth, h = parseFloat(a.h.style.height) || a.h.offsetHeight, p = parseFloat(a.h.style.opacity), l = l + b * g * e, h = h + c * g * e, p = p + d * g * e;
      0 < e ? (l >= a.Ia && (l = a.Ia, k = true), h >= a.Ha && (h = a.Ha, n = true), p >= a.Va && (p = a.Va, m = true)) : (l <= a.jb && (l = a.jb, k = true), h <= a.ib && (h = a.ib, n = true), p <= a.Eb && (p = a.Eb, m = true));
      qa(a, l, h, p);
      k && n && m ? ta(a) : a.rc = q(f, function () {
        sa(a, b, c, d, e, f);
      }, false, false);
    }
  }
  function ua(a, b, c) {
    var d = (a.Ia - a.jb) / a.Gb, e = (a.Ha - a.ib) / a.Gb, f = (a.Va - a.Eb) / a.Gb;
    1 === c ? qa(a, a.jb, a.ib, a.Eb) : qa(a, a.Ia, a.Ha, a.Va);
    sa(a, d, e, f, c, b);
  }
  function ta(a) {
    "function" === typeof a.A && (a.A(), a.A = false);
  }
  function va(a, b) {
    "function" === typeof b && (a.A = b);
  }
  function wa(a, b, c) {
    this.canvas = a;
    this.P = this.canvas.getContext("2d");
    this.width = this.canvas.offsetWidth;
    this.height = this.canvas.offsetHeight;
    this.sd = b;
    this.rd = c;
    return this;
  }
  wa.prototype = {};
  function xa(a, b, c, d, e) {
    var f = ya, k = f.P, n = a + 20, m = b - 7;
    a += 70;
    b += 13;
    za(f, n, m, 50, 20, c[0], e);
    for (var g = 0; g < c.length; g++) {
      k.save();
      k.beginPath();
      k.globalAlpha = e;
      k.strokeStyle = c[g];
      k.lineWidth = 1;
      Aa(f, [[n + g, m + g], [a - g, m + g], [a - g, b - g], [n + g, b - g], [n + g, m + g]]);
      k.stroke();
      k.closePath();
      k.restore();
      var l = c.length, l = { x: n + l, y: m + l, b: a - n - 2 * l, c: b - m - 2 * l };
      za(f, l.x, l.y, l.b, l.c, "#001A00", e);
      var h = d, p = f.P;
      p.save();
      p.beginPath();
      p.fillStyle = "#ddd";
      p.textAlign = "center";
      p.textBaseline = "middle";
      p.font = "16px MyriadPro-Cond";
      p.fillText(h + "", l.x + l.b / 2, l.y + l.c / 2, 46);
      p.closePath();
      p.restore();
    }
  }
  function za(a, b, c, d, e, f, k) {
    a = a.P;
    a.save();
    a.beginPath();
    a.globalAlpha = k;
    a.fillStyle = f;
    a.fillRect(b, c, d, e);
    a.closePath();
    a.restore();
  }
  function Aa(a, b) {
    var c = a.P;
    c.moveTo(b[0][0], b[0][1]);
    for (var d = 1, e; d < b.length; d++) e = b[d], c.lineTo(e[0], e[1]);
  }
  function Ba(a, b, c) {
    for (var d = ya, e = 2 * a.length, f = d.P, k = 0; k < a.length; k++) {
      var n = a[k], m = b, g = e - 2 * k;
      f.save();
      f.beginPath();
      false !== c && (f.globalAlpha = c);
      f.strokeStyle = n;
      f.lineWidth = g;
      f.lineCap = "round";
      Aa(d, m);
      f.stroke();
      f.closePath();
      f.restore();
    }
  }
  function Ca(a, b, c) {
    var d = ya, e, f, k;
    a ? e = a : k = "Expecting image in params! ";
    if (b) {
      if (c) {
        c = b.y;
        f = d.rd || d.height;
        var n = c + a.height;
        b = { ja: 0, $: 0, ia: a.width, K: a.height, x: b.x, y: c, b: a.width, c: a.height };
        0 >= n || c >= f ? a = false : (0 > c && 0 < n ? (b.$ = -c, b.K = a.height + c, b.y = 0, b.c = b.K) : c < f && n > f && (b.$ = 0, b.K = a.height - (n - f), b.c = b.K), a = b);
      } else a = b;
      f = a;
    } else k += "Expecting chords in params!";
    if (k) throw Error(k);
    d.P.save();
    d.P.beginPath();
    d.P.drawImage(e, f.ja, f.$, f.ia, f.K, f.x, d.sd + f.y, f.b, f.c);
    d.P.closePath();
    d.P.restore();
  }
  function Da(a) {
    var b = ya, c = {}, c = a ? a : { x: 0, y: 0, b: b.width, c: b.height };
    b.P.clearRect(c.x, c.y, c.b, c.c);
  }
  var Ea = true;
  function Fa(a, b, c) {
    this.O = a;
    this.L = b;
    this.Wc = c;
    return this;
  }
  Fa.prototype = {
    l: function () {
      return this.O.classList.contains("active");
    }
  };
  function Ga(a, b) {
    if (a.L && a.L.h) {
      var c = a.L.h;
      b && "block" !== c.style.display ? c.style.display = "block" : b || "none" === c.style.display || (c.style.display = "none");
    }
  }
  function Ha(a, b) {
    va(a.L, function () {
      Ea = true;
    });
    Ga(a, true);
    ua(a.L, b, 1);
  }
  function Ia(a, b) {
    va(a.L, function () {
      Ga(a, false);
    });
    ua(a.L, b, -1);
  }
  function Ja(a, b) {
    var c = s;
    a.L && a.L.h && (true !== b || oa(a.L) ? false === b && oa(a.L) && Ia(a, c) : Ha(a, c));
  }
  function Ka(a, b) {
    if (1 === a.O.nodeType) {
      if (true === b && false === a.l()) return a.O.classList.add("active"), true;
      if (false === b && true === a.l()) return a.O.classList.remove("active"), true;
    }
    return false;
  }
  function La(a, b, c, d) {
    this.pd = a;
    this.$a = b;
    this.md = c;
    this.xc = d;
    this.Ma = "";
    this.Ib = null;
    a = document.getElementById("viewport");
    a || (a = document.getElementsByName("viewport")[0], a || (b = document.getElementsByTagName("head")[0], a = document.createElement("meta"), a.name = "viewport", b.appendChild(a)), a.id = "viewport");
    this.Ib = a;
    a = document.getElementsByTagName("html")[0];
    this.Ma = a.hasAttribute("data-device") ? a.getAttribute("data-device") : "desktop";
  }
  La.prototype = {};
  function Ma(a) {
    var b;
    b = Na().eb;
    var c = (("portrait" === Oa() ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height)) / b).toFixed(2);
    a.Ib && (a.Ib.removeAttribute("content"), a.Ib.setAttribute("content", "width=" + b + ",initial-scale=" + c + ",minimum-scale=" + c + ",maximum-scale=" + c + ",user-scalable=no,minimal-ui,target-densitydpi=device-dpi,shrink-to-fit=no"), a.pd.style.width = b);
    Pa(a);
    window.scrollTo(0, 0);
  }
  function Qa(a, b) {
    if ("number" !== typeof a || "number" !== typeof b) throw Error("Parameters must be integer.");
    return a / b;
  }
  function Ra(a, b) {
    "string" === typeof a && (a = document.getElementById(a));
    if (a) for (var c = ["-moz-", "-webkit-", "-o-", "-ms-", ""], d = 0; d < c.length; d++) a.style[c[d] + "transform"] = "scale(" + b + ")";
  }
  function Oa() {
    return 180 === window.orientation || 0 === window.orientation ? "portrait" : "landscape";
  }
  function Pa(a) {
    var b, c, d, e;
    if ("desktop" === a.Ma) {
      var f = Na();
      e = Qa(window.innerWidth, f.eb);
      f = Qa(window.innerHeight, f.zb);
      b = a.pd;
      1 > e || 1 > f ? (d = e, f < e && (d = f), Ra(b, d), b.className = "originalSize") : (Ra(b, 1), b.className = "scaledSize");
    }
    if (a.$a) {
      e = a.$a;
      d = e.offsetWidth;
      e = e.offsetHeight;
      var k = 100, f = a.md.offsetTop + a.md.offsetHeight;
      b = a.xc.offsetTop;
      "portrait" === Oa() && (k = 0);
      b -= f;
      c = a.xc.offsetWidth - k;
      k = Qa(b, e);
      d = Qa(c, d);
      d = Math.min(k, d);
      Ra(a.$a, d);
      a.$a && (a.$a.style.top = parseInt(f + (b - e * d) / 2) + "px");
    }
  }
  function Na() {
    var a = Math.max(screen.width, screen.height) / Math.min(screen.width, screen.height);
    return "undefined" === typeof window.orientation ? { eb: 1054, zb: 748 } : 180 === window.orientation || 0 === window.orientation ? { eb: 819, zb: 200 } : 1.5 < a ? { eb: 1200, zb: 100 } : { eb: 1054, zb: 100 };
  }
  var u = {
    tb: false, pe: 19e3, w: function (req) {
      var STRIPS = { 1: [6, 7, 5, 4, 3, 2, 1, 0, 6, 7, 5, 4, 3, 2, 1, 0, 6, 7, 5, 4, 3, 2, 1, 0], 2: [1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 0], 3: [5, 4, 3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 0, 7, 6], 4: [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7], 5: [3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 0, 7, 6, 5, 4, 3, 2, 1, 0, 7, 6, 5, 4] };
      var payload = JSON.parse(req.da);
      var command = payload.query["1"].func;
      var responseData = {};
      function getSpinResult() {
        var res = {};
        for (var i = 1; i <= 5; i++) {
          var strip = STRIPS[i];
          var centerIdx = Math.floor(Math.random() * (strip.length - 12)) + 6;
          var bottomVisibleIdx = centerIdx + 1;
          res[i] = { pos: bottomVisibleIdx, 1: strip[bottomVisibleIdx - 3] || strip[0], 2: strip[bottomVisibleIdx - 2], 3: strip[bottomVisibleIdx - 1], 4: strip[bottomVisibleIdx], 5: strip[bottomVisibleIdx + 1] || strip[strip.length - 1], 6: strip[bottomVisibleIdx + 2] || strip[strip.length - 1], 7: strip[bottomVisibleIdx + 3] || strip[strip.length - 1] };
        }
        return res;
      }
      if (command === "init") {
        var initSymbols = getSpinResult();
        responseData = { result: [{ info: { currency: "USD", denominations: [1], jackpot: 500, bonus: 200, credit: 5e3, insurance: 0 }, data: { settings: { min_bet: 1, max_bet: 100, min_lines: 5, max_lines: 5 }, win_table: { 0: { win: { 3: 100 } }, 1: { win: { 3: 50 } }, 2: { win: { 3: 20 } }, 3: { win: { 3: 20 } }, 4: { win: { 3: 10 } }, 5: { win: { 3: 10 } }, 6: { win: { 3: 5 } }, 7: { win: { 3: 5 } } }, bars: STRIPS, state: "close", symbols: initSymbols, last: { symbols: initSymbols, state: "close" } } }] };
      } else if (command === "start") {
        responseData = { result: [{ info: { credit: 4990 }, data: { state: "close", win: 0, symbols: getSpinResult() } }] };
      } else if (command === "close") {
        responseData = { result: [{ info: { credit: 5e3 }, data: { state: "close" } }] };
      } else {
        responseData = { result: [{ info: {}, data: {} }] };
      }
      setTimeout(function () {
        if (req.Y) req.Y({ responseText: JSON.stringify(responseData) });
      }, 50);
      return {};
    }, vd: function () {
      return {};
    }
  };
  function Sa(a, b, c, d) {
    this.f = a;
    this.i = b;
    this.Yd = c;
    this.m = d;
    this.bb = this.yb = this.F = false;
  }
  Sa.prototype = {
    addListener: function (a, b, c) {
      var d = this;
      this.F && this.F.addEventListener(a.Ua, function () {
        function e() {
          d.F.removeEventListener(a.Hb, e, false);
          d.F.removeEventListener(a.cc, e, false);
          c();
        }
        b();
        d.F.addEventListener(a.Hb, e, false);
        d.F.addEventListener(a.cc, e, false);
      }, false);
    }
  };
  function Ta(a, b) {
    if (a.F) {
      var c = a.F.classList;
      b && !c.contains("sLLAct") ? c.add("sLLAct") : !b && c.contains("sLLAct") && c.remove("sLLAct");
    }
  }
  function Va(a, b, c) {
    b && (a.F = document.createElement("div"), a.F.id = c, a.F.className = "sLL", a.yb = document.createElement("div"), a.yb.className = "sLLACWR", a.bb = document.createElement("span"), a.bb.className = "sLLAC", a.yb.appendChild(a.bb), a.F.appendChild(a.yb), b.appendChild(a.F), a.F.style.top = a.f[0][1] + -10 + "px");
  }
  function Wa(a, b, c, d, e, f, k) {
    this.Za = a;
    this.height = a.height;
    this.width = a.width;
    this.sc = b;
    this.ve = c;
    this.ab = d;
    this.Rd = e;
    this.Sd = f;
    this.Fc = k;
    this.kb = null;
  }
  Wa.prototype = {};
  function Xa(a, b) {
    if (1 === a.kb.nodeType) {
      a.kb.innerHTML = "";
      for (var c in a.sc) if (a.sc.hasOwnProperty(c)) {
        var d = c, e = a.sc[c] * b, f = document.createElement("div");
        f.className = "pTITValWr";
        f.innerHTML = '<div class="pTITValL"><div class="pTITCnt"><span class="pTITCntStr">' + d + '</span></div></div><div class="pTITValR"><div class="pTITVal"><span class="pTITValStr">' + e + "</span></div></div>";
        a.kb.insertBefore(f, a.kb.firstChild);
      }
    }
  }
  var Ya = [0, 300, 600, 900, 1200];
  function Za(a, b, c, d, e) {
    this.x = a.x;
    this.y = a.y;
    this.b = a.b;
    this.c = a.c;
    this.Da = d;
    this.state = 0;
    this.ne = b;
    this.Ed = c;
    this.s = [];
    this.k = this.Q = 0;
    this.B = [];
    this.ra = 0;
    this.ha = [];
    this.Pa = false;
    this.I = this.speed = 0;
    this.U = { frames: 0, k: 0 };
    this.yd = e;
    this.tc = false;
  }
  Za.prototype = {
    S: function () {
      this.speed = 0;
      this.ha = [];
      this.Pa = false;
      this.I = 0;
      this.U.frames = 0;
      this.U.k = 0;
      this.tc = false;
    }
  };
  function ab(a) {
    for (var b = a.ra, c = 0; c < a.ha.length; c++) {
      var d = bb(b + c, a.s.length);
      a.s[d] !== a.ha[c] && (a.s[d] = a.ha[c]);
    }
  }
  function cb(a, b) {
    for (; 0 != a.I;) {
      var c;
      b ? (a.Q = bb(a.Q - 1, a.s.length), a.B.length && (a.B.length -= 1), c = a.s[a.Q], a.B.unshift(c)) : (a.Q = bb(a.Q + 1, a.s.length), a.B.splice(0, 1), c = a.s[bb(a.Q + (a.B.length - 1), a.s.length)], a.B.push(c));
      a.I -= 1;
    }
  }
  function bb(a, b) {
    a >= b ? a %= b : 0 > a && (a <= -b && (a %= b), a += b);
    return a;
  }
  function db(a) {
    this.id = a.id;
    this.count = a.count;
    this.line = a.line;
    this.pos = a.pos;
    this.sym = a.sym;
    this.win = a.win;
    this.free = a.free;
    this.lines = a.lines;
    return this;
  }
  db.prototype = {};
  function eb(a) {
    this.oe = a;
    this.ld = 0;
    return this;
  }
  eb.prototype = { nb: function () { }, Ea: function () { }, S: function () { } };
  function fb(a) {
    var b = s.d;
    return b >= a.ld + a.oe ? (a.ld = b, true) : false;
  }
  function gb(a, b) {
    this.jd = a;
    this.Da = b;
    this.Fb = {};
    this.jc = hb();
    return this;
  }
  gb.prototype = {
    nb: function () {
      var a = this.jc;
      a.za += 1;
      a.a = a.ka * Math.cos(a.Wa * a.za + a.ka) + a.ka;
      var a = {}, b = 1 - this.jc.a;
      a.b = parseInt(this.jd * b);
      a.c = parseInt(this.Da * b);
      a.x = (this.jd - a.b) / 2;
      a.y = (this.Da - a.c) / 2;
      this.Fb = a;
    }, S: function () {
      this.jc = hb();
    }
  };
  function hb() {
    return { za: 30.6, ze: 1, ka: 0.08, bd: 0.01, Wa: 0.1, a: 0 };
  }
  function ib() {
    this.cc = this.move = this.Hb = this.Ua = this.click = "";
    "ontouchstart" in window ? (this.Ua = this.click = "touchstart", this.Hb = "touchend", this.move = "touchmove") : (this.click = "click", this.Ua = "mousedown", this.Hb = "mouseup", this.move = "mousemove", this.cc = "mouseleave");
    return this;
  }
  ib.prototype = {};
  function jb(a, b, c, d, e) {
    this.T = document.getElementById(a);
    this.wc = document.getElementById(b);
    this.Ca = {};
    this.v = c;
    this.R = false;
    this.La = "";
    this.de = 0.1;
    this.qb = { frame: 0, Uc: 0, Zd: 200 };
    this.vb = { $d: "", qd: "", Tc: "" };
    a = " Webkit Moz O ms Khtml".split(" ");
    for (b = 0; b < a.length; b++) if (undefined !== document.documentElement.style[a[b] + "AnimationName"]) {
      a = a[b];
      this.vb.$d = a;
      this.vb.qd = a + "Animation";
      this.vb.Tc = "-" + a.toLowerCase() + "-";
      break;
    }
    this.fd = d;
    this.Bc = e;
  }
  jb.prototype = {};
  function kb(a, b) {
    if (b) {
      "function" === typeof a.fd && a.fd();
      a.R = b;
      lb(a, false);
      a.T.innerHTML = b.text;
      var c = a.T ? parseInt(a.T.offsetWidth) || 1 : 1, d = a.T.parentNode ? parseInt(a.T.parentNode.offsetWidth) || 1 : 1;
      a.T.style.left = parseInt(d) + "px";
      lb(a, true);
      var e = d, f = function () {
        e -= a.de * a.v.ma;
        a.T.style.left = parseInt(e) + "px";
        var b = a.R;
        !b || "jackpot" !== b.type && "bonus" !== b.type || (b = a.qb, a.v.d - b.Uc >= b.Zd && (b.frame = 2 === b.frame ? 1 : 2, b.Uc = a.v.d, a.wc.className = "s" + a.qb.frame));
        e <= -c ? (a.La = false, "function" === typeof a.Bc && a.Bc(), b = a.R.start + a.R.repeat, b < a.R.stop && a.v.d <= a.R.stop ? a.R.start = b : a.R.n = false, a.T.style.visibility = "hidden", a.Ca[a.R.id] = a.R, a.R = false, a.qb.frame = 0, a.wc.className = "s" + a.qb.frame, mb(a)) : a.La = q(a.v, f, false, 0);
      };
      f();
    }
  }
  function lb(a, b) {
    var c = a.T.style.visibility;
    b && "visible" !== c ? a.T.style.visibility = "visible" : b || "hidden" === c || (a.T.style.visibility = "hidden");
  }
  function nb(a, b) {
    b && (a.La && (fa(a.v, a.La), a.La = false), b.start <= a.v.d ? (a.T.style.visibility = "visible", kb(a, b)) : a.La = q(a.v, function () {
      mb(a);
    }, false, b.start - a.v.d));
  }
  function mb(a) {
    if (!a.R) {
      var b, c;
      for (c in a.Ca) if (a.Ca.hasOwnProperty(c)) {
        var d = a.Ca[c];
        d.n && d.text && (!b || b.start > d.start) && (b = d);
      }
      nb(a, b);
    }
  }
  var ob = false, pb = false, qb = null, rb = null, sb = 0;
  function v(a, b, c, d, e) {
    this.N = a;
    this.oc = b;
    this.ue = c;
    this.Rc = d;
    this.Pd = e;
  }
  var tb;
  v.prototype = {};
  function x(a, b) {
    if (ob && a) {
      a.N.paused || ub(a.N);
      a.Rc && (vb(a, b), wb(a.N));
      try {
        ;
        a.N.currentTime = a.oc, setTimeout(function () {
          a.N.play();
        }, 1);
      } catch (c) {
        a.Rc && xb();
      }
    }
  }
  function yb(a) {
    var b = document.getElementsByTagName("audio");
    a = (a || 0) + 1;
    (b = b[a]) && zb(b, a);
  }
  function vb(a, b) {
    pb = true;
    qb = a;
    rb = b;
    sb = a.oc + a.ue;
  }
  function xb() {
    qb && ub(qb.N);
    pb = false;
    rb = qb = null;
    sb = 0;
  }
  function ub(a) {
    if (a) try {
      a.pause();
    } catch (b) { }
  }
  function zb(a, b) {
    document.addEventListener(tb.Ua, function () {
      document.removeEventListener(tb.Ua, arguments.callee, false);
      a.addEventListener("canplaythrough", function () {
        a.removeEventListener("canplaythrough", arguments.callee, false);
        yb(b);
      }, false);
      a.load();
    }, false);
  }
  function wb(a) {
    a && !a.hasAttribute("data-progressLnr") && (a.addEventListener("timeupdate", function () {
      if (pb) {
        if (pb && qb) {
          var a = qb;
          if (!sb || a.N.currentTime >= sb) {
            ub(a.N);
            if ("function" === typeof rb) var c = rb;
            a.Pd ? (a.N.currentTime = a.oc, a.N.play()) : xb();
            c && c();
          }
        }
      } else try {
        ub(this);
      } catch (d) { }
    }, false), a.setAttribute("data-progressLnr", "true"));
  }
  function Ab() {
    for (var a = document.getElementsByTagName("audio"), b = 0; a[b]; b += 1) {
      var c = a[b];
      c && c.parent && c.parent.removeChild(c);
    }
  }
  window.setGameSoundsVolume = function (a) {
    var b = document.getElementsByTagName("audio");
    if ("number" !== typeof a && (a = parseFloat(a), "number" !== typeof a)) throw Error("Type of argument must be number!");
    for (var c = 0; b[c]; c++) b[c].volume = a;
    return "Volume changed to " + a;
  };
  function Bb(a, b, c) {
    if (!b || !c) throw Error("0001");
    this.v = b;
    this.Dc = c;
    this.o = a;
    "phone" === document.getElementsByTagName("html")[0].getAttribute("data-device") && (this.o.jb = 621, this.o.Ia = 621, this.o.ib = 245, this.o.Ha = 245);
    this.V = a.V;
    this.Jb = { e: null, g: null };
    this.Ab = { e: null, g: null };
  }
  Bb.prototype = {
    show: function (a, b, c) {
      this.S();
      pa(this.o);
      this.o.V.innerHTML = a;
      null === this.Jb.e && Cb(this, true);
      null === this.Ab.e && Cb(this, false);
      Db(this, b || {}, this.Jb);
      Db(this, c, this.Ab);
      ua(this.o, this.v, 1);
    }, S: function () {
      this.Ab.e = null;
      this.Jb.e = null;
      this.o.Bb();
    }, Lb: function (a) {
      var b = this;
      "function" === typeof a.g && a.e.addEventListener(b.Dc.click, function () {
        a.e.removeEventListener(b.Dc.click, arguments.callee, false);
        a.g();
      }, false);
    }
  };
  function Eb(a) {
    va(a.o, function () {
      a.S();
    });
    ua(a.o, a.v, -1);
  }
  function Fb(a, b) {
    b.innerHTML = a;
    b.parentNode.style.display = "block";
  }
  function Cb(a, b) {
    var c = "msgNoBtn", d = a.Ab;
    true === b && (c = "msgYesBtn", d = a.Jb);
    c = document.getElementById(c);
    if (c.nodeType && 1 === c.nodeType) d.e = c; else throw Error("Can not find button");
  }
  function Db(a, b, c) {
    if ("object" === typeof b) {
      Fb(b.la || "Ok", c.e);
      var d = b.g;
      c.g = function () {
        "function" == typeof d && d();
        Eb(a);
      };
    } else c.g = null, c.e.parentNode.style.display = "none";
    a.Lb(c);
  }
  function Gb(a, b, c) {
    this.xa = document.getElementsByTagName("audio")[0];
    this.o = a;
    if (this.o) a = getComputedStyle(this.o.V, false), a = parseInt(a.maxWidth) || 100; else throw Error("Element max width not set");
    this.maxWidth = a;
    this.A = b;
    this.Gc = c;
    this.$c = null;
    return this;
  }
  Gb.prototype = {};
  function Hb(a, b) {
    99 <= b ? "function" === typeof a.A && a.A() : a.$c = requestAnimationFrame(function () {
      Ib(a);
    });
  }
  function Ib(a) {
    var b = Jb(a.xa);
    a.o.V.style.width = a.maxWidth / 100 * b + "px";
    Hb(a, b);
  }
  function Jb(a) {
    for (var b = 100 / (parseInt(a.duration) || 0), c = 0, d = 0; d < a.buffered.length; d++) c += a.buffered.end(d) - a.buffered.start(d);
    return parseInt(c * b) || 0;
  }
  function Kb(a) {
    setTimeout(function () {
      5 >= Jb(a.xa) && (cancelAnimationFrame(a.$c), "function" === typeof a.Gc && a.Gc());
    }, 1e4);
  }
  function Lb() {
    var a = Mb;
    if (a.xa) if (Ib(a), Kb(a), -1 < navigator.userAgent.toLowerCase().indexOf("android")) {
      a.xa.volume = 0.0001;
      a.xa.play();
      var b = a.xa;
      b.addEventListener("play", function () {
        b.removeEventListener("play", arguments.callee, false);
        b.pause();
        b.volume = 1;
      }, false);
    } else a.xa.load(); else Hb(a, 100);
  }
  function Nb(a, b, c) {
    var d = a - Math.floor(91 * Math.random()) + 10;
    0 > d && (d = 0);
    this.fb = d;
    this.gc = a;
    this.step = 0;
    this.uc = document.getElementById(c);
    this.fc = 0;
    this.Ub = document.getElementById(b);
  }
  Nb.prototype = {
    ub: function () {
      this.step = (this.gc - this.fb) / 4e4;
    }
  };
  function Ob(a, b) {
    var c = "active";
    b || (c = "disabled");
    a.uc.className !== c && (a.uc.className = c);
  }
  function Pb(a) {
    var b = s.ma;
    1e3 < b || (a.fb += a.step * b);
    a.Ub && (parseInt(a.fb) / 100).toFixed(2) != a.Ub.textContent && (a.Ub.textContent = (parseInt(a.fb) / 100).toFixed(2));
  }
  function y(a) {
    this.Hd = a;
    this.e = null;
    this.a = 0;
    return this;
  }
  y.prototype = {};
  function A(a, b, c, d) {
    a.a != b && (a.a = b);
    c && (b = (b / 100).toFixed(2));
    d && (b += d);
    d = b;
    if (!a.e || a.e && !document.body.contains(a.e)) a.e = a.Hd();
    if (a = a.e) a.innerHTML = d;
  }
  var Qb = {}, Rb = undefined;
  function B(a, b) {
    b || (b = Rb);
    return Qb[b] && Qb[b][a] ? Qb[b][a] : "en" !== b && Qb.en && Qb.en[a] ? Qb.en[a] : "";
  }
  function Sb(a) {
    Tb(a);
    for (var b = [], c = document.getElementsByTagName("*"), d = 0, e = c.length; d < e; d++) c[d].getAttribute("data-trw") && b.push(c[d]);
    for (c = 0; c < b.length; c++) if (d = b[c], e = d.getAttribute("data-trw")) e = B(e, a), false !== e && d && 1 === d.nodeType && (d.innerHTML = e);
  }
  function Tb(a) {
    if (a && Qb[a]) {
      Rb = a;
      if (window.localStorage) try {
        localStorage.setItem("uAL", a);
      } catch (b) { }
      var c = new Date;
      c.setTime(c.getTime() + 31536e6);
      document.cookie = "dj_lang=" + a + ("; expires=" + c.toGMTString()) + "; path=/";
    }
  }
  function Ub(a, b, c) {
    this.qa = false;
    this.Ob = 100;
    this.bc = 0;
    this.rb = false;
    this.mb = { ob: -1, Je: 0, Ke: 0, Le: 1, ye: 0, k: 0 };
    this.Nb = a;
    this.yc = b;
    this.zc = c;
    this.A = false;
    this.gb = "flipped";
  }
  Ub.prototype = {};
  function Vb(a, b) {
    false !== a.rb && (fa(b, a.rb), a.rb = false);
  }
  function Wb() {
    var a = s, b = D;
    Vb(b, a);
    b.bc = a.d;
    b.rb = q(a, function () {
      if (a.d > b.bc + b.Ob) {
        var c = b.zc.classList;
        c.contains("su0") ? (c.add("su00"), c.remove("su0")) : (c.add("su0"), c.remove("su00"));
        b.bc = a.d;
      }
    }, true, false);
  }
  function Xb(a) {
    for (var b = ["-moz-", "-webkit-", "-ms-", "-o-", ""], c = 0; c < b.length; c++) a.Nb.style[b[c] + "transform"] = "matrix(" + a.mb.ob + ", 0, 0, 1, 0, 0)";
  }
  function Yb(a) {
    var b = "block", c = "none";
    0 < a.mb.ob && (b = "none", c = "block");
    var d = a.zc;
    d.style.display !== b && (d.style.display = b);
    a = a.yc;
    a.style.display !== c && (a.style.display = c);
  }
  function Zb(a, b) {
    var c = 0.0075 * b.ma, d = a.Nb.classList.contains(a.gb) ? 1 : -1;
    Yb(a);
    a.mb.ob = function (b) {
      b = a.mb.ob + b;
      -1 > b ? b = -1 : 1 < b && (b = 1);
      return b;
    }(c * d);
    Xb(a);
    1 === Math.abs(a.mb.ob) ? "function" === typeof a.A && (a.A(), a.A = false) : q(b, function () {
      Zb(a, b);
    }, false, false);
  }
  function $b(a) {
    var b = D, c = s, d = b.Nb.classList;
    a && !d.contains(b.gb) ? d.add(b.gb) : !a && d.contains(b.gb) && d.remove(b.gb);
    Zb(b, c);
  }
  function ac(a) {
    var b = D;
    "function" === typeof a && (b.A = a);
  }
  function bc(a, b, c) {
    this.sb = a;
    this.Gd = b;
    this.Kb = "fSEnable";
    this.Tb = "fSDis";
    !(document.fullscreenEnabled || document.webkitFullscreenEnabled || document.mozFullScreenEnabled || document.msFullscreenEnabled) || "standalone" in window.navigator && window.navigator.standalone || -1 !== window.navigator.userAgent.toLowerCase().indexOf("android") || (this.Lb(c), cc(this), dc(this));
    return this;
  }
  bc.prototype = {
    Lb: function (a) {
      var b = this;
      this.sb && this.sb.addEventListener(a, function () {
        if (document.fullscreenElement || document.mozFullScreenElement || document.webkitFullscreenElement || document.msFullscreenElement) document.exitFullscreen ? document.exitFullscreen() : document.msExitFullscreen ? document.msExitFullscreen() : document.mozCancelFullScreen ? document.mozCancelFullScreen() : document.webkitExitFullscreen && document.webkitExitFullscreen(); else {
          var a = b.Gd;
          a || (a = document.documentElement);
          a.requestFullscreen ? a.requestFullscreen() : a.msRequestFullscreen ? a.msRequestFullscreen() : a.mozRequestFullScreen ? a.mozRequestFullScreen() : a.webkitRequestFullscreen && a.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
        }
      }, false);
    }
  };
  function cc(a) {
    function b() {
      dc(a);
    }
    document.addEventListener("fullscreenchange", b, false);
    document.addEventListener("webkitfullscreenchange", b, false);
    document.addEventListener("mozfullscreenchange", b, false);
    document.addEventListener("MSFullscreenChange", b, false);
  }
  function dc(a) {
    var b = document.fullscreenElement || document.mozFullScreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
    if (a.sb) {
      var c = a.sb.classList;
      b && !c.contains(a.Kb) ? (c.remove(a.Tb), c.add(a.Kb)) : b || c.contains(a.Tb) || (c.remove(a.Kb), c.add(a.Tb));
    }
  }
  function fc(a, b, c, d, e, f, k) {
    this.a = a;
    this.wd = b;
    this.Rb = c.toUpperCase().split(" ");
    this.Hc = d;
    this.H = { Ja: 1, Kc: 70, Sa: 0 };
    this.Wd = 2e3;
    this.sa = this.ta = 0.01;
    a = document.createElement("canvas");
    a.style.zIndex = 9999999;
    a.style.position = "absolute";
    a.style.top = 0;
    a.style.left = 0;
    a.style.backgroundColor = "rgba(0, 0, 0, 1)";
    a.style.opacity = ".9";
    b = document.getElementById("gameSection");
    gc(this, a, b);
    b.appendChild(a);
    this.pa = a;
    a = document.getElementsByTagName("html")[0].getAttribute("data-device");
    this.Vd = "desktop" === a ? 8 : 3;
    this.Ud = "desktop" === a ? 400 : 150;
    this.J = [];
    this.Z = [];
    this.dc = null;
    this.Zc = 0;
    this.Nd = "/static/resources/images/jackpot/j-ims.json";
    this.Yc = { b: 830, c: 552 };
    this.ga = { za: 11, bd: 0.06, ka: 2, Wa: 0.1, a: 0, Cb: false };
    this.fa = { a: 0.1, step: 0.03 };
    this.Ec = this.p = null;
    this.kd = this.Sc = this.Oc = false;
    this.gd = e;
    this.nd = f;
    this.Jc = k;
  }
  fc.prototype = {
    Bb: function (a) {
      fa(a, this.dc);
      this.pa.parentNode.removeChild(this.pa);
    }
  };
  function hc(a) {
    1 > a.fa.a ? a.fa.a += a.fa.step : 1 < a.fa.a && (a.fa.a = 1);
  }
  function jc(a) {
    a = a.ga;
    if (true !== a.Cb) {
      a.za++;
      var b = a.ka * Math.exp(-a.bd * a.za) * Math.cos(a.Wa * a.za + a.ka), c = b;
      0 > b && (c *= -1);
      0.001 >= c && (b = 0, a.Cb = true);
      a.a = 1 + b;
    }
  }
  function kc(a) {
    var b = a.a / 100;
    11 > b && (b = 11);
    b > a.a && (b = a.a);
    a.a -= b;
  }
  function lc(a) {
    a.pa.addEventListener(a.Hc, function () {
      this.removeEventListener(a.Hc, arguments.callee, false);
      "function" === typeof a.gd && a.gd();
      a.Sc = true;
    }, false);
  }
  function mc(a, b, c) {
    a.save();
    a.fillStyle = "rgba(255, 255, 255, " + c + ")";
    a.font = "24px MyriadPro-Cond,Tahoma,Geneva,sans-serif";
    a.textAlign = "center";
    a.textBaseline = "middle";
    a.fillText("Click to Start Transfer Win...", b.xb, b.wb + 220);
    a.restore();
  }
  function nc(a, b, c, d) {
    for (var e = parseFloat(a.a / 100).toFixed(2).toString(), f = e.length - 1, k = (53 * f + 18) / 2, n, m = k; e[f];) {
      var g = "." === e[f] ? { x: 561, y: 0, b: 18, c: 75 } : 0 <= e[f] && 10 > e[f] ? { x: 53 * e[f], y: 0, b: 53, c: 75 } : false;
      if (g) {
        m -= g.b;
        n = parseInt(d[f].k);
        var l = a, h = m, p = c, t = b;
        n = 220 + p.$b + n;
        t.save();
        t.translate(p.xb, p.wb);
        t.scale(l.ga.a, l.ga.a);
        t.drawImage(l.Ec, g.x, g.y, g.b, g.c, h, n, g.b, g.c);
        t.restore();
      }
      f--;
    }
    d = a.wd;
    e = 289 + c.$b;
    b.save();
    b.translate(c.xb, c.wb);
    b.scale(a.ga.a, a.ga.a);
    b.globalCompositeOperation = "lighten";
    b.fillStyle = "rgba(54,209,255, .5)";
    b.font = "54px MyriadPro-BoldCond,Tahoma,Geneva,sans-serif";
    b.textAlign = "left";
    b.textBaseline = "alphabetic";
    b.fillText(d, k, e);
    b.restore();
  }
  function oc(a, b) {
    function c() {
      var a = { xb: d.ta / 2, wb: d.sa / 2, Kd: d.Yc.b / -2, $b: d.Yc.c / -2 };
      gc(d, d.pa);
      if (e + k < b.d) {
        e = b.d;
        for (var l = 0; l < d.p.length; l++) pc(d.p[l]);
      }
      h.forEach(function (a) {
        a.Mc++;
        a.k = a.ka * Math.cos(a.Wa * a.Mc + a.ka);
      });
      m.clearRect(0, 0, n.width, n.height);
      if (!d.Sc) true === d.ga.Cb && 1 === d.fa.a && (l = 1 - (b.d - f) / 1e3, 0 > l && (f = b.d, l = 1), mc(m, a, l)); else if (d.a) kc(d), 0 === d.a && "function" === typeof d.nd && d.nd(); else if (!g.qc) g.qc = b.d; else if (g.qc + g.te < b.d && (l = (d.pa.style.opacity || 1) - g.a, d.pa.style.opacity = l, 0.05 >= l)) {
        "function" === typeof d.Jc && d.Jc();
        return;
      }
      d.dc = q(b, c, false, 0);
      m.save();
      jc(d);
      hc(d);
      d.kd || true !== d.ga.Cb || 1 !== d.fa.a || (lc(d), d.kd = true);
      m.globalAlpha = d.fa.a;
      qc(d, m, a);
      nc(d, m, a, h);
      m.restore();
    }
    for (var d = a, e = b.d, f = b.d, k = 200, n = a.pa, m = n.getContext("2d"), g = { te: 3e3, a: 0.01, qc: 0 }, l = parseFloat(d.a / 100).toFixed(2).toString().length, h = [], p = 0; p < l; p++) h.push(new rc(0, h.length));
    c();
  }
  function qc(a, b, c) {
    for (var d = 0; d < a.p.length; d++) {
      var e = a.p[d];
      b.save();
      b.translate(c.xb, c.wb);
      b.scale(a.ga.a, a.ga.a);
      if (e.se) {
        var f = e;
        f.va += 0.0007 * f.Ta;
        0.99 >= f.va && -1 === f.Ta ? (f.va = 0.99, f.Ta = 1) : 1.15 <= f.va && 1 === f.Ta && (f.va = 1.15, f.Ta = -1);
        b.scale(e.va, e.va);
      }
      var f = e.b / 2, k = e.c / 2;
      b.translate(c.Kd + e.x + f, c.$b + e.y + k);
      if (e.re) {
        var n = e;
        n.wa -= 0.06 * (Math.random() + 0.5 - 1);
        0.5 > n.wa ? n.wa = 0.5 : 0.9 < n.wa && (n.wa = 0.9);
        b.globalAlpha = e.wa;
      }
      e.cd && (n = e, n.Na += n.cd, 360 <= n.Na && (n.Na %= 360), b.rotate(e.Na));
      b.drawImage(e.W, e.b * e.r, 0, e.b, e.c, -f, -k, e.b, e.c);
      b.restore();
    }
  }
  function sc(a) {
    var b = u;
    b && (b.w ? b.w : b.Ce)({
      X: function (b) {
        b.addEventListener("progress", function (b) {
          b.lengthComputable && (a.Zc = Math.ceil(b.loaded / b.total * 100));
        }, false);
      }, Y: function (b) {
        var d = {};
        try {
          d = JSON.parse(b.responseText);
        } catch (e) {
          throw Error("Can not convert the answer into JSON format!");
        }
        var f = 0, k = 0, n;
        for (n in d) d.hasOwnProperty(n) && (b = new Image, b.addEventListener("load", function () {
          a.Oc = ++f === k;
        }, false), b.src = d[n], d[n] = b, f += 1);
        k = f;
        f = 0;
        a.p = d;
      }, method: "GET", url: a.Nd
    });
  }
  function tc(a) {
    var b = s;
    function c() {
      if (k + d.Wd < b.d && d.p && d.Oc && d.H.Sa === d.Rb.length - 1 && d.H.Ja >= d.H.Kc) {
        var a = d;
        a.Ec = a.p.digits;
        a.p = [new uc(141, 0, 533, 552, a.p.backRay, true, 0.002, true), new uc(123, 314, 183, 77, a.p.lChips, false, false, false), new uc(522, 314, 183, 77, a.p.rChips, false, false, false), new uc(0, 209, 130, 80, a.p.lStars, false, false, false), new uc(700, 209, 130, 80, a.p.rStars, false, false, false), new uc(278, 308, 269, 165, a.p.rouletteBack, false, false, false), new uc(278, 308, 269, 165, a.p.rouletteNeon, false, false, false), new uc(58, 124, 712, 286, a.p.fixBack, false, false, false), new uc(64, 287, 45, 45, a.p.dice, false, 0.01, false), new uc(77, 302, 45, 45, a.p.dice, false, -0.02, false), new uc(719, 287, 45, 45, a.p.dice, false, -0.01, false), new uc(706, 302, 45, 45, a.p.dice, false, 0.02, false)];
        oc(d, b);
      } else {
        if (b.d > e + f) {
          a = d;
          if (a.J.length < a.Vd) {
            var m = new vc(Math.random() * d.ta, d.sa);
            m.Ic = 10 * Math.floor(360 * Math.random() / 10);
            m.M.y = -3 * Math.random() - 8;
            m.M.x = 10 * Math.random() - 5;
            m.size = 7;
            m.lc = 0.97;
            m.Zb = 0.1;
            a.J.push(m);
          }
          e = b.d;
        }
        var a = d, g = a.pa, m = g.getContext("2d"), l = [];
        gc(a, g);
        m.fillStyle = "rgba(0, 0, 0, .1)";
        m.fillRect(0, 0, a.ta, a.sa);
        g = a.Zc / 100 * a.ta;
        m.save();
        m.beginPath();
        m.lineWidth = 3;
        m.strokeStyle = "#fff";
        m.moveTo(0, 2);
        m.lineTo(g, 2);
        m.stroke();
        m.closePath();
        m.restore();
        var g = a.ta / 2, h = a.sa / 2, p = Math.floor(200 * Math.random() + 100);
        m.beginPath();
        m.save();
        p = m.createRadialGradient(g, h + (300 * Math.random() - 100), 0.1, g, h + (300 * Math.random() - 100), p);
        p.addColorStop(0.1, "rgba(255,255,255," + (0.5 * Math.random() + 0.5) + ")");
        p.addColorStop(0.8, "hsla(" + 10 * Math.floor(360 * Math.random() / 10) + ", 100%, 50%, " + (0.5 * Math.random() + 0.5) + ")");
        p.addColorStop(1, "hsla(" + 10 * Math.floor(360 * Math.random() / 10) + ", 100%, 50%, 0.1)");
        m.textAlign = "center";
        m.textBaseline = "middle";
        a.H.Ja < a.H.Kc ? a.H.Ja += 2.5 : a.H.Sa < a.Rb.length - 1 && (a.H.Ja = 1, a.H.Sa += 1);
        m.font = parseInt(a.H.Ja) + "px MyriadPro-BoldCond,Tahoma,Geneva,sans-serif";
        m.fillStyle = p;
        m.fillText(a.Rb[a.H.Sa], g, h);
        m.restore();
        m.closePath();
        for (g = 0; g < a.J.length; g++) if (a.J[g].update(), a.J[g].hc(m), h = a.J[g].u.y < 2 * a.sa / 3 ? 1 >= 100 * Math.random() : false, a.J[g].u.y < a.sa / 5 || 0 <= a.J[g].M.y || h || 0 >= a.J[g].u.x || a.J[g].u.x > a.ta) {
          for (var h = a.J[g], p = 10 * Math.random() + 80, t = [], w = 0; w < p; w++) {
            var z = new wc(h.u), H = Math.random() * Math.PI * 2, C = Math.cos(Math.random() * Math.PI / 2) * (Math.floor(6 * Math.random()) + 15);
            z.M.x = Math.cos(H) * C;
            z.M.y = Math.sin(H) * C;
            z.size = 6;
            z.Zb = 0.05;
            z.ic = 0.91;
            z.lc = 0.05 * Math.random() + 0.93;
            z.Vb = true;
            z.color = h.Ic;
            t.push(z);
          }
          a.Z = a.Z.concat(t);
        } else l.push(a.J[g]);
        a.J = l;
        l = [];
        for (g = 0; g < a.Z.length; g++) a.Z[g].update(), 0.1 <= a.Z[g].alpha && 1 <= a.Z[g].size && (a.Z[g].hc(m), l.push(a.Z[g]));
        for (a.Z = l; a.Z.length > a.Ud;) a.Z.shift();
        d.dc = q(b, c, false, 0);
      }
    }
    var d = a, e = 0, f = 800, k = b.d;
    c();
  }
  function gc(a, b, c) {
    c || (c = document.getElementById("gameSection"));
    var d = c.offsetWidth;
    c = c.offsetHeight;
    a.ta !== d && (b.width = a.ta = d);
    a.sa !== c && (b.height = a.sa = c);
  }
  function rc(a, b) {
    this.k = 0;
    this.Mc = 4 * b;
  }
  rc.prototype = { ka: 5, Wa: 0.15 };
  function uc(a, b, c, d, e, f, k, n) {
    this.x = a;
    this.y = b;
    this.b = c;
    this.c = d;
    this.W = e;
    this.r = 0;
    this.re = f;
    this.cd = k;
    this.se = n;
    this.Na = this.wa = 0;
    this.Ta = this.va = 1;
    this.Cc = this.W.width / this.b;
  }
  uc.prototype = {};
  function pc(a) {
    1 < a.Cc && (a.r += 1, a.r >= a.Cc && (a.r = 0));
  }
  function wc(a) {
    this.u = { x: a ? a.x : 0, y: a ? a.y : 0 };
    this.M = { x: 0, y: 0 };
    this.lc = 1.5;
    this.size = 2;
    this.ic = 1;
    this.Zb = 0;
    this.Vb = false;
    this.alpha = 1;
    this.color = this.Bd = 0;
  }
  wc.prototype.update = function () {
    this.M.x *= this.ic;
    this.M.y *= this.ic;
    this.M.y += this.Zb;
    this.u.x += this.M.x;
    this.u.y += this.M.y;
    this.size *= this.lc;
    this.alpha -= this.Bd;
  };
  wc.prototype.hc = function (a) {
    if (0.1 <= this.alpha && 1 <= this.size) {
      a.save();
      a.globalAlpha = 0.7 * Math.random() + 0.3;
      a.globalCompositeOperation = "lighter";
      var b = this.u.x, c = this.u.y, b = a.createRadialGradient(b, c, 0.1, b, c, this.size / 2);
      b.addColorStop(0.1, "rgba(255,255,255," + this.alpha + ")");
      b.addColorStop(0.8, "hsla(" + this.color + ", 100%, 50%, " + this.alpha + ")");
      b.addColorStop(1, "hsla(" + this.color + ", 100%, 50%, 0.1)");
      a.fillStyle = b;
      a.beginPath();
      a.arc(this.u.x, this.u.y, this.Vb ? Math.random() * this.size : this.size, 0, 2 * Math.PI, true);
      a.closePath();
      a.fill();
      a.restore();
    }
  };
  function vc(a, b) {
    wc.apply(this, [{ x: a, y: b }]);
    this.Ic = 0;
  }
  vc.prototype = new wc;
  vc.prototype.hc = function (a) {
    if (0.1 <= this.alpha && 1 <= this.size) {
      a.save();
      a.globalCompositeOperation = "lighter";
      var b = this.u.x, c = this.u.y, b = a.createRadialGradient(b, c, 0.1, b, c, this.size / 2);
      b.addColorStop(0.1, "rgba(255, 255, 255 ," + this.alpha + ")");
      b.addColorStop(1, "rgba(0, 0, 0, " + this.alpha + ")");
      a.fillStyle = b;
      a.beginPath();
      a.arc(this.u.x, this.u.y, this.Vb ? Math.random() * this.size / 2 + this.size / 2 : this.size, 0, 2 * Math.PI, true);
      a.closePath();
      a.fill();
      a.restore();
    }
  };
  function yc(a) {
    this.ea = "";
    this.lb = "casino";
    this.Qc = this.Pc = 0;
    this.ac = false;
    this.dd = a;
    return this;
  }
  yc.prototype = {
    aa: function (a) {
      if (0 !== this.ea.length || 0 !== a) this.ea += a;
    }, ae: function () {
      0 < this.ea.length && (this.ea = this.ea.substring(0, this.ea.length - 1));
    }, fe: function () {
      this.ac && this.w(this.ea / 100, this.lb);
    }, w: function (a, b) {
      "function" === typeof this.dd && this.dd(a, b);
    }
  };
  function zc(a) {
    var b = document.getElementById("clcInfWr");
    if (1 === b.nodeType) a && "block" !== b.style.display ? b.style.display = "block" : a || "none" === b.style.display || (b.style.display = "none"); else throw Error("Element not found!");
  }
  function Ac(a) {
    "casino" === a.lb ? (document.getElementById("clcTrToCs").className = "actTr", document.getElementById("clcTrToAc").className = "") : "account" === a.lb && (document.getElementById("clcTrToCs").className = "", document.getElementById("clcTrToAc").className = "actTr");
  }
  function Bc(a) {
    var b = a.ea;
    if (3 > b.length) for (var c = 3 - b.length; 0 < c; c--) b = "0" + b;
    for (c = 1; 9 >= c; c++) {
      var d = document.getElementById("clcD" + c);
      d.className = "clcDspDgt";
      var e = b[b.length - c];
      "undefined" !== typeof e && (d.className += " clcDN" + e);
    }
    b = parseInt(a.ea);
    c = document.getElementById("clcOkBtn").classList;
    b && !c.contains("clcOkAct") ? (c.add("clcOkAct"), a.ac = true) : !b && c.contains("clcOkAct") && (c.remove("clcOkAct"), a.ac = false);
  }
  function Cc() {
    for (var a = Dc.click, b = E, c = [{ id: "clcBtn1", a: 1, g: b.aa }, { id: "clcBtn2", a: 2, g: b.aa }, { id: "clcBtn3", a: 3, g: b.aa }, { id: "clcBtnDel", a: "", g: b.ae }, { id: "clcBtn4", a: 4, g: b.aa }, { id: "clcBtn5", a: 5, g: b.aa }, { id: "clcBtn6", a: 6, g: b.aa }, { id: "clcBtn0", a: 0, g: b.aa }, { id: "clcBtn7", a: 7, g: b.aa }, { id: "clcBtn8", a: 8, g: b.aa }, { id: "clcBtn9", a: 9, g: b.aa }, { id: "clcOkBtn", a: "OK", g: b.fe }], d = 0; d < c.length; d++) {
      var e = c[d];
      document.getElementById(e.id).addEventListener(a, function (a) {
        return function () {
          a.g.call(b, a.a);
          Bc(b);
        };
      }(e), false);
    }
  }
  function Ec() {
    for (var a = Dc.click, b = E, c = [{ id: "clcTrToCs", dir: "casino" }, { id: "clcTrToAc", dir: "account" }], d = 0; d < c.length; d++) {
      var e = c[d];
      document.getElementById(e.id).addEventListener(a, function (a) {
        return function () {
          b.lb = a;
          Ac(b);
        };
      }(e.dir), false);
    }
  }
  function Fc() {
    this.Vc = "brPHid";
    this.Ra = "swipeUse";
    var a = window.navigator.userAgent.toLowerCase();
    this.Pb = "iOS" === (/(iphone|ipod|ipad) os ([8-9]|10|11|12|13_\d_\d)/.test(a) ? "iOS" : /android/.test(a) ? "android" : "") ? this.Ld : false;
  }
  Fc.prototype = {
    Ld: function () {
      return 90 === Math.abs(window.orientation) && 7 <= Math.abs(document.body.offsetHeight - window.innerHeight) ? true : false;
    }
  };
  function Gc(a, b, c) {
    b = b.classList;
    c && !b.contains(a.Ra) ? b.add(a.Ra) : !c && b.contains(a.Ra) && b.remove(a.Ra);
  }
  function Hc() {
    var a = Ic, b;
    b = document.getElementById(a.Vc);
    b || (b = document.createElement("div"), b.id = a.Vc, document.body.appendChild(b));
    a.Pb() ? b.classList.contains(a.Ra) || Gc(a, b, true) : b.classList.contains(a.Ra) && (window.scrollTo(0, 0), document.body.scrollTop = 0, Gc(a, b, false));
  }
  var Jc = { en: { langName: "English", BookOfWinners: "Book of Winners", CasinoAndStars: "Casino and Stars", CasinoWorld: "Casino World", FireFrenzy: "Fire Frenzy", FireRage: "Fire Rage", Hearts: "Hearts", IceLegend: "Ice Legend", KingOfJewels: "King of Jewels", MagicSecret: "Magic Secret", PiratesFortune: "Pirates Fortune", RiddleOfTheSphinx: "Riddle of the Sphinx", Robinson: "Robinson", RollOfRamses: "Roll of Ramses", SavannaQueen: "Savanna Queen", ScatterWins: "Scatter Wins", SevensOnFire: "Sevens on Fire", SnowWhite: "Snow White", TripleDiamond: "Triple Diamond", TropicalFruit: "Tropical Fruit", UltraSevenHot: "Ultra Seven Hot", GatesOfAvalon: "Gates of Avalon", Money: "Money", Mariner: "Mariner", LuckyLadyGlamor: "Lucky Lady Glamor", Nautilus: "Nautilus", Bananas: "Bananas", CrazyBarmen: "Crazy Barmen", GoldenHarvest: "Golden Harvest", RichFruits: "RichFruits", menu: "MENU", help: "HELP", topJP: "JACKPOT", topBon: "BONUS", infoWelcome: "Welcome!!!", elTicket: "E-Ticket", win: "WIN", bet: "BET", credit: "CREDIT", credits: "CREDITS", insurance: "INSURANCE", gamble: "GAMBLE", maxBet: "MAXBET", auto: "AUTO", betOnLine: "BET ON PAYLINE", lines: "PAYLINES", denTop: "1 CREDIT=", denom: "DENOMINATION", transCash: "CASH TRANSFER", powBy: "", lang: "LANGUAGE", welcomeMessage: "{white}Welcome! {white}Enjoy our games. {magenta}Good Luck!", loadPrepare: "Preparing to load the files...", loadGraphDataLoad: "Loading of image files", initialization: "Initialization...", yes: "Yes", no: "No", loadingAudio: "Loading of audio...", doubleOrCollect: "TAKE YOUR WIN OR TRY TO DOUBLE IT!", drawingComplete: "DRAWING COMPLETED! PLACE YOUR BETS!", chargeExtra: "Additionally credited", selectLines: "SELECT LINES", selectBets: "SELECT BETS", company: "", soundLoadError: "Sounds loading error. Repeat action?", requestError: "Error of data sending. Repeat action?", unknownSid: "Unknown session id. Game will be reloaded in 5 seconds.", takeWin: "TAKE WIN", spin: "SPIN", start: "START", stop: "STOP", reload: "Reload", askActSound: "Would you like to turn on the sounds?", ios8Problem: "Audio is not supported by IOS 8. Game is available without sounds.", ok: "Ok", gmbAmnt: "AMOUNT", gmbWin: "COLOR GAMBLE", gmbWinSuit: "SUIT GAMBLE", prevCards: "PREVIOUS CARDS", red: "RED", black: "BLACK", seltd: "SELECTED", winMoreFG: "YOU WON MORE", freeGames: "FREE GAMES", featureWin: "WIN", played: "PLAYED", spExSym: "WITH SPECIAL EXTRA SYMBOL", minScatters: "for 3 or more symbols", min3Scatters: "for 3 symbols", subsFor: "SUBSTITUTION OF ALL SYMBOLS", prizeMlt: "Prize multiplied", mltpr: "Multiplier", mltprX3: "with win multiplier", subsWithSym: 'with <span class="subSym123"></span> substituting', robSymDesc: "Symbol will be substitute for all symbols except for scatter symbol", fridaySymDesc: "Substitutes for all symbols during the <span>free spin feature</span> except for the scatter symbol", pyramidSymDesc: "Substitutes for all symbols during free games", respin: "Respin", diamSymDesc: "Substitutes for all symbols", gameError: "Unknown error. Game will be reloaded.", retToGame: "BACK TO GAME", waitSec: "Wait...", inCas: "IN CASINO", inAcc: "IN ACCOUNT", balance: "BALANCE", trCsh: "CASH TRANSFER", payTbl: "PAYOUT TABLE", snd: "SOUNDS", gameSets: "GAME SETTINGS", gmSnd: "SOUND", sndOn: "on", sndOff: "off", extraStage: "EXTRA STAGE", clear: "SCRATCH OFF", freeDrawingComplete: "Drawing completed!", visualizations: "Visualizations", freeDraw: "Continue drawing.", visualizationsShowed: "visualizations shown", back: "BACK", next: "NEXT", choose: "CHOOSE", tckSeries: "SERIES", slots: "VIDEO SLOTS", tables: "TABLE GAMES", lotto: "SHORT SLOTS", getGames: "Getting of game list...", playNow: "PLAY NOW!", play: "PLAY", insCode: "Enter code:", noPrivateMode: "Please disable a private mode of browser.", sendReqError: "Data sending error. Please repeat...", wrongSymbols: "Wrong symbols used", longCode: "Code is too long, check it.", shortCode: "Code is too short, check it", scatter: "SCATTER", page: "Page", creditsWon: "CREDITS WON", congratulations: "CONGRATULATIONS! YOU WON JACKPOT" } };
  function Kc(a) {
    var b;
    if (a.responseText) if ("object" !== typeof a.responseText) try {
      b = JSON.parse(a.responseText);
    } catch (c) {
      throw Error("Can not convert the answer into JSON format!");
    } else b = a.responseText; else throw Error("No expected data in answer, or wrong answer.");
    a = b;
    b = [];
    "string" === typeof a ? b.push({ id: -1, text: a }) : "object" === typeof a && "object" === typeof a.error && b.push(a.error);
    var d;
    d = a && a.redirect ? true : false;
    if (!d) {
      if ("object" === typeof a.result && "object" === typeof a.result[0]) {
        var e = a.result[0];
        d = e.info;
        e.error && b.push(e.error);
        "undefined" !== typeof d && "undefined" !== typeof d.denominations && (Lc = d.denominations);
        if (e.data && "object" === typeof e.data) {
          e = e.data;
          if (null != e.settings) {
            var f = e.settings, k = f.max_bet;
            Mc = f.min_bet;
            Nc = k;
            k = f.max_lines;
            Oc = f.min_lines;
            Pc = k;
          }
          if (null != e.win_table) {
            k = e.win_table;
            f = document.getElementById("optPanPTTabCont");
            f.innerHTML = "";
            var k = Qc(k).Db, n = 0, m = [{ W: r[0], ua: { 2: Rc, 3: Sc, 4: Tc, 5: Uc }, oa: false }, { W: r[1], ua: { 2: Vc, 3: Wc, 4: Tc, 5: Xc }, oa: false }, { W: r[2], ua: { 2: Vc, 3: Yc, 4: Tc, 5: Xc }, oa: false }, { W: r[3], ua: { 2: Wc, 3: Sc, 4: Tc, 5: Xc }, oa: false }, { W: r[4], ua: { 3: Yc, 4: Tc, 5: Zc }, oa: false }, { W: r[5], ua: { 3: $c, 4: Tc, 5: Zc }, oa: false }, { W: r[6], ua: { 2: Sc, 3: Vc, 4: Tc, 5: Zc }, oa: false }, { W: r[7], ua: { 3: Rc, 4: Tc, 5: Uc }, oa: false }];
            F = {};
            for (var g in k) if (k.hasOwnProperty(g)) {
              var l = m[n];
              if (!l) break;
              F[g] = new Wa(l.W, k[g].win, l.ua, k[g].scatter || false, k[g].jocker || false, k[g].jokerFree || false, l.oa);
              var h = F[g], p = g, t = G, l = "optPanPTTabCont", w = document.createElement("div");
              w.className = "payTableItem payTblSym" + p + (h.ab ? " scatterSym" : "") + (h.Rd ? " jokerSym" : "") + (h.Sd ? " jokerFreeSym" : "");
              w.innerHTML = '<div class="pTIWr"><div class="pTILS"><div class="pTIImg"></div><div class="pTIFrame"></div></div><div class="pTIRS"><div class="pTITable"></div></div></div>';
              if (p = w.getElementsByClassName("pTIImg")[0]) {
                var z = h, H = document.createElement("img");
                H.src = z.Za.src;
                p.appendChild(H);
              }
              h.kb = w.getElementsByClassName("pTITable")[0];
              Xa(h, t);
              if (h.ab) {
                if (h = w.getElementsByClassName("pTIWr")[0]) t = document.createElement("div"), t.className = "pTIAddInfo", h.appendChild(t);
                if (h = w.getElementsByClassName("pTILS")[0]) t = document.createElement("div"), t.className = "pTIScrStr", t.innerHTML = "<span>" + B("scatter") + "</span>", h.appendChild(t);
              }
              ;
              (l = document.getElementById(l)) && l.appendChild(w);
              F[g].ab && "function" === typeof ad.Jd && ad.Jd();
              n++;
            }
            "ontouchstart" in window && (g = document.createElement("div"), g.id = "optPanPTScroll", f.appendChild(g));
          }
          if ("undefined" !== typeof e.bars) {
            g = e.bars;
            f = e.bars_free || false;
            I = [];
            var k = 0, n = ad.xe || 0, C;
            for (C in g) g.hasOwnProperty(C) && (m = Qc(g[C]).mc, l = false, f && (l = Qc(f[C]).mc), m = new Za({ x: 8 + 148 * k, y: n, b: 147, c: 444 }, m, l, 148, 1.776), I.push(m), k++);
          }
          "undefined" !== typeof e.last ? bd(e.last, true) : bd(e, false);
        }
        if ("undefined" !== typeof d && d && ("undefined" !== typeof d.jackpot && "undefined" !== typeof d.bonus && (g = d.jackpot, f = d.min_bet_jackpot, C = d.bonus, e = d.min_bet_bonus, 0 === cd.length && (cd[0] = new Nb(g, "jpCount", "jp"), cd[1] = new Nb(C, "bonCount", "bonus"), dd()), k = cd[0], k.gc = g, k.ub(), cd[0].fc = f || 0, g = cd[1], g.gc = C, g.ub(), cd[1].fc = e || 0), "undefined" !== typeof d.jackpot_win && (ed = d.jackpot_win), "undefined" !== typeof d.currency && (J = d.currency), "undefined" !== typeof d.credit && (fd = d.credit, C = gd(), A(hd, parseInt(C / M), false), A(id, C, true, J)), "undefined" !== typeof d.insurance && (jd = C = d.insurance, A(kd, parseInt(C / M), false), A(ld, C, true, J)), "undefined" !== typeof d.messages)) {
          d = d.messages;
          for (var ra in d) if (d.hasOwnProperty(ra) && (C = d[ra], e = md, C.id)) {
            g = C.id;
            g in e.Ca && delete e.Ca[g];
            f = e.Ca;
            k = 1e3 * C.repeat || 1;
            n = undefined;
            if (n = C.text || "") {
              n = n.split("{");
              m = "";
              for (l = 0; l < n.length; l++) if ("" !== n[l]) {
                w = n[l].split("}");
                m += "<span ";
                if (-1 < w[0].indexOf("blink")) {
                  z = e;
                  h = w[0];
                  h = h.replace("blink(", "");
                  h = h.replace(")", "");
                  p = h.split(",");
                  t = [];
                  for (H = h = 0; H < p.length; H++) {
                    var ha = p[H];
                    ha - 0 == ha && 0 < ("" + ha).trim().length ? (t.push({ Ga: +ha }), h += +ha) : (t.push({ Qb: ha, qe: +p[++H] }), h += +p[H]);
                  }
                  p = "ba" + Math.random().toString(36).substr(2, 5);
                  z = "@" + z.vb.Tc + "keyframes " + p + " { ";
                  for (ha = H = 0; H < t.length; H++) {
                    var $a = t[H], ic = ha, ha = ha + 100 / (h / ($a.qe || $a.Ga));
                    "undefined" === typeof $a.Ga ? (z += "" + Math.round(ic) + "%{color: " + $a.Qb + ";}", z += "" + Math.round(ha - 1) + "%{color: " + $a.Qb + ";}") : z += "100%{color: " + t[H - 1].Qb + ";}";
                  }
                  t = z += "}";
                  (z = document.getElementsByTagName("style")[0]) ? z.innerHTML += t : (z = document.createElement("style"), z.innerHTML = t, document.getElementsByTagName("head")[0].appendChild(z));
                  m += 'style="animation: ' + (p + " " + h + "ms linear infinite") + ';">';
                } else m += 'style="color:' + w[0] + "; text-shadow: 0 0 2px " + w[0] + '">';
                m += w[1] + "</span>";
              }
              n = m;
            } else n = "";
            f[g] = { repeat: k, text: n, stop: C.stop ? e.v.d + 1e3 * C.stop : e.v.d, start: C.start ? e.v.d + 1e3 * C.start : e.v.d, n: C.active, type: C.type, id: C.id };
          }
          mb(md);
        }
      }
      E && "undefined" !== typeof a.userBalance && "undefined" !== typeof a.championBalance && (E.Pc = a.userBalance, E.Qc = a.championBalance, ra = E, a = document.getElementById("clcInCasVal"), document.getElementById("clcInAccVal").innerHTML = ra.Pc || 0, a.innerHTML = ra.Qc || 0);
      if (b.length) a: {
        for (ra = 0; ra < b.length; ra++) if ("unknown sid" === b[ra].text) {
          od();
          pd.show(B("unknownSid"), { la: B("reload"), g: qd });
          q(s, qd, false, 5e3);
          break a;
        }
        throw Error(JSON.stringify(b));
      }
    }
  }
  function bd(a, b) {
    if ("undefined" !== typeof a.state) {
      var c = a.state;
      L != c && (L = c);
    }
    "undefined" !== typeof a.bonus_symbol && (rd = a.bonus_symbol);
    "undefined" !== typeof a.free_count && (sd = a.free_count);
    "undefined" !== typeof a.free_played && (td = a.free_played);
    if ("undefined" !== typeof a.symbols) {
      var c = a.symbols, c = Qc(c).Db, d;
      for (d in c) if (c.hasOwnProperty(d)) {
        var e = ud(c[d]), f = I[d - 1];
        f.ha = e;
        f.ra = c[d].pos - 1;
      }
      if (b) for (d = 0; d < I.length; d++) c = I[d], vd(c), ab(c), c.B.length = 5, c.Q = bb(c.ra - 5, c.s.length), c.I = 5, cb(c);
    }
    "undefined" !== typeof a.lines && wd(a.lines);
    "undefined" !== typeof a.den && xd(a.den);
    "undefined" !== typeof a.bet && yd(a.bet / M);
    "undefined" !== typeof a.card && (zd = a.card);
    "undefined" !== typeof a.double && (d = a.double, "undefined" !== typeof d.step && (Ad = d.step));
    "undefined" !== typeof a.double_hist && (Bd = a.double_hist);
    "undefined" !== typeof a.win && (d = a.win, L === Cd ? (Dd = d, N = 0) : N = d);
    "undefined" !== typeof a.log && Ed(a.log);
  }
  function Fd() {
    hd = new y(function () {
      return document.getElementById("creditBlock").getElementsByClassName("fieldCount")[0];
    });
    id = new y(function () {
      return document.getElementById("creditBlock").getElementsByClassName("fieldRealCount")[0];
    });
    kd = new y(function () {
      return document.getElementById("insBlock").getElementsByClassName("fieldCount")[0];
    });
    ld = new y(function () {
      return document.getElementById("insBlock").getElementsByClassName("fieldRealCount")[0];
    });
    Gd = new y(function () {
      return document.getElementById("betBlock").getElementsByClassName("wbCountSp")[0];
    });
    Hd = new y(function () {
      return document.getElementById("betBlock").getElementsByClassName("fieldRealCount")[0];
    });
    Id = new y(function () {
      return document.getElementById("plLnsCnt");
    });
    Jd = new y(function () {
      return document.getElementById("winBlock").getElementsByClassName("wbCountSp")[0];
    });
    Kd = new y(function () {
      return document.getElementById("winBlock").getElementsByClassName("fieldRealCount")[0];
    });
    Ld = new y(function () {
      return document.getElementById("gmbACnt");
    });
    Md = new y(function () {
      return document.getElementById("gmbWCnt");
    });
    Nd = new y(function () {
      return document.getElementById("gmbWX2Cnt");
    });
    Od = new y(function () {
      return document.getElementById("bSLineCnt");
    });
    Pd = new y(function () {
      return document.getElementById("bSBOL");
    });
    Qd = new y(function () {
      return document.getElementById("bSBOLReal");
    });
    Rd = new y(function () {
      return document.getElementById("bSBOLCur");
    });
    Sd = new y(function () {
      return document.getElementById("bSDenReal");
    });
    Td = new y(function () {
      return document.getElementById("bSDenCur");
    });
  }
  var hd, id, kd, ld, Gd, Hd, Id, Jd, Kd, Ld, Md, Nd, Od, Pd, Qd, Rd, Sd, Td;
  var Ud = [];
  function O(a, b, c) {
    this.e = document.getElementById(b);
    this.O = document.getElementById(c);
    this.Mb = this.n = false;
    this.name = a;
    this.Ba = false;
    Ud.push(this);
  }
  O.prototype = {
    l: function () {
      return L === Cd && fd >= Mc && (!U || !oa(U)) && 0 === N && false === qe;
    }
  };
  function Wd(a) {
    a.n = false;
    a.O && (a.O.className = "disabled");
  }
  function Xd(a) {
    a.n = true;
    a.O && (a.O.className = "active");
  }
  function P(a, b) {
    for (var c in b) b.hasOwnProperty(c) && (a[c] = b[c]);
  }
  var Q = new O("spin", "spinBtnStr", "spinBtn");
  P(Q, {
    Ba: 32, Xa: 1, Ka: 2, Xb: 3, Ya: 4, Yb: 5, Wb: 6, G: 1, ie: function () {
      Q.Oa(B("spin"));
      Q.G = Q.Xa;
    }, le: function () {
      Q.Oa(B("takeWin"));
      Q.G = Q.Ka;
    }, je: function () {
      Q.Oa(B("start"));
      Q.G = Q.Xb;
    }, ke: function () {
      Q.Oa(B("stop"));
      Q.G = Q.Ya;
    }, me: function () {
      Q.Oa(B("takeWin"));
      Q.G = Q.Yb;
    }, he: function () {
      Q.Oa(B("start"));
      Q.G = Q.Wb;
    }, Fa: function (a) {
      switch (a) {
        case Q.Xa:
          Q.ie();
          break;
        case Q.Ka:
          Q.le();
          break;
        case Q.Xb:
          Q.je();
          break;
        case Q.Ya:
          Q.ke();
          break;
        case Q.Yb:
          Q.me();
          break;
        case Q.Wb:
          Q.he();
      }
    }, Oa: function (a) {
      document.getElementById("spinBtnStr").innerHTML = a.toUpperCase();
    }, j: function () {
      if (Q.G === Q.Xa) {
        Yd();
        R();
        var a;
        a = gd();
        if (G * S * M > a) {
          var b;
          b: {
            b = S;
            for (var c = $d.length - 1; 0 <= c; c--) if ($d[c] * b * M <= a) {
              yd($d[c]);
              b = true;
              break b;
            }
            yd(Mc);
            b = false;
          }
          if (false === b && (b = parseInt(gd() / M), b >= Oc ? (wd(b), b = true) : (wd(Oc), b = false), !b)) b: for (b = Mc * Oc, c = ae(); 0 <= c; c--) {
            var d = Lc[c];
            if (b * d <= a) {
              xd(d);
              break b;
            }
          }
          be();
          a = false;
        } else a = true;
        if (false !== a) {
          L != ce && (L = ce);
          for (a = 0; a < I.length; a++) b = I[a], b.S(), vd(b), b.state = 1;
          Ad = 0;
          de();
          ee();
          fe();
          ge("");
          x(he);
        }
      } else if (Q.G === Q.Ka) ie(); else if (Q.G === Q.Xb) je(); else if (Q.G === Q.Ya) {
        for (a = 0; a < I.length; a++) I[a].Pa = true;
        Wd(Q);
      } else Q.G === Q.Yb ? ke.Ie() : Q.G === Q.Wb && le();
    }, l: function () {
      return Q.G === Q.Ka ? 0 < N && 10 !== me : L === Cd && fd >= Mc && (!U || !oa(U)) && 0 === N && false === qe;
    }
  });
  var ne = new O("maxBet", "maxBetStr", "maxBetBtn");
  P(ne, {
    Ba: 77, j: function () {
      ne.n && oe();
    }
  });
  var pe = new O("auto", "autoStr", "autoBtn");
  P(pe, {
    Ba: 65, j: function () {
      pe.n && (qe = !qe, true === qe ? (x(T), Q.j()) : Wd(pe), pe.vc(qe));
    }, Sb: function () {
      qe = false;
      pe.vc(qe);
    }, vc: function (a) {
      if (this.e) {
        var b = this.e.classList;
        a && !b.contains("autoOn") ? b.add("autoOn") : !a && b.contains("autoOn") && b.remove("autoOn");
      }
    }, l: function () {
      return (qe || !qe && pe.Qd() && L === Cd && 0 === N) && (!U || !oa(U));
    }, Qd: function () {
      return G * M * S * 2 <= fd;
    }
  });
  var re = new O("gamble", "gambleStr", "gambleBtn");
  P(re, {
    Ba: 71, j: function () {
      re.n && (xb(), x(T), se());
    }, ad: function (a) {
      var b = re.O;
      if (b && 1 === b.nodeType) {
        re.ed || (re.ed = b.parentNode);
        var c = re.ed;
        "playBtns" !== b.parentNode.id && "landscape" === a ? (a = document.getElementById("playBtns"), b.parentNode.removeChild(b), a.insertBefore(b, a.lastChild)) : b.parentNode.id !== c && "portrait" === a && (b.parentNode.removeChild(b), c.insertBefore(b, c.lastChild));
      }
    }, l: function () {
      return L === ce && 0 < N && false === qe && 5 > Ad;
    }
  });
  var te = new O("helpOpen", "helpBtnStrWr", "helpBtnStrWr");
  P(te, {
    Ba: 79, j: function () {
      te.n && (xb(), x(T), ue());
    }, l: function () {
      return L === Cd && 0 === N && (!U || !oa(U));
    }
  });
  var ve = new O("optClose", "optPanClsBtnStr", "optPanClsBtn");
  P(ve, {
    Ba: 79, j: function () {
      ve.n && (xb(), x(T), we());
    }, l: function () {
      return U && oa(U);
    }
  });
  var xe = new O("menuBtn", "menuBtnStr", "menuBtn");
  P(xe, {
    Mb: true, j: function () {
      function a() {
        v && "function" === typeof Ab && Ab();
        setTimeout(function () {
          pa(ye);
          ze(B("waitSec"));
          qd();
        }, 500);
      }
      xb();
      ob ? x(T, a) : a();
    }, l: function () {
      return true;
    }
  });
  var Ae = new O("gmbChsRCStrWr", "gmbChsRCStrWr", "gmbChsRC");
  P(Ae, {
    j: function () {
      Ae.n && (x(T), ge(""), Ae.t(true), Be({ color: 1 }));
    }, t: function (a) {
      var b = Ae.e.classList;
      a && !b.contains("sld") ? b.add("sld") : !a && b.contains("sld") && b.remove("sld");
    }, l: function () {
      return L === Ce && 0 < N && 5 > Ad && D.qa;
    }
  });
  var De = new O("gmbChsBCStrWr", "gmbChsBCStrWr", "gmbChsBC");
  P(De, {
    j: function () {
      De.n && (x(T), ge(""), De.t(true), Be({ color: 2 }));
    }, t: function (a) {
      var b = De.e.classList;
      a && !b.contains("sld") ? b.add("sld") : !a && b.contains("sld") && b.remove("sld");
    }, l: function () {
      return L === Ce && 0 < N && 5 > Ad && D.qa;
    }
  });
  var Ee = new O("smlBtnHrtsWr", "smlBtnHrtsWr", "smlBtnHrts");
  P(Ee, {
    j: function () {
      Ee.n && (x(T), ge(""), Ee.t(true), Be({ suit: 3 }));
    }, t: function (a) {
      if (null !== Ee.e) {
        var b = Ee.e.classList;
        a && !b.contains("sld") ? b.add("sld") : !a && b.contains("sld") && b.remove("sld");
      }
    }, l: function () {
      return L === Ce && 0 < N && 5 > Ad && D.qa;
    }
  });
  var Fe = new O("smlBtnDmndWr", "smlBtnDmndWr", "smlBtnDmnd");
  P(Fe, {
    j: function () {
      Fe.n && (x(T), ge(""), Fe.t(true), Be({ suit: 4 }));
    }, t: function (a) {
      if (null !== Fe.e) {
        var b = Fe.e.classList;
        a && !b.contains("sld") ? b.add("sld") : !a && b.contains("sld") && b.remove("sld");
      }
    }, l: function () {
      return L === Ce && 0 < N && 5 > Ad && D.qa;
    }
  });
  var Ge = new O("smlBtnClbsWr", "smlBtnClbsWr", "smlBtnClbs");
  P(Ge, {
    j: function () {
      Ge.n && (x(T), ge(""), Ge.t(true), Be({ suit: 2 }));
    }, t: function (a) {
      if (null !== Ge.e) {
        var b = Ge.e.classList;
        a && !b.contains("sld") ? b.add("sld") : !a && b.contains("sld") && b.remove("sld");
      }
    }, l: function () {
      return L === Ce && 0 < N && 5 > Ad && D.qa;
    }
  });
  var He = new O("smlBtnSpdsWr", "smlBtnSpdsWr", "smlBtnSpds");
  P(He, {
    j: function () {
      He.n && (x(T), ge(""), He.t(true), Be({ suit: 1 }));
    }, t: function (a) {
      if (null !== He.e) {
        var b = He.e.classList;
        a && !b.contains("sld") ? b.add("sld") : !a && b.contains("sld") && b.remove("sld");
      }
    }, l: function () {
      return L === Ce && 0 < N && 5 > Ad && D.qa;
    }
  });
  var Ie = new O("bSLineMinStr", "bSLineMin", "bSLineMin");
  P(Ie, {
    j: function () {
      Ie.n && (x(T), S -= 1, S < Oc && (S = Pc), A(Od, S, false), Je(), Yd(), R(), Ke(true), Le = q(s, function () {
        Me(S);
      }, false, 5e3));
    }, l: function () {
      return L === Cd && fd >= Mc && U && oa(U) && 0 === N && false === qe;
    }
  });
  var Oe = new O("bSLinePlusStr", "bSLinePlus", "bSLinePlus");
  P(Oe, {
    j: function () {
      Oe.n && (x(T), S += 1, S > Pc && (S = Oc), A(Od, S, false), Je(), Yd(), R(), Ke(true), Le = q(s, function () {
        Me(S);
      }, false, 5e3));
    }, l: function () {
      return L === Cd && fd >= Mc && U && oa(U) && 0 === N && false === qe;
    }
  });
  var Pe = new O("bSBetMinStr", "bSBetMin", "bSBetMin");
  P(Pe, {
    j: function () {
      if (Pe.n) {
        x(T);
        var a = $d.indexOf(G);
        -1 === a && (a = 0);
        a -= 1;
        0 > a && (a = $d.length - 1);
        (G = $d[a]) || (G = Nc || 1);
        A(Pd, G, false);
        A(Qd, G * M, true);
        A(Rd, J);
        Je();
        Ke(false);
      }
    }, l: function () {
      return L === Cd && fd >= Mc && U && oa(U) && 0 === N && false === qe;
    }
  });
  var Qe = new O("bSBetPlusStr", "bSBetPlus", "bSBetPlus");
  P(Qe, {
    j: function () {
      if (Pe.n) {
        x(T);
        var a = $d.indexOf(G);
        -1 === a && (a = 0);
        a += 1;
        a >= $d.length && (a = 0);
        (G = $d[a]) || (G = Mc || 1);
        A(Pd, G, false);
        A(Qd, G * M, true);
        A(Rd, J);
        Je();
        Ke(false);
      }
    }, l: function () {
      return L === Cd && fd >= Mc && U && oa(U) && 0 === N && false === qe;
    }
  });
  var Re = new O("bSDenMinStr", "bSDenMin", "bSDenMin");
  P(Re, {
    j: function () {
      x(T);
      var a = ae(), a = a - 1;
      0 > a && (a = Lc.length - 1);
      (M = Lc[a]) || (M = Lc[Lc.length - 1] || 1);
      A(Sd, M, true);
      A(Td, J);
      A(Qd, G * M, true);
      Se();
      Je();
    }, l: function () {
      return L === Cd && fd >= Mc && U && oa(U) && 0 === N && false === qe;
    }
  });
  var Te = new O("bSDenPlusStr", "bSDenPlus", "bSDenPlus");
  P(Te, {
    j: function () {
      if (Te.n) {
        x(T);
        var a = ae(), a = a + 1;
        a >= Lc.length && (a = 0);
        (M = Lc[a]) || (M = Lc[0] || 1);
        A(Sd, M, true);
        A(Td, J);
        A(Qd, G * M, true);
        Se();
        Je();
      }
    }, l: function () {
      return L === Cd && fd >= Mc && U && oa(U) && 0 === N && false === qe;
    }
  });
  var Ue = new O("sndPnlSlider", "sndPnlSlider", "sndPnl");
  P(Ue, {
    Mb: true, j: function () {
      Mb && (ob = !ob, Ve());
    }, l: function () {
      return true === Mb && ob;
    }
  });
  function We() {
    for (var a = 0; a < Ud.length; a++) false === Ud[a].Mb && Wd(Ud[a]);
  }
  function de() {
    for (var a = 0; a < Ud.length; a++) Ud[a].l() ? Xd(Ud[a]) : Wd(Ud[a]);
  }
  function Xe(a, b) {
    "ontouchstart" in window ? b.e.addEventListener(a, function (a) {
      var d = a.timeStamp;
      if (d - Ye < Ze) return a.preventDefault(), false;
      Ye = d;
      b.j();
    }, false) : b.e.addEventListener(a, b.j, false);
  }
  function $e() {
    for (var a = Dc, b = 0, c = Ud.length; b < c; b++) {
      var d = Ud[b];
      d.e && Xe(a.click, d);
    }
    window.addEventListener("keyup", function (a) {
      for (var b = a.keyCode || a.which, c = 0; Ud[c]; c++) {
        var d = Ud[c];
        if (d.Ba === b && d.n) {
          d.j();
          a.preventDefault();
          break;
        }
      }
    }, false);
  }
  var V = 0;
  function af() {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { app: bf, func: "init", id: V } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        Kc(a);
        df();
      }, ca: function (a, b) {
        ef(b);
      }
    });
    V += 1;
  }
  function ee() {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { app: bf, func: "start", id: V, par: { bet: G * M, den: M, lines: S } } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        Kc(a);
        Q.Fa(Q.Ya);
        Xd(Q);
      }, ca: function (a, b) {
        ef(b);
      }
    });
    V += 1;
  }
  function ff() {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { app: bf, func: "start_free", id: V } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        Kc(a);
        Q.Fa(Q.Ya);
        Xd(Q);
        ge('<span style="color: yellow;">' + td + '</span><span style="color:red;">/</span><span style="color: yellow;">' + sd + '</span> <span style="color: white;">' + B("freeGames") + " " + B("played") + "</span>");
      }, ca: function (a, b) {
        ef(b);
      }
    });
    V += 1;
  }
  function gf() {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { app: bf, func: "close", id: V } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        hf = false;
        Kc(a);
      }, ca: function (a, b) {
        ef(b);
      }
    });
    V += 1;
  }
  function jf() {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { app: bf, func: "show_double", id: V } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        Kc(a);
        kf();
      }, ca: function (a, b) {
        ef(b);
      }
    });
    V += 1;
  }
  function lf(a) {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { app: bf, func: "double", id: V, par: a } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        Kc(a);
        D.yc.className = "c" + zd;
        ac(mf);
        Vb(D, s);
        $b(true);
      }, ca: function (a, c) {
        ef(c);
      }
    });
    V += 1;
  }
  function le() {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { app: bf, func: "select_bonus_symbol", id: V } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        Kc(a);
      }, ca: function (a, b) {
        ef(b);
      }
    });
    V += 1;
  }
  function nf() {
    u.w({
      method: "POST", url: localStorage.getItem("slnk"), da: JSON.stringify({ query: { 1: { func: "info", id: V } }, sid: localStorage.getItem("gsid") }), ba: function () { }, X: function () {
        cf();
      }, Y: function (a) {
        Kc(a);
      }, ca: function () { }
    });
    V += 1;
  }
  function of(a, b) {
    E && (zc(true), u.w({
      method: "GET", url: "/play/game_transfer/", da: { type: a, amount: b }, ba: function () {
        zc(false);
      }, X: function () {
        cf();
      }, Y: function (a) {
        0 < b && (Kc(a), q(s, function () {
          false === u.tb && nf();
        }, false, false));
      }, ca: function () { }
    }));
    V += 1;
  }
  function pf(a) {
    u.w({ method: "POST", url: "/play/api_error/", da: { error: JSON.stringify({ appNum: qf, message: a.Be || "", url: a.url || "", line: a.Ae, device: navigator.userAgent.toString() }) }, ba: function () { }, X: function () { }, Y: function () { }, ca: function () { } });
  }
  function rf() {
    sf();
    /(iphone|ipod|ipad) os 8/.test(navigator.userAgent.toLowerCase()) && "standalone" in window.navigator && window.navigator.standalone ? (od(), pd.show(B("ios8Problem"), {
      la: B("ok"), g: function () {
        tf();
      }
    })) : (od(), pd.show(B("askActSound"), {
      la: B("yes"), g: function () {
        ze(B("loadingAudio"));
        uf();
      }
    }, {
      la: B("no"), g: function () {
        tf();
      }
    }));
  }
  function vf() {
    ob = true;
    var a = Dc;
    if (s && a) tb = a; else throw Error("Timer or device events not set");
    yb();
    wf = new v(W, 0.23, 0.19, true, false);
    T = new v(W, 1.16, 0.17, true, false);
    xf = new v(W, 2.1, 10, true, true);
    yf = new v(W, 12.95, 1.05, true, true);
    zf = new v(W, 14.77, 0.6, true, false);
    Af = new v(W, 16, 0.74, true, false);
    Bf = new v(W, 17.5, 1.5, true, false);
    new v(W, 19.75, 0.9, true, false);
    Cf = new v(W, 21.4, 10, true, true);
    new v(W, 32.25, 0.73, true, false);
    Sc = new v(W, 33.75, 0.8, true, false);
    Wc = new v(W, 35.33, 0.83, true, false);
    Yc = new v(W, 36.95, 1, true, false);
    $c = new v(W, 38.73, 1.1, true, false);
    Vc = new v(W, 40.58, 1.53, true, false);
    Rc = new v(W, 42.83, 1.2, true, false);
    Tc = new v(W, 44.75, 2, true, false);
    Uc = new v(W, 47.47, 3.47, true, false);
    Zc = new v(W, 51.75, 3.75, true, false);
    Xc = new v(W, 56.3, 3.5, true, false);
    Df = new v(W, 60.55, 0.2, true, false);
    he = new v(W, 61.49, 9.95, true, true);
    Ef = new v(W, 72.18, 10, true, true);
    Ff = new v(W, 82.98, 18.4, true, false);
    Gf = new v(Hf, 0, 0.4, false, false);
    Mb = true;
    tf();
  }
  function If() {
    od();
    pd.show(B("soundLoadError"), {
      la: B("yes"), g: function () {
        ze(B("loadingAudio"));
        uf();
      }
    }, {
      la: B("no"), g: function () {
        tf();
      }
    });
  }
  function tf() {
    var a = document.getElementById("wrapper");
    a && (a.style.visibility = "visible");
    ze(B("initialization"));
    ad && "function" === typeof ad.xd && ad.xd();
    Jf();
    Kf.kc = new gb(147, 148);
    Lf();
    a = new na(false, 0, 455, 756, 455, "px", 1, 1, 300);
    a.h = document.getElementById("gmbP");
    a.V = document.getElementById("gmbPBRsWr");
    Mf = a;
    X = false;
    af();
  }
  function df() {
    ad && "function" === typeof Nf && Nf();
    va(ye, function () {
      ye.Bb();
      Of();
      Pf();
    });
    if (L === Cd || L === Ce) td = sd = 0, Qf = false, Rf = 0, Sf = rd = false, Dd = N;
    if (L === Tf && 0 < td || L === ce && 0 < sd && sd === td) Uf(), Vf();
    R();
    $e();
    We();
    A(Jd, parseInt(Dd / M), false);
    A(Kd, Wf(Dd, false) + J, false);
    A(Gd, parseInt(G * S * M / M), false);
    A(Hd, Wf(G * S * M, false) + J, false);
    document.getElementById("clcSect") && document.getElementById("optItemTrCh") && (E = new yc(of), Cc(), Ec(), Ac(E), Bc(E));
    Xf();
    bc && new bc(document.getElementById("fSBtn"), document.getElementById("gameOverlay"), Dc.click);
    q(s, function () {
      ua(ye, s, -1);
    }, false, 50);
  }
  function kf() {
    q(s, function () {
      Yf();
    }, false, Mf.Gb || 500);
  }
  function mf() {
    var a = parseInt(N / M);
    0 < a ? x(Bf) : x(Af);
    A(Jd, a);
    A(Kd, Wf(N, false) + J, false);
    A(Ld, a);
    A(Md, 2 * a);
    A(Nd, 4 * a);
    Zf(zd);
    q(s, function () {
      ac($f);
      $b(false);
    }, false, 1500);
  }
  function $f() {
    Yf();
  }
  function Se() {
    A(hd, parseInt(gd() / M), false);
    A(kd, parseInt(jd / M), false);
  }
  function ag() {
    bg(0);
  }
  function cg() {
    bg(1);
  }
  function dg() {
    Pf();
  }
  function eg() {
    fg() && R();
    gg();
    Ke(false);
    oa(Mf) && (Vb(D, s), ua(Mf, s, -1));
    X && oa(X) && (va(X, function () {
      hg(X.h, false);
    }), ua(X, s, -1));
  }
  function be() {
    R();
    Ke(true);
    Of();
    Le = q(s, function () {
      Me(S);
    }, false, 5e3);
    A(Gd, parseInt(G * S * M / M), false);
    A(Hd, Wf(G * S * M, false) + J, false);
    pe.Sb();
    de();
  }
  function ig() {
    var a = new fc(ed, J, B("congratulations"), Dc.click, function () {
      x(xf);
    }, function () {
      ed = 0;
      xb();
      var a = gd();
      A(hd, parseInt(a / M), false);
      A(id, a, true, J);
    }, function () {
      a.Bb(s);
      de();
      a = null;
    });
    sc(a);
    tc(a);
    q(s, function () {
      x(Ff);
    }, false, 50);
  }
  window.onblur = function () {
    true === ob && (ob = false, Ve());
  };
  window.onerror = function (a, b, c) {
    jg(a, b, c);
    return true;
  };
  document.addEventListener("DOMContentLoaded", function () {
    "object" === typeof Jc && (Qb = Jc);
    a: {
      var a;
      a = ("; " + document.cookie).split("; dj_lang=");
      a = 2 === a.length ? a.pop().split(";").shift() : false;
      if (false !== a && Qb[a]) Tb(a); else {
        if (window.localStorage) {
          a = "";
          try {
            a = localStorage.getItem("uAL");
          } catch (b) { }
          if (a) {
            Tb(a);
            break a;
          }
        }
        Tb("en");
      }
    }
    Sb();
    kg();
    window.scrollTo(0, 0);
    lg();
    mg();
    pd = new Bb(new na([{ D: "section", C: "userMessage", parentElement: "gameOverlay", na: [{ D: "span", C: "msgTopText", Qa: B("company") }, { D: "div", C: "msgTextWr", na: [{ D: "span", C: "msgText", Qa: "", Lc: true }] }, { D: "div", C: "msgNoBtnWr", na: [{ D: "span", C: "msgNoBtn", Qa: B("no") }] }, { D: "div", C: "msgYesBtnWr", na: [{ D: "span", C: "msgYesBtn", Qa: B("yes") }] }] }], 364, 167, 364, 167, "px", 0, 1, 300), s, Dc);
    ng();
    ca(s);
    Fd();
    a = document.getElementById("barsCanvas");
    a.setAttribute("width", 756);
    a.setAttribute("height", 444);
    ya = new wa(a, 0, 444);
    md = new jb("msgAreaStr", "jpbWrapper", s, ag, cg);
  }, false);
  var W = document.getElementById("commonSounds"), Hf = document.getElementById("barStpSnd"), og = {}, T, Bf, Af, xf, Ff, wf, yf, zf, Cf, Sc, Wc, Yc, $c, Vc, Rc, Tc, Uc, Zc, Xc, Df, he, Ef, Gf;
  var qf = 132, r = "/static/games/slots/sevens-on-fire/style/images/symbols/seven.png /static/games/slots/sevens-on-fire/style/images/symbols/watermelon.png /static/games/slots/sevens-on-fire/style/images/symbols/grape.png /static/games/slots/sevens-on-fire/style/images/symbols/plum.png /static/games/slots/sevens-on-fire/style/images/symbols/orange.png /static/games/slots/sevens-on-fire/style/images/symbols/lemon.png /static/games/slots/sevens-on-fire/style/images/symbols/cherry.png /static/games/slots/sevens-on-fire/style/images/symbols/star.png /static/games/slots/sevens-on-fire/style/images/symbols/animation_1_sprite.png /static/games/slots/sevens-on-fire/style/images/symbols/animation_2_sprite.png".split(" ");
  function Nf() {
    new y(function () {
      return document.getElementById("fGPCnt");
    });
    Kf.Fd = pg();
    Kf.td = qg();
    rg();
  }
  function qg() {
    var a = new eb(1);
    a.hb = r[9];
    a.nc = a.hb.width / 147;
    a.r = 0;
    a.nb = function () {
      fb(this) && (this.r += 1, this.r >= this.nc && (this.r = 0));
    };
    a.Ea = function (b) {
      var c = { ja: b.b * this.r, $: 0, ia: b.b, K: b.c, x: b.x, y: b.y, b: b.b, c: b.c };
      Ca(a.hb, c, false);
      c = Kf.kc.Fb;
      c = { ja: c.x, $: c.y, ia: c.b, K: c.c, x: b.x, y: b.y, b: b.b, c: b.c };
      Ca(b.pc.Za, c, false);
    };
    a.S = function () {
      this.r = 0;
    };
    return a;
  }
  function pg() {
    var a = new eb(1);
    a.hb = r[8];
    a.nc = a.hb.width / 147;
    a.r = 0;
    a.nb = function () {
      fb(this) && (this.r += 1, this.r >= this.nc && (this.r = 0));
    };
    a.Ea = function (b) {
      var c = Kf.kc.Fb, c = { ja: c.x, $: c.y, ia: c.b, K: c.c, x: b.x, y: b.y, b: b.b, c: b.c };
      Ca(b.pc.Za, c, false);
      c = { ja: b.b * this.r, $: 0, ia: b.b, K: b.c, x: b.x, y: b.y, b: b.b, c: b.c };
      Ca(a.hb, c, false);
    };
    a.S = function () {
      this.r = 0;
    };
    return a;
  }
  function rg() {
    function a(a) {
      4 > a.Ac ? Kf.Fd.Ea(a) : Kf.td.Ea(a);
    }
    for (var b in F) if (F.hasOwnProperty(b)) {
      var c = F[b];
      c.pb = {};
      c.pb.Ea = a;
    }
  }
  var ad = {};
  var ce = "main", Cd = "close", Ce = "double", Tf = "free", bf = qf, Dc = new ib, s = new aa, ya = false, D = new Ub(document.getElementById("gmbChsResC"), document.getElementById("gmbChsResCBack"), document.getElementById("gmbChsResCFront")), sg = document.getElementById("infoStr"), md = null, tg = 0, S = 1, ug = [], G = 1, $d = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100], Lc = [], M = 1, cd = [], ed = 0, fd = 0, jd = 0, Mc = 1, Nc = 1, Oc = 1, Pc = 1, F = {}, I = [], L = Cd, hf = false, rd = false, sd = 0, Rf = 0, td = 0, Qf = false, Bd = [], Ad = 0, zd = 0, Dd = 0, N = 0, vg = 0, Y = [], wg = false, Z = 0, Sf = false, xg = false, yg = 0, $ = [], qe = false, Kf = {}, me = 0, zg = 0, Le = false, Mf = false, X = false, U = false, Ic = false, Ag = false, Ye = 0, Ze = 500;
  function lg() {
    if ("ontouchstart" in window) {
      var a = document.getElementById("gameOverlay"), b = null;
      a.addEventListener("touchstart", function (a) {
        b = a.touches[0].clientY;
      }, false);
      a.addEventListener("touchmove", function (a) {
        if ("optPanPTScroll" === a.target.id) {
          var d = document.getElementById("optPanPTTabCont"), e = a.touches[0].clientY;
          d.scrollTop -= e - b;
          b = e;
        }
        a.preventDefault();
      }, false);
    }
  }
  function mg() {
    var a = new La(document.getElementById("gameSection"), document.getElementById("gM"), document.getElementById("jpbWrapper"), document.getElementById("gB")), b;
    "desktop" !== a.Ma ? (b = function () {
      setTimeout(function () {
        Ma(a);
        "phone" === a.Ma && (re.ad(Oa()), Ic && "function" === typeof Ic.Pb && Hc());
        window.scrollTo(1, 1);
      }, 300);
    }, Ma(a), "phone" === a.Ma && re.ad(Oa())) : (b = function () {
      Pa(a);
    }, Pa(a));
    window.addEventListener("resize", b, false);
    "desktop" !== a.Ma && window.addEventListener("orientationchange", function () {
      setTimeout(function () {
        window.scrollTo(1, 1);
        document.body.scrollTop = 1;
        document.body.scrollLeft = 1;
      }, 400);
    }, false);
  }
  function Bg() {
    for (var a = 0; a < r.length; a++) {
      var b = r[a];
      r[a] = new Image;
      r[a].src = b;
    }
  }
  function Cg() {
    var a = document.getElementById("loadMenuBtnStr");
    a && 1 === a.nodeType && a.addEventListener(Dc.click, qd, false);
  }
  function ng() {
    var a = new ga;
    ye = new na([{ D: "section", C: "loader", Ad: "panels", parentElement: "gameOverlay", na: [{ D: "div", C: "loadMenuBtn", na: [{ D: "span", C: "loadMenuBtnStr" }] }, { D: "div", C: "lmb", na: [{ D: "div", C: "pl", Lc: true }, { D: "span", C: "pi", Qa: B("loadPrepare") }] }] }], 100, 0, 100, 100, "%", 0, 1, 500);
    pa(ye);
    Cg();
    Bg();
    a = ia(a);
    a = new ka(ye, a);
    ze(B("loadGraphDataLoad"));
    la(a, function () {
      rf();
    });
  }
  function sf() {
    q(s, function () {
      Ic = new Fc;
      "function" === typeof Ic.Pb && function () {
        Hc();
        Dg = q(s, arguments.callee, false, 500);
      }();
    }, false, 1e3);
  }
  function ze(a) {
    var b = document.getElementById("pi");
    b && (b.innerHTML = a);
  }
  function od() {
    var a = pd;
    a && a.o && a.o.rc && (fa(a.v, a.o.rc), ta(a.o));
  }
  function uf() {
    Mb = new Gb(ye, vf, If);
    Lb();
  }
  function cf() {
    tg = s.d;
  }
  function ef(a) {
    od();
    pd.show(B("requestError"), {
      la: B("yes"), g: function () {
        u.w(a);
      }
    }, {
      la: B("no"), g: function () {
        document.location.reload(false);
      }
    });
  }
  function dd() {
    for (var a = 0; a < cd.length; a++) Pb(cd[a]);
    s.d >= tg + 2e4 && (u.tb || nf());
    q(s, function () {
      dd();
    }, false, 0);
  }
  function Of() {
    for (var a = G * S * M, b = 0; b < cd.length; b++) {
      var c = cd[b];
      a >= c.fc ? Ob(c, true) : Ob(c, false);
    }
  }
  function gd() {
    var a = fd;
    N && L === Cd && (a -= N);
    ed && (a -= ed);
    return a;
  }
  function oe() {
    yd(Nc);
    wd(Pc);
    Yd();
    R();
    Ke(true);
    Le = q(s, function () {
      Me(S);
    }, false, 5e3);
    Of();
    A(Gd, parseInt(G * S * M / M), false);
    A(Hd, Wf(G * S * M, false) + J, false);
    x(wf);
  }
  function Qc(a) {
    if ("object" == typeof a) {
      var b = {}, c = [], d = [], e;
      for (e in a) a.hasOwnProperty(e) && c.push(e);
      c.sort(function (a, b) {
        return a - b;
      });
      for (e = 0; e < c.length; e++) {
        var f = c[e], k = a[f];
        b[f] = k;
        d.push(k);
      }
      return { Db: b, He: c, mc: d };
    }
    throw Error("Expected argument must be an object.");
  }
  function vd(a) {
    a.s = L === Tf && 0 < td || 0 !== sd && sd === td ? a.Ed : a.ne;
  }
  function ud(a) {
    a = Qc(a).Db;
    var b = [], c;
    for (c in a) a.hasOwnProperty(c) && (c = parseInt(c), isNaN(c) || b.push(parseInt(a[c], 10)));
    return b;
  }
  function wd(a) {
    a = parseInt(a);
    isNaN(a) && (a = Pc);
    S = a < Oc ? Oc : a > Pc ? Pc : a;
    A(Id, S, false);
  }
  function xd(a) {
    var b = Lc.indexOf(a);
    a && -1 !== b || (a = ae(), a += 1, a >= Lc.length && (a = 0), a = Lc[a] || 1);
    M = a;
    Se();
  }
  function ae() {
    var a = Lc.indexOf(M);
    -1 === a && (a = 0);
    return a;
  }
  function yd(a) {
    isNaN(a) && (a = Nc);
    G = a < Mc ? Mc : a > Nc ? Nc : a;
  }
  function Uf() {
    Dd = N;
    for (var a in Y) if (Y.hasOwnProperty(a)) {
      var b = Y[a].win;
      b && (Dd -= b);
    }
  }
  function Ed(a) {
    a = Qc(a).Db;
    Y = [];
    for (var b in a) if (a.hasOwnProperty(b)) {
      var c = new db(a[b]);
      c && Y.push(c);
    }
    Eg();
  }
  function Eg() {
    $ = {};
    for (var a = 0; a < Y.length; a++) {
      var b = Y[a];
      if (5 === b.id) break;
      if (3 !== b.id) for (var c in b.pos) if (b.pos.hasOwnProperty(c)) {
        var d = b.pos[c], e = null, f;
        for (f in d) d.hasOwnProperty(f) && (e = +f);
        var d = c, k = e, d = d - 1, k = k - 1, d = $[d] && $[d][k] ? $[d][k] : undefined;
        (k = I[c - 1].B[e - 1]) && k.length ? (k = 0, 5 === b.id && (k = 1), d && d.length || (d = []), d[k] = { hd: b.sym, count: b.count }, Fg(c, e, d)) : d && d.length ? Fg(c, e, [{ hd: b.sym, count: b.count }, d[1]]) : Fg(c, e, { hd: b.sym, count: b.count });
      }
    }
  }
  function Fg(a, b, c) {
    a -= 1;
    b -= 1;
    $[a] || ($[a] = {});
    var d = 0;
    $[a][b] && $[a][b].count && (d = $[a][b].count);
    d < c.count && ($[a][b] = c);
  }
  function Wf(a, b) {
    var c = a / 100;
    0 == c % 1 && b || (c = c.toFixed(2));
    return c;
  }
  function bg(a) {
    var b = 0;
    a && (b = 1);
    for (a = 0; a < cd.length; a++) {
      var c = cd[a].uc;
      c && (c.style.opacity = b);
    }
  }
  function fe() {
    function a() {
      var e = 0, f = 0, k = 0, n = 1e3 > s.ma ? s.ma : 50;
      c && (f = s.d - c);
      for (var m = 0; m < I.length; m++) {
        var g = false, l = I[m];
        l.Pa && 0 !== m && k++;
        if (0 !== l.state && (e++, 5 > l.state)) {
          l.k += parseInt(n * l.yd) * l.speed;
          a: {
            if (0 <= l.k) {
              if (l.k >= l.Da) {
                g = 1;
                break a;
              }
            } else if (l.k <= -l.Da) {
              g = -1;
              break a;
            }
            g = false;
          }
          if (g) {
            var h = parseInt(l.k / l.Da);
            0 > h && (h *= -1);
            l.I = h;
            l.k %= l.Da;
          }
        }
        if (0 !== l.state) if (1 === l.state) h = l, h.speed += 0.002 * n, 1 <= h.speed && (h.speed = 1, h.state = 2); else if (2 === l.state) l.ha.length && (c || (c = s.d), f >= b[m - k] || l.Pa) && (l.state = 4, h = l, h.Q = 0 <= h.k ? bb(h.ra + 4, h.s.length) : bb(h.ra - 4, h.s.length), 3 <= h.I && (h.I = 1), ab(l)); else if (3 !== l.state) if (4 === l.state) {
          a: {
            var h = l, p = undefined, t = undefined, w = undefined;
            if (0 <= h.k) {
              if (w = h.Q, t = bb(h.ra, h.s.length), p = h.Q - h.I, 0 > p && w < t && (w += h.s.length, p = w - h.I), w >= t && p < t) {
                h.I = w - t + 1;
                h = true;
                break a;
              }
            } else if (0 > h.k && (w = h.Q, t = bb(h.ra - 1, h.s.length), p = h.Q + h.I, p > h.s.length && w > t && (w -= h.s.length, p = bb(p, h.s.length)), w <= t && p > t)) {
              h.I = t - (w - 1);
              h = true;
              break a;
            }
            h = false;
          }
          if (h) {
            l.state = 5;
            l.k = 0;
            l.U.frames = 0;
            d++;
            d === I.length && (Wd(Q), xb());
            if (og.be) {
              h = I.length - 1;
              p = 0;
              t = false;
              for (w = 0; w <= m; w += 1) for (var z = I[w], H = 0; H < z.ha.length; H += 1) if (F[z.ha[H]].ab) {
                w === m && (t = true);
                p += 1;
                break;
              }
              h = t && 3 <= p + (h - m) ? p : false;
            } else h = false;
            if (false !== h) switch (h) {
              case 1:
                x(og.be);
                break;
              case 2:
                x(og.De);
                break;
              case 3:
                x(og.Ee);
                break;
              case 4:
                x(og.Fe);
                break;
              case 5:
                x(og.Ge);
                break;
              default:
                throw Error("USC");
            } else Gf && x(Gf);
          }
        } else 5 === l.state && (Ag && (l.k = l.U.k = l.state = 0), h = l, h.U.frames++, h.U.k = 50 * Math.exp(-0.3 * h.U.frames) * Math.cos(0.5 * h.U.frames + 50), 0.05 >= Math.abs(h.U.k) && (h.U.k = 0, h.state = 0));
        g && cb(l, 1 === g);
        Gg(l, m);
      }
      0 < e ? q(s, a, false, 0) : q(s, dg, false, 0);
    }
    var b = Ya, c = false, d = 0;
    a();
  }
  function Lf() {
    var a = document.getElementById("barsCanvasWr"), b = a.offsetLeft, c = a.offsetTop;
    document.getElementById("lLWr").addEventListener(Dc.click, function (a) {
      var e = a.layerX - b;
      a = a.layerY - c;
      for (var f = 0; f < I.length; f++) {
        var k = I[f];
        if (k.x <= e && e <= k.x + k.b && k.y <= a && a <= k.y + k.c) {
          0 < k.state && 4 > k.state && (k.Pa = true);
          break;
        }
      }
    }, false);
  }
  function Hg() {
    for (var a = 0; a < I.length; a++) if (0 !== I[a].state) return true;
    return false;
  }
  function R() {
    Da();
    for (var a = 0; a < I.length; a++) Gg(I[a], a);
  }
  function Gg(a, b) {
    for (var c = a.B, d = 0; d < c.length; d++) {
      var e = 148 * (d - 1), f = Ig(a, F[c[d]], b), e = parseInt(a.y + e + a.k + a.U.k);
      Da({ x: a.x, y: e, b: 147, c: 148 });
      Ca(f, { ja: 0, $: 0, ia: 147, K: 148, x: a.x, y: e, b: 147, c: 148 }, true);
    }
  }
  function Vf() {
    var a = document.getElementById("barsArea");
    null !== a && (a = a.classList, a.contains("freeStt") || a.add("freeStt"));
  }
  function je() {
    de();
    fg() && R();
    Ke(false);
    if (X && oa(X)) Vf(), Qf = true, Rf = sd, va(X, function () {
      hg(X.h, false);
      je();
    }), ua(X, s, -1); else {
      for (var a = 0; a < I.length; a++) {
        var b = I[a];
        b.S();
        vd(b);
        b.state = 1;
      }
      ff();
      og.Dd ? x(og.Dd) : x(he);
      ad && "function" === typeof ad.Cd ? ad.Cd() : fe();
    }
  }
  function Jg() {
    A(hd, parseInt(gd() / M), false);
    A(kd, parseInt(jd / M), false);
    var a, b = false, c = parseInt(G * S * M / M);
    Gd.a !== c && (b = true);
    Id.a !== S && (a = true, Yd(), R(), Le = q(s, function () {
      Me(S);
    }, false, 5e3), A(Id, S, false));
    if (a || b) A(Gd, c, false), A(Hd, Wf(G * S * M, false) + J, false), Ke(a), Of();
  }
  function Jf() {
    var a = [{ f: [[0, 241], [730, 241]], m: [143, 278], i: ["#929292", "#FFFFFF", "#E2E2E2"], q: [2, 2, 2, 2, 2] }, { f: [[0, 66], [730, 66]], m: [143, 76], i: ["#7B1F46", "#D6377A", "#BE316C"], q: [1, 1, 1, 1, 1] }, { f: [[0, 377], [730, 377]], m: [143, 421], i: ["#392B92", "#644BFF", "#5942E2"], q: [3, 3, 3, 3, 3] }, { f: [[0, 23], [52, 23], [378, 349], [681, 46], [729, 46]], m: [143, 26], i: ["#6F6E15", "#FFFD31", "#DEDC2B"], q: [1, 2, 3, 2, 1] }, { f: [[0, 408], [52, 408], [378, 79], [700, 404], [730, 404]], m: [143, 470], i: ["#632F62", "#E76DE6", "#C95FC8"], q: [3, 2, 1, 2, 3] }, { f: [[0, 166], [108, 166], [231, 43], [483, 43], [624, 187], [730, 187]], m: [143, 191], i: ["#226922", "#4DF14F", "#44D646"], q: [2, 1, 1, 1, 2] }, { f: [[0, 277], [23, 277], [79, 219], [225, 368], [531, 368], [683, 213], [729, 213]], m: [143, 319], i: ["#1F406B", "#4B99FF", "#4288E2"], q: [2, 3, 3, 3, 2] }, { f: [[0, 99], [303, 99], [556, 355], [730, 355]], m: [143, 114], i: ["#664728", "#EAA35D", "#CF9052"], q: [1, 1, 2, 3, 3] }, { f: [[0, 330], [218, 330], [461, 84], [730, 84]], m: [143, 380], i: ["#2C513D", "#65BB8D", "#5AA67D"], q: [3, 3, 2, 1, 1] }, { f: [[0, 201], [103, 201], [213, 89], [513, 392], [730, 392]], m: [143, 232], i: ["#2E3E84", "#516CE7", "#4860CD"], q: [2, 1, 2, 3, 3] }, { f: [[755, 232], [627, 232], [514, 345], [378, 209], [235, 352], [111, 228], [27, 228]], m: [755, 267], i: ["#626262", "#BEBEBE", "#ABABAB"], q: [2, 3, 2, 3, 2] }, { f: [[755, 202], [619, 202], [514, 94], [378, 230], [235, 87], [111, 214], [27, 214]], m: [755, 233], i: ["#194620", "#2B7B38", "#266D32"], q: [2, 1, 2, 1, 2] }, { f: [[755, 58], [649, 58], [524, 183], [377, 36], [228, 185], [95, 52], [27, 52]], m: [755, 67], i: ["#653534", "#E97A78", "#D16E6C"], q: [1, 2, 1, 2, 1] }, { f: [[755, 366], [641, 366], [525, 250], [378, 397], [227, 246], [115, 361], [27, 361]], m: [755, 422], i: ["#3C1061", "#8925DF", "#7921C6"], q: [3, 2, 3, 2, 3] }, { f: [[755, 167], [482, 167], [377, 62], [252, 190], [27, 190]], m: [755, 192], i: ["#69581E", "#F2CB46", "#D2B03D"], q: [2, 2, 1, 2, 2] }, { f: [[755, 276], [479, 276], [377, 378], [252, 253], [27, 253]], m: [755, 318], i: ["#6F0000", "#FF0000", "#DD0000"], q: [2, 2, 3, 2, 2] }, { f: [[755, 22], [549, 22], [378, 193], [226, 41], [27, 41]], m: [755, 25], i: ["#524829", "#BCA55E", "#A79253"], q: [1, 1, 2, 1, 1] }, { f: [[755, 413], [551, 413], [377, 239], [225, 394], [27, 394]], m: [755, 476], i: ["#2B2B2B", "#626262", "#575757"], q: [3, 3, 2, 3, 3] }, { f: [[755, 99], [665, 99], [557, 210], [201, 210], [75, 84], [27, 84]], m: [755, 114], i: ["#181757", "#3733C4", "#312DAD"], q: [1, 2, 2, 2, 1] }, { f: [[755, 332], [669, 332], [557, 220], [198, 220], [80, 341], [27, 341]], m: [755, 382], i: ["#6F6F6F", "#FFFFFF", "#E2E2E2"], q: [3, 2, 2, 2, 3] }];
    ug = [];
    for (var b = Math.ceil(a.length / 2), c = 0; c < a.length; c++) {
      for (var d = a[c], e = 0; e < d.f.length; e++) d.f[e][0] += 0, d.f[e][1] += 0;
      e = "lSLL";
      c >= b && (e = "rSLL");
      d = new Sa(d.f, d.i, d.q, d.m);
      Va(d, document.getElementById(e), "lL" + c);
      d.addListener(Dc, function (a) {
        return function () {
          Me(a, true);
        };
      }(d), function () {
        Yd();
        R();
      });
      ug.push(d);
    }
  }
  function Pf() {
    if (L !== ce && L !== Tf && !Kg || 0 === Y.length) Lg(); else {
      for (var a = [], b = 0; b < Y.length; b++) {
        var c = Y[b];
        c.line && a.push(c.line - 1);
      }
      for (b = 0; b < ug.length; b++) Ta(ug[b], -1 !== a.indexOf(b));
      wg = q(s, Mg, true, 0);
    }
  }
  function fg() {
    if (wg || Y.length) {
      fa(s, wg);
      wg = false;
      Y = [];
      $ = [];
      Z = yg = 0;
      xg = Sf = false;
      for (var a in Kf) if (Kf.hasOwnProperty(a)) {
        var b = Kf[a];
        "function" === typeof b.S && b.S();
      }
      return true;
    }
    return false;
  }
  function gg() {
    L !== Cd && (L = Cd, hf = true, gf());
  }
  function ge(a) {
    sg.innerHTML = a;
  }
  function Mg() {
    Da();
    var a = Y[Z];
    if (a) if (3 === a.id) xb(), fg(), Sf = true, Ng(a), R(), q(s, function () {
      Og(a);
    }, false, 500); else {
      var b = 1.1 - (s.d - xg) / Pg(), c;
      for (c in Kf) if (Kf.hasOwnProperty(c)) {
        var d = Kf[c];
        "function" === typeof d.nb && d.nb(s.d);
      }
      c = 3 < I.length;
      Qg(false, false, a);
      Qg(true, false, a);
      Rg(a, b);
      Qg(true, true, a, c);
      Sg(a, b, c);
      Tg();
    }
  }
  function Ng(a) {
    a = a.pos;
    for (var b = 0; b < I.length; b++) "object" === typeof a[b + 1] && (I[b].tc = true);
  }
  function Og(a) {
    var b = a.pos, c = F[rd], d;
    for (d in b) if (b.hasOwnProperty(d)) for (var e = I[+d - 1], f = 1; f < e.B.length - 1; f++) if (e.B[f] !== rd) {
      e.B[f] = rd;
      b = e.y + (f - 1) * c.height;
      Da({ x: e.x, y: b, b: c.width, c: c.height });
      Ca(c.Za, { ja: 0, $: 0, ia: c.width, K: c.height, x: e.x, y: b, b: c.width, c: c.height }, false);
      q(s, function () {
        Og(a);
      }, false, 500);
      x(Df);
      return;
    }
    Ug(a);
    Pf();
  }
  function Ug(a) {
    for (var b = a.lines, c = +a.win / +b, d = {}, e = 0; e < b; e++) {
      var f = ug[e], k = {}, n;
      for (n in a.pos) if (a.pos.hasOwnProperty(n)) {
        var m = f.Yd[+n - 1];
        k[n] = {};
        k[n][m] = true;
      }
      d[e + 1] = { count: a.count, id: 1, line: e + 1, pos: k, sym: a.sym, win: c };
    }
    Ed(d);
  }
  function Rg(a, b) {
    var c = a.line ? ug[a.line - 1] : false;
    c && Ba(c.i, c.f, b);
  }
  function Tg() {
    var a = Pg();
    xg || (xg = s.d - Pg(), Z = -1);
    ob && 0 > Z ? Vg() : (!ob || 0 < yg) && xg + a <= s.d && Vg();
  }
  function Vg() {
    Z += 1;
    xg = s.d;
    Z >= Y.length && (Z = 0, yg += 1);
    if (Kg && 5 === Y[Z].id) {
      var a = Y.slice(Z + 1);
      fg();
      Y = a;
      a = I[Kg.bar - 1];
      a.S();
      var b = Kg.symbols;
      Kg = undefined;
      vg = 0;
      var c = ud(b);
      a.ha = c;
      a.ra = b.pos - 1;
      R();
      a.state = 1;
      a.Pa = true;
      fe();
      Eg();
    } else 0 === yg ? (a = Y[Z], 3 !== a.id && (Dd += a.win, Dd > N && (Dd = N), A(Jd, parseInt(Dd / M), false), A(Kd, Wf(Dd, false) + J, false), a && (vg += a.win), ge(parseInt(vg / M) + " " + B("creditsWon"))), ob && Wg()) : 1 === yg && 0 === Z && (vg = 0, Lg());
  }
  function Wg() {
    var a = Y[Z], b = F[a.sym], a = false !== rd && true === Sf && og.ee ? og.ee : b.ve[a.count], b = 6 === Y[Z].id;
    if (!a && !b) a = Sc; else if (b || !a.N || 4 !== a.N.readyState) a = [Uc, Zc, Xc], a = a[Math.floor(Math.random() * a.length)];
    x(a, Vg);
  }
  function Pg() {
    return (L === Tf || L === ce) && 0 < sd && 0 < td && false === Sf && false === rd || true === Sf ? 500 : 1e3;
  }
  function Qg(a, b, c, d) {
    for (var e = 0; e < I.length; e++) for (var f = I[e], k = 1, n = f.B.length - 1; k < n; k++) {
      var m = f.B[k], g = F[m], l = 0, h = k - 1, p;
      if (c && 6 === Y[Z].id) g.pb.Ea({ x: f.x, y: f.y + h * g.height, b: g.width, c: g.height, Ac: 0, ud: e, pc: g, Xd: m, Td: h }), e + 1 === I.length && k + 1 === n && "function" === typeof ad.zd && ad.zd(); else if (a && $[e] && $[e][h]) {
        if (l = c.pos, p = e + 1, b || !l[p] || !l[p][k]) if (!b || l[p] && l[p][k]) {
          var t = $[e][h].count, l = f.y + h * g.height;
          true === b && (d && Da({ x: f.x, y: l, b: g.width, c: g.height }), t = c.count);
          p = Kf.kc.Fb;
          p = { ja: p.x, $: p.y, ia: p.b, K: p.c, x: f.x, y: l, b: g.width, c: g.height };
          g.pb ? g.pb.Ea({ x: f.x, y: l, b: g.width, c: g.height, Ac: t, ud: e, pc: g, Xd: m, Td: h }) : (m = Ig(f, g, e), Ca(m, p, false));
        }
      } else a || "undefined" !== typeof $[e] && "undefined" !== typeof $[e][h] || (l = f.y + h * g.height, p = { ja: 0, $: 0, ia: g.width, K: g.height, x: f.x, y: l, b: g.width, c: g.height }, m = Ig(f, g, e), Ca(m, p, false), m = f.x, h = ya, p = m, t = g.width, g = g.height, "undefined" == typeof m && (l = p = 0, t = h.width, g = h.height), za(h, p, l, t, g, "#000", 0.5));
    }
  }
  function Ig(a, b, c) {
    return true === Sf && b.Fc && false === a.tc ? b.Fc : "function" === typeof b.Id ? b.Id(c) : b.Za;
  }
  function Sg(a, b, c) {
    var d = a.pos, e = false;
    if (d) {
      var f = a.line ? ug[a.line - 1] : false;
      f || (f = ug[0]);
      if (!c && a.line) xa(f.m[0], f.m[1], f.i, parseInt(a.win / M), b); else for (var k in d) if (d.hasOwnProperty(k)) {
        c = k - 1;
        for (var n in d[k]) if (d[k].hasOwnProperty(n)) {
          for (var m = n - 1, g = I[c].x, l = I[c].y + 148 * m, h = f.i, p = g + 3, t = l + 3, w = g + 147 - 3, z = l + 3, H = g + 147 - 3, C = l + 148 - 3, ra = g + 3, ha = l + 148 - 3, $a = b, ic = ya, Ua = ic.P, ah = 2 * h.length, xc = 0; xc < h.length; xc++) {
            var nd = ah - 2 * xc;
            Ua.save();
            Ua.beginPath();
            Ua.globalAlpha = $a;
            Ua.strokeStyle = h[xc];
            Ua.lineWidth = nd;
            Aa(ic, [[p - nd / 2, t], [w, z], [H, C], [ra, ha], [p, t - nd / 2]]);
            Ua.stroke();
            Ua.closePath();
            Ua.restore();
          }
          e || (0 === m && (l += 142), a.win && xa(g, l, f.i, parseInt(a.win / M), b), e = true);
        }
      }
    }
  }
  function ie() {
    xb();
    if (0 === me) {
      ge("");
      eg();
      fd += N;
      me = 1;
      var a = 0.005 * M;
      zg = N / 1e4;
      zg < a && (zg = a);
      Xg();
      x(xf);
    } else me = 10, x(yf);
    de();
  }
  function Xg() {
    N -= s.ma * zg * me;
    0 < N ? q(s, function () {
      Xg();
    }, false, false) : (xb(), zg = me = Dd = N = 0, Lg());
    var a = gd();
    A(Jd, parseInt(N / M), false);
    A(Kd, Wf(N, false) + J, false);
    A(hd, parseInt(a / M), false);
    A(id, a, true, J);
  }
  function Ke(a) {
    for (var b = 0; b < ug.length; b++) {
      var c = ug[b], d = G;
      c.bb && (c.bb.innerHTML = d);
      b < S ? (Ta(c, true), true === a && Yg(c)) : Ta(c, false);
    }
  }
  function Yg(a, b) {
    if ("undefined" === typeof b) b = 1; else if (0 >= b) return;
    if ("number" === typeof a) for (var c = 0; c < a; c++) {
      var d = ug[c];
      d && Ba(d.i, d.f, b);
    } else "object" === typeof a && a.i && a.f && Ba(a.i, a.f, b);
  }
  function Me(a, b) {
    function c() {
      var c = 1 - (s.d - d) / 777;
      b && 0 >= c && (d = s.d, c = 1);
      0 < c && L === Cd ? (R(), Yg(a, c)) : (Yd(), R());
    }
    if (!Hg() && !wg) {
      Yd();
      var d = s.d;
      c();
      Le = q(s, c, true, false);
    }
  }
  function Yd() {
    false !== Le && (fa(s, Le), Le = false);
  }
  function Zg() {
    var a = document.getElementById("gmbPBRsWr");
    if (null !== a) {
      a.innerHTML = "";
      for (var b = Qc(Bd).mc, c = 0; c < b.length; c++) Zf(b[c], a);
    }
  }
  function Zf(a, b) {
    b || (b = document.getElementById("gmbPBRsWr"));
    if (b) {
      10 <= b.children.length && b.removeChild(b.lastChild);
      var c = document.createElement("div");
      c.className = "prevCardItem c" + a;
      var d = document.createElement("div");
      d.className = "prevCardItemFrame";
      c.appendChild(d);
      b.insertBefore(c, b.firstChild);
    }
  }
  function se() {
    L !== Ce && (jf(), L != Ce && (L = Ce));
    fg() && R();
    We();
    Zg();
    var a = parseInt(N / M);
    A(Ld, a);
    A(Md, 2 * a);
    A(Nd, 4 * a);
    x(zf);
    ua(Mf, s, 1);
    X && oa(X) && (va(X, function () {
      hg(X.h, false);
    }), ua(X, s, -1));
  }
  function Yf() {
    Ae.t(false);
    De.t(false);
    Ee.t(false);
    Fe.t(false);
    Ge.t(false);
    He.t(false);
    0 < N && L === Ce ? 5 <= Ad ? ie() : (ge(B("doubleOrCollect")), x(Cf), D.qa = true, D.Ob = 100, Wb(), de()) : (Q.Fa(Q.Xa), va(Mf, Lg), Vb(D, s), ua(Mf, s, -1));
  }
  function Be(a) {
    D.Ob = 50;
    D.qa = false;
    We();
    lf(a);
  }
  function hg(a, b) {
    1 === a.nodeType && (true === b && "block" !== a.style.display ? a.style.display = "block" : false === b && "none" !== a.style.display && (a.style.display = "none"));
  }
  function Lg() {
    if (L === ce) {
      var a;
      0 != sd && sd === td ? (Rf = td, a = Qf = true) : a = false;
      a || (Q.Fa(Q.Ka), qe ? (Q.j(), Q.j()) : (ge(B("doubleOrCollect")), x(Ef), de()));
    } else L === Ce ? oa(Mf) ? Yf() : (Q.Fa(Q.Ka), se(), kf()) : L === Tf ? Qf ? sd - Rf ? Qf = false : td < sd && je() : qe && (pe.Sb(), Wd(pe)) : (Q.Fa(Q.Xa), fg() && R(), gg(), Ke(false), vg = 0, ge(B("drawingComplete")), $g());
  }
  function $g() {
    hf ? (We(), q(s, $g, false, 50)) : 0 < ed ? (We(), pe.Sb(), ig()) : qe ? Q.j() : de();
  }
  function qd() {
    var a = "/menu/";
    if (window.localStorage) {
      var b = window.localStorage.getItem("back_url");
      b && (a = b);
    }
    var c;
    try {
      c = window.self !== window.top;
    } catch (d) {
      c = true;
    }
    c && parent ? parent.location.href = b : document.location.assign(b);
    Ic = false;
    fa(s, Dg);
    document.location.assign(a);
  }
  function jg(a, b, c) {
    window.onerror = function () { };
    We();
    pf({ msg: a, url: b, line: c });
    od();
    pd.show(B("gameError"), { la: B("ok"), g: qd });
    q(s, qd, false, 5e3);
  }
  function ue() {
    We();
    false === U && (U = new na(false, 100, 100, 100, 100, "%", 0, 1, 300), U.h = document.getElementById("optPanWr"), U.V = document.getElementById("optPanCont"));
    va(U, function () {
      de();
    });
    E && E.w(0, E.lb);
    bh();
    A(Sd, M, true);
    A(Td, J);
    A(Pd, G, false);
    A(Qd, G * M, true);
    A(Rd, J);
    A(Od, S, false);
    hg(U.h, true);
    q(s, function () {
      ua(U, s, 1);
    }, false, 1);
  }
  function we() {
    We();
    va(U, function () {
      hg(U.h, false);
      de();
    });
    Jg();
    q(s, function () {
      ua(U, s, -1);
    }, false, 1);
  }
  function bh() {
    for (var a in F) F.hasOwnProperty(a) && Xa(F[a], F[a].ab ? G * S : G);
  }
  function ch(a, b) {
    var c = false;
    "optPanPTTab" === b && (c = bh);
    c = new Fa(document.getElementById(a), new na(false, 100, 100, 100, 100, "%", 0, 1, 300), c);
    c.L.h = document.getElementById(b);
    c.L.V = document.getElementById(b + "Cont");
    c.O.classList.add("inUse");
    return c;
  }
  function Xf() {
    function a(a) {
      if (!a.l() && Ea) {
        Ea = false;
        for (var b = 0; b < d.length; b++) {
          var c = d[b];
          Ka(c, false) && Ja(c, false);
        }
        Ka(a, true);
        Ja(a, true);
        "function" === typeof a.Wc && a.Wc();
      }
    }
    var b = ["optItemGmSts", "optItemLng", "optItemSnd", "optItemInf"], c = ["optPanGSTab", "optPanLTab", "optPanSTab", "optPanPTTab"];
    E && (b.push("optItemTrCh"), c.push("optPanTCTab"));
    for (var d = [], e = 0; e < b.length; e++) d.push(ch(b[e], c[e]));
    for (b = 0; b < d.length; b++) c = d[b], c.O.addEventListener(Dc.click, function (b) {
      return function () {
        a(b);
      };
    }(c), false);
    a(d[0]);
  }
  function Ve() {
    ob ? (Xd(Ue), Y.length && -1 < Z && 0 === yg && false !== wg && Wg()) : (Wd(Ue), xb());
  }
  function kg() {
    if (Jc) {
      var a = document.getElementById("lngIcns"), b = function (a, b) {
        var c = '<div class="lngIcn"><div class="lngIcnTop"><div class="lngFlag"></div></div><div class="lngIcnBot"><div class="lngStrWr"><span class="lngStr">' + a + "</span></div></div></div>", d = document.createElement("div");
        d.className = "lngIcnWr " + b;
        d.innerHTML = c;
        return d;
      }, c = function (a, b, c) {
        a.addEventListener(Dc.click, function () {
          var d = a.classList;
          if (!d.contains("active")) {
            for (var e = Array.prototype.slice.call(document.getElementsByClassName("lngIcnWr")), f = 0; f < e.length; f++) {
              var k = e[f].classList;
              k.contains("active") && k.remove("active");
            }
            d.add("active");
            document.getElementById("optItemLangIco").className = c;
            Sb(b);
          }
        }, false);
      }, d;
      for (d in Jc) if (Jc.hasOwnProperty(d)) {
        var e = "" + d, f = e + "Lng", k = b(Jc[d].langName, f);
        a.appendChild(k);
        c(k, e, f);
        Rb === e && (k.className += " active", document.getElementById("optItemLangIco").className = f);
      }
    }
  }
  function Je() {
    var a = G * S * M;
    A(Gd, parseInt(a / M), false);
    A(Hd, Wf(a) + J, false);
  }
  var ke = {}, E, pd, J, Mb, ye, Dg, Kg;
  window.countAndShowFPS = function (a) {
    function b() {
      countAndShowFPS.ya || (countAndShowFPS.ya = []);
      for (var a = (new Date).getTime(), b = 0; b < countAndShowFPS.ya.length; b++) if (0 < countAndShowFPS.ya.length && 1e3 <= a - countAndShowFPS.ya[0]) countAndShowFPS.ya.shift(); else break;
      c.innerHTML = "fps: " + countAndShowFPS.ya.length;
      countAndShowFPS.ya.push(a);
    }
    var c = document.getElementById("fps");
    if (!c) {
      var d = document.getElementById("gameSection"), c = document.createElement("div");
      c.id = "fps";
      d.appendChild(c);
    }
    a ? (countAndShowFPS.Nc = q(s, b, true, 0), c.style.display = "block") : (fa(s, countAndShowFPS.Nc), countAndShowFPS.Nc = null, c.style.display = "none");
  };
}());
