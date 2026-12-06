/* Suav Digital behaviour. Reads content from data.js (window.SUAV). No dependencies. */
(function () {
  "use strict";
  var D = window.SUAV, $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stash(key, val) { // remembered across pages: localStorage first, window.name as a same-tab fallback
    try { localStorage.setItem(key, val); } catch (e) {}
    try {
      var n = (window.name || "").split(";").filter(function (x) { return x && x.indexOf(key + "=") !== 0; });
      n.push(key + "=" + val); window.name = n.join(";");
    } catch (e) {}
  }
  function recall(key) {
    var v = null; try { v = localStorage.getItem(key); } catch (e) {}
    if (v) return v;
    var m = new RegExp("(?:^|;)" + key + "=([^;]*)").exec(window.name || ""); return m ? m[1] : null;
  }

  /* ---------- Theme: one toggle, one saved choice, shared by every page ---------- */
  var root = document.documentElement, themeBtn = $("#theme-toggle");
  function setTheme(t, save) {
    root.dataset.theme = t;
    if (themeBtn) themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
    if (save) {
      stash("suav-theme", t);
    }
  }

  if (themeBtn) {
    setTheme(root.dataset.theme || "light", false);
    themeBtn.addEventListener("click", function () { setTheme(root.dataset.theme === "dark" ? "light" : "dark", true); });
  }
  function adopt() { var t = recall("suav-theme"); if ((t === "light" || t === "dark") && t !== root.dataset.theme) setTheme(t, false); }
  window.addEventListener("storage", function (e) { if (e.key === "suav-theme") adopt(); });
  window.addEventListener("pageshow", adopt);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $("#menu-btn"), nav = $("#site-nav");
  if (menuBtn && nav) {
    var closeMenu = function () { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); };
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { closeMenu(); menuBtn.focus(); } });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".site-header")) closeMenu(); });
    window.matchMedia("(min-width: 961px)").addEventListener("change", closeMenu);
  }

  /* ---------- Trust strip (client names as text) ---------- */
  var marquee = $("#marquee");
  if (marquee) {
    var list = function (hidden) { return "<ul" + (hidden ? ' aria-hidden="true"' : "") + ">" + D.clients.map(function (c) { return '<li><img src="' + esc(c.logo) + '" alt="' + (hidden ? "" : esc(c.name)) + '" loading="lazy" decoding="async"></li>'; }).join("") + "</ul>"; };
    marquee.innerHTML = '<div class="marquee-track">' + list(false) + list(true) + "</div>";
  }

  /* ---------- Grid preview player: only one tile preview can be active at a time ---------- */
  var Player = {
    active: null,
    sound: recall("suav-sound") !== "off",
    load: function (tile) {
      var v = tile.querySelector("video");
      if (v && !v.getAttribute("src")) { v.preload = "metadata"; v.src = v.dataset.src + "#t=" + v.dataset.t; }
    },
    play: function (tile) {
      if (this.active && this.active !== tile) this.stop(this.active);
      var v = tile.querySelector("video"); this.load(tile);
      this.active = tile; this.mark(tile, true);
      v.muted = !this.sound;
      var p = v.play();
      if (p && p.catch) p.catch(function (err) {
        if (Player.active !== tile) return;
        if (err && err.name === "NotAllowedError" && !v.muted) { // browser blocks sound until the visitor interacts: fall back to silent preview
          v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () { Player.stop(tile); });
        } else Player.stop(tile);
      });
    },
    stop: function (tile) {
      var v = tile.querySelector("video"); v.pause();
      try { v.currentTime = parseFloat(v.dataset.t) || 0; } catch (e) {}
      if (this.active === tile) this.active = null;
      this.mark(tile, false);
    },
    toggle: function (tile) { this.active === tile ? this.stop(tile) : this.play(tile); },
    mark: function (tile, on) {
      tile.classList.toggle("is-playing", on);
      tile.querySelector(".tile-btn").setAttribute("aria-label", (on ? "Pause preview: " : "Play preview: ") + tile.dataset.label);
      this.paintSound(tile);
    },
    paintSound: function (tile) {
      var v = tile.querySelector("video"), muted = tile.classList.contains("is-playing") ? v.muted : !this.sound;
      tile.classList.toggle("is-muted", muted);
      tile.querySelector(".tile-snd").setAttribute("aria-label", (muted ? "Turn sound on: " : "Turn sound off: ") + tile.dataset.label);
    },
    setSound: function (on) {
      this.sound = on; stash("suav-sound", on ? "on" : "off");
      if (this.active) this.active.querySelector("video").muted = !on;
      document.querySelectorAll(".tile").forEach(function (t) { Player.paintSound(t); });
    },
    stopAll: function () { if (this.active) this.stop(this.active); }
  };
  window.SuavPlayer = Player; // exposed for testing
  document.addEventListener("visibilitychange", function () { if (document.hidden) Player.stopAll(); });
  window.addEventListener("pagehide", function () { Player.stopAll(); });

  var seen = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { Player.load(e.target); seen.unobserve(e.target); } });
  }, { rootMargin: "400px 0px" }) : null;
  var visible = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting && Player.active === e.target) Player.stop(e.target); });
  }, { threshold: 0.25 }) : null;

  var I_PLAY = '<svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg><svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg>';
  var I_SND = '<svg class="i-on" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6h3L8.5 2.5v11L4.5 10h-3z"/><path class="ln" d="M10.8 5.4a3.6 3.6 0 0 1 0 5.2M12.7 3.5a6.3 6.3 0 0 1 0 9"/></svg><svg class="i-off" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6h3L8.5 2.5v11L4.5 10h-3z"/><path class="ln" d="M11 5.8l3.4 4.4M14.4 5.8L11 10.2"/></svg>';
  var I_EXP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="ln" d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>';

  function labelOf(p, i) { return p.client ? p.client + " video" : "Video " + (i + 1); }

  function tileHTML(p, i) {
    var label = labelOf(p, i);
    return '<article class="tile" data-index="' + i + '" data-label="' + esc(label) + '">' + 
      '<div class="frame"' + (p.ratio ? ' style="--ratio:' + esc(p.ratio) + '"' : "") + ">" +
      '<video muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" data-src="' + esc(p.src) + '" data-t="' + (p.t || 0) + '"></video>' +
      '<button class="tile-open" type="button" aria-label="Open full screen: ' + esc(label) + '"></button>' +
      '<span class="tile-exp">' + I_EXP + "</span>" +
      '<button class="tile-btn" type="button" aria-label="Play preview: ' + esc(label) + '">' + I_PLAY + "</button>" +
      '<button class="tile-snd" type="button" aria-label="Turn sound off: ' + esc(label) + '">' + I_SND + "</button></div></article>";
  }
  function wireTiles(scope, items) {
    scope.querySelectorAll(".tile").forEach(function (tile) {
      var frame = $(".frame", tile), v = $("video", tile), open = $(".tile-open", tile);
      if (seen) seen.observe(tile); else Player.load(tile);
      if (visible) visible.observe(tile);
      Player.paintSound(tile);
      frame.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !reduce.matches) Player.play(tile); });
      frame.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") Player.stop(tile); });
      open.addEventListener("click", function () { Lightbox.open(items, parseInt(tile.dataset.index, 10), open); });
      $(".tile-btn", tile).addEventListener("click", function () { Player.toggle(tile); });
      $(".tile-snd", tile).addEventListener("click", function () { Player.setSound(tile.classList.contains("is-muted")); });
      frame.addEventListener("focusout", function (e) { if (Player.active === tile && !frame.contains(e.relatedTarget) && !frame.matches(":hover")) Player.stop(tile); });
      v.addEventListener("volumechange", function () { Player.paintSound(tile); });
      v.addEventListener("error", function () { // one quiet retry before giving up on a tile
        if (!v.getAttribute("src")) return;
        var n = (parseInt(v.dataset.retry || "0", 10)) + 1; v.dataset.retry = n;
        if (n <= 2) setTimeout(function () { v.src = v.dataset.src + (n === 1 ? "#t=" + v.dataset.t : ""); v.load(); }, 600 * n);
        else tile.classList.add("err");
      });
    });
  }

  /* ---------- Full-screen viewer (one native <dialog>, shared by the grids and the About bento) ---------- */
  var Lightbox = {
    dlg: null, v: null, items: [], i: 0, opener: null, fs: false,
    build: function () {
      if (this.dlg) return;
      var d = document.createElement("dialog"); d.className = "lb"; d.setAttribute("aria-label", "Video viewer");
      d.innerHTML = '<div class="lb-top"><p class="lb-cap"></p><span class="lb-count"></span>' +
        '<button class="lb-btn lb-close" type="button" aria-label="Close video"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="ln" d="M3 3l10 10M13 3L3 13"/></svg></button></div>' +
        '<div class="lb-stage"><video class="lb-video" playsinline controls loop controlslist="nofullscreen" preload="auto"></video>' +
        '<button class="lb-btn lb-nav lb-prev" type="button" aria-label="Previous video"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="ln" d="M10 2L4 8l6 6"/></svg></button>' +
        '<button class="lb-btn lb-nav lb-next" type="button" aria-label="Next video"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="ln" d="M6 2l6 6-6 6"/></svg></button></div>';
      document.body.appendChild(d); this.dlg = d; this.v = $(".lb-video", d);
      var self = this;
      $(".lb-close", d).addEventListener("click", function () { self.close(); });
      $(".lb-prev", d).addEventListener("click", function () { self.go(-1); });
      $(".lb-next", d).addEventListener("click", function () { self.go(1); });
      d.addEventListener("click", function (e) { if (e.target === d) self.close(); });
      d.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { self.go(-1); e.preventDefault(); }
        else if (e.key === "ArrowRight") { self.go(1); e.preventDefault(); }
      });
      d.addEventListener("close", function () { self.cleanup(); });
      document.addEventListener("fullscreenchange", function () {
        if (document.fullscreenElement === d) self.fs = true;
        else if (!document.fullscreenElement && self.fs) { self.fs = false; if (d.open) self.close(); } // Esc leaves full screen and closes the viewer in one step
      });
    },
    open: function (items, i, opener) {
      this.build(); this.items = items; this.opener = opener || null;
      Player.stopAll(); Bento.hold(true); if (window.SuavHero) setTimeout(window.SuavHero.sync, 0);
      document.documentElement.classList.add("lb-open");
      if (!this.dlg.open) this.dlg.showModal();
      this.show(i);
      if (this.dlg.requestFullscreen) { try { var r = this.dlg.requestFullscreen(); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
      $(".lb-close", this.dlg).focus();
    },
    show: function (i) {
      var n = this.items.length; this.i = (i + n) % n; var it = this.items[this.i], v = this.v;
      $(".lb-cap", this.dlg).textContent = it.client || "";
      $(".lb-count", this.dlg).textContent = n > 1 ? (this.i + 1) + " / " + n : "";
      this.dlg.setAttribute("aria-label", (it.client ? it.client + " video" : "Video " + (this.i + 1)) + (n > 1 ? ", " + (this.i + 1) + " of " + n : ""));
      this.dlg.classList.toggle("single", n < 2);
      v.src = it.src; v.currentTime = 0; v.muted = !Player.sound;
      var p = v.play();
      if (p && p.catch) p.catch(function (err) {
        if (err && err.name === "NotAllowedError" && !v.muted) { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () {}); }
      });
    },
    go: function (d) { if (this.items.length > 1) this.show(this.i + d); },
    dlg_open: function () { return !!(this.dlg && this.dlg.open); },
    close: function () { if (this.dlg && this.dlg.open) this.dlg.close(); else this.cleanup(); },
    cleanup: function () {
      if (!this.dlg) return;
      this.fs = false;
      if (document.fullscreenElement && document.exitFullscreen) { try { var r = document.exitFullscreen(); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
      this.v.pause(); this.v.removeAttribute("src"); this.v.load();
      document.documentElement.classList.remove("lb-open");
      Bento.hold(false); if (window.SuavHero) window.SuavHero.sync();
      if (this.opener && document.contains(this.opener)) this.opener.focus();
      this.opener = null;
    }
  };
  window.SuavLightbox = Lightbox; // exposed for testing

  /* ---------- About page bento: all previews play together (silent), full screen with sound on click ---------- */
  var Bento = {
    cells: [], held: false,
    hold: function (on) { this.held = on; this.sync(); },
    sync: function () {
      var go = !this.held && !document.hidden && !reduce.matches;
      this.cells.forEach(function (c) {
        if (go && c.visible) { if (c.v.paused) { var p = c.v.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (!c.v.paused) c.v.pause();
      });
    }
  };
  window.SuavBento = Bento;
  var bentoEls = document.querySelectorAll("[data-bento]");
  if (bentoEls.length) {
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { Bento.cells.forEach(function (c) { if (c.el === e.target) c.visible = e.isIntersecting; }); }); Bento.sync();
    }, { threshold: 0.25 }) : null;
    var bItems = D.bento.map(function (b) { return { src: b.src, client: b.client || "" }; });
    bentoEls.forEach(function (el) {
      var i = parseInt(el.dataset.bento, 10), b = D.bento[i]; if (!b) return;
      var label = labelOf(b, i);
      el.innerHTML = '<video muted loop playsinline preload="metadata" tabindex="-1" aria-hidden="true" src="' + esc(b.src) + "#t=" + (b.t || 0) + '"' + (b.pos ? ' style="object-position:' + esc(b.pos) + '"' : "") + "></video>" +
        '<button class="cell-open" type="button" aria-label="Open full screen: ' + esc(label) + '"></button>' +
        '<span class="cell-ico">' + I_EXP + "</span>";
      var c = { el: el, v: $("video", el), visible: !io };
      Bento.cells.push(c); if (io) io.observe(el);
      $(".cell-open", el).addEventListener("click", function (e) { Lightbox.open(bItems, i, e.currentTarget); });
    });
    document.addEventListener("visibilitychange", function () { Bento.sync(); });
    reduce.addEventListener("change", function () { Bento.sync(); });
    Bento.sync();
  }

  /* ---------- Expanding video panels (About and Portfolio tops) ----------
     Hover, focus or tap a panel and it widens while the others narrow. All play silently while on screen;
     clicking the open panel (or pressing Enter) plays it full screen with sound. */
  document.querySelectorAll("[data-panels]").forEach(function (box) {
    var list = box.dataset.panels === "about" ? D.aboutPanels : D.portfolioPanels;
    if (!list || !list.length) { box.hidden = true; return; }
    var items = list.map(function (p) { return { src: p.src, client: "" }; }), active = Math.min(parseInt(box.dataset.active || "0", 10), list.length - 1);
    box.innerHTML = list.map(function (p, i) {
      return '<button class="panel" type="button" data-i="' + i + '" aria-label="Video ' + (i + 1) + ' of ' + list.length + ', open full screen">' +
        '<video muted loop playsinline preload="metadata" tabindex="-1" aria-hidden="true" src="' + esc(p.src) + "#t=" + (p.t || 0) + '"></video>' +
        '<span class="panel-ico">' + I_EXP + "</span></button>";
    }).join("");
    var panels = [].slice.call(box.querySelectorAll(".panel"));
    var setActive = function (i) { active = i; panels.forEach(function (el, k) { el.classList.toggle("on", k === i); }); };
    setActive(active);
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { Bento.cells.forEach(function (c) { if (c.el === e.target) c.visible = e.isIntersecting; }); }); Bento.sync();
    }, { threshold: 0.2 }) : null;
    panels.forEach(function (el, i) {
      Bento.cells.push({ el: el, v: el.querySelector("video"), visible: !io }); if (io) io.observe(el);
      el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") setActive(i); });
      var touched = false;
      el.addEventListener("pointerdown", function (e) { touched = e.pointerType !== "mouse"; });
      el.addEventListener("keyup", function () { touched = false; });
      el.addEventListener("focus", function () { if (!touched) setActive(i); }); // keyboard focus expands; a tap is handled on click
      el.addEventListener("click", function () {
        if (touched && active !== i) { setActive(i); return; } // first tap on a touchscreen expands, the next opens full screen
        Lightbox.open(items, i, el);
      });
    });
    Bento.sync();
  });
  if (!window.__panelsWired) { window.__panelsWired = true; document.addEventListener("visibilitychange", function () { Bento.sync(); }); reduce.addEventListener("change", function () { Bento.sync(); }); }

  /* ---------- Landing hero: 3D SUAV wordmark with videos orbiting it ---------- */
  var stage = $("#stage");
  if (stage) {
    // heroMode "follow": a two-line headline whose letters each turn towards the cursor (no videos, no spin).
    // heroMode "orbit": the SUAV wordmark you can spin, with the videos orbiting it (heroVideos turns the videos on or off).
    var follow = D.config.heroMode === "follow";
    var w3 = $("#suav3d"), face = '<span class="face" aria-hidden="true">SUAV</span>';
    if (follow) {
      var letters = function (text) {
        return text.split(" ").map(function (word) {
          return '<span class="hl-word">' + word.split("").map(function (ch) {
            // a 3D block letter: soft cast shadow, extrusion layers in the same colour (slightly shaded), then the face
            var c = esc(ch), ex = "";
            for (var k = 14; k >= 1; k--) ex += '<span class="ch-x" style="--i:' + k + '">' + c + "</span>";
            return '<span class="ch"><span class="ch-sh">' + c + "</span>" + ex + '<span class="ch-f">' + c + "</span></span>";
          }).join("") + "</span>";
        }).join(" ");
      };
      var l1 = D.config.heroLine1 || "SUAV", l2 = D.config.heroLine2 || "DIGITAL";
      face = '<span class="hl-line" aria-hidden="true">' + letters(l1) + '</span><span class="hl-line" aria-hidden="true">' + letters(l2) + "</span>";
      w3.setAttribute("aria-label", l1 + " " + l2);
      stage.classList.add("follow");
    }
    w3.innerHTML = face;
    var heroList = follow || D.config.heroVideos === false ? [] : D.hero; // orbiting videos only in "orbit" mode
    var heroItems = heroList.map(function (h) { return { src: h.src, client: "" }; });
    var rings = [{ rad: 1, tilt: 11, roll: -3, speed: 14, dir: 1, size: 1 }]; // one even orbit, four videos 90 degrees apart
    var satsEl = $("#sats"), sats = heroList.map(function (h, idx) {
      var b = document.createElement("button"); b.type = "button"; b.className = "sat"; b.dataset.i = idx;
      b.setAttribute("aria-label", "Open full screen: Video " + (idx + 1));
      b.innerHTML = '<video muted loop playsinline preload="metadata" tabindex="-1" aria-hidden="true" src="' + esc(h.src) + "#t=" + (h.t || 0) + '"></video>';
      satsEl.appendChild(b); return { el: b, v: b.firstChild, h: h, ring: rings[h.ring] || rings[0] };
    });
    var P = 2600, phase = 0, geo = { R: 400, cw: 140 }, raf = 0, last = 0, heroSeen = true, heroPaused = false, heroHover = false;
    function project(ring, deg) {
      var th = deg * Math.PI / 180, al = ring.tilt * Math.PI / 180, be = ring.roll * Math.PI / 180, R = geo.R * ring.rad;
      var x0 = R * Math.sin(th), z0 = R * Math.cos(th), y1 = z0 * Math.sin(al), z1 = z0 * Math.cos(al);
      var x2 = x0 * Math.cos(be) - y1 * Math.sin(be), y2 = x0 * Math.sin(be) + y1 * Math.cos(be), s = P / (P - z1);
      return { x: x2 * s, y: y2 * s, z: z1, s: s };
    }
    function drawLines() {
      var back = "", front = "";
      rings.forEach(function (ring) {
        var seg = "", prevFront = null;
        for (var d = 0; d <= 360; d += 4) {
          var p = project(ring, d), fr = p.z >= 0, pt = p.x.toFixed(1) + " " + p.y.toFixed(1);
          if (prevFront === null || fr !== prevFront) { if (seg) (prevFront ? front : back) && (prevFront ? (front += seg) : (back += seg)); seg = "M" + pt; prevFront = fr; }
          else seg += "L" + pt;
        }
        if (seg) prevFront ? (front += seg) : (back += seg);
      });
      $("#lines-back").innerHTML = '<path d="' + back + '"/>'; $("#lines-front").innerHTML = '<path d="' + front + '"/>';
    }
    function render() {
      sats.forEach(function (o) {
        var p = project(o.ring, o.h.a + phase * o.ring.dir * o.ring.speed), w = geo.cw * o.ring.size;
        o.el.style.setProperty("--w", w + "px");
        o.el.style.transform = "translate(-50%,-50%) translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px) scale(" + p.s.toFixed(3) + ")";
        o.el.style.zIndex = p.z >= 0 ? 4 : 1;
        // depth of field: behind the wordmark the video softens, coming forward it sharpens again
        var depth = Math.max(0, -p.z / (geo.R * o.ring.rad)), blur = Math.min(1, depth / 0.85) * 6;
        o.el.style.filter = blur > 0.15 ? "blur(" + blur.toFixed(1) + "px) brightness(" + (1 - blur * 0.03).toFixed(2) + ")" : "none";
      });
    }
    function measure() {
      var W = stage.clientWidth;
      // the orbit is wider than the whole word, so the videos travel round S, U, A and V
      geo.R = W <= 480 ? Math.min(Math.max(W * 0.4, 120), 170) : W <= 900 ? Math.min(Math.max(W * 0.39, 150), 340) : Math.min(Math.max(W * 0.36, 300), 540);
      geo.cw = W <= 480 ? 58 : Math.min(Math.max(W * 0.078, 70), 120);
      if (sats.length) drawLines(); render();
    }
    function running() { return heroSeen && !document.hidden && !reduce.matches && !heroPaused && !heroHover && !Lightbox.dlg_open(); }
    function loop(now) {
      if (!running()) { raf = 0; last = 0; return; }
      if (last) phase += Math.min(now - last, 100) / 1000; last = now; render(); raf = requestAnimationFrame(loop);
    }
    var heroSync = function () {
      var go = running();
      sats.forEach(function (o) { if (heroSeen && !document.hidden && !reduce.matches && !heroPaused && !Lightbox.dlg_open()) { if (o.v.paused) { var p = o.v.play(); if (p && p.catch) p.catch(function () {}); } } else if (!o.v.paused) o.v.pause(); });
      if (go && !raf) raf = requestAnimationFrame(loop);
    };
    window.SuavHero = { sync: heroSync, state: function () { return { phase: phase, running: running() }; } };
    measure(); window.addEventListener("resize", function () { measure(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { heroSeen = es[0].isIntersecting; stage.classList.toggle("offscreen", !heroSeen); heroSync(); }, { threshold: 0.1 }).observe(stage);
    document.addEventListener("visibilitychange", heroSync); reduce.addEventListener("change", heroSync);
    sats.forEach(function (o) {
      o.el.addEventListener("click", function () { Lightbox.open(heroItems, parseInt(o.el.dataset.i, 10), o.el); });
      o.el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { heroHover = true; } });
      o.el.addEventListener("pointerleave", function () { heroHover = false; heroSync(); });
    });
    if (follow) {
      /* Each letter turns to face the cursor (or a finger while it touches the screen), then eases back when it leaves */
      var chars = [].slice.call(w3.querySelectorAll(".ch")).map(function (el) { return { el: el, x: 0, y: 0, rx: 0, ry: 0 }; });
      var ptr = null, fraf = 0;
      var measureChars = function () { chars.forEach(function (c) { var r = c.el.getBoundingClientRect(); c.x = r.left + r.width / 2; c.y = r.top + r.height / 2; }); };
      var tickF = function () {
        var moving = false, vw = window.innerWidth, vh = window.innerHeight;
        if (ptr) measureChars();
        chars.forEach(function (c) {
          var ty = 0, tx = 0;
          if (ptr) {
            ty = Math.max(-40, Math.min(40, (ptr.x - c.x) / (vw * 0.5) * 40));
            tx = Math.max(-32, Math.min(32, -(ptr.y - c.y) / (vh * 0.5) * 32));
          }
          c.ry += (ty - c.ry) * 0.12; c.rx += (tx - c.rx) * 0.12;
          if (Math.abs(ty - c.ry) + Math.abs(tx - c.rx) > 0.05) moving = true;
          c.el.style.transform = "rotateX(" + c.rx.toFixed(2) + "deg) rotateY(" + c.ry.toFixed(2) + "deg)";
        });
        fraf = (moving || ptr) && heroSeen && !document.hidden ? requestAnimationFrame(tickF) : 0;
      };
      var kickF = function () { if (!fraf && !reduce.matches) fraf = requestAnimationFrame(tickF); };
      document.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse" && e.buttons === 0) return;
        ptr = { x: e.clientX, y: e.clientY }; kickF();
      }, { passive: true });
      document.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") { ptr = { x: e.clientX, y: e.clientY }; kickF(); } }, { passive: true });
      var release = function (e) { if (!e || e.pointerType !== "mouse") { ptr = null; kickF(); } };
      document.addEventListener("pointerup", release); document.addEventListener("pointercancel", release);
      document.documentElement.addEventListener("mouseleave", function () { ptr = null; kickF(); });
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) kickF(); }).observe(stage);
      heroSync();
    } else {
    /* Spin the wordmark: drag (mouse or touch) or arrow keys; it keeps turning a little after release, then settles into a slow sway */
    var tilt = $("#tilt"), rx = 0, ry = 0, vy = 0, vx = 0, drag = null, idleT = 0, settle = 0, sraf = 0, lastT = 0;
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", "Suav wordmark. Drag, or use the arrow keys, to spin it.");
    function frame(now) {
      var dt = lastT ? Math.min(now - lastT, 50) / 16.7 : 1; lastT = now;
      if (!drag) {
        if (Math.abs(vy) > 0.05 || Math.abs(vx) > 0.05) { ry += vy * dt; rx += vx * dt; vy *= Math.pow(0.95, dt); vx *= Math.pow(0.95, dt); settle = 0; }
        else {
          vy = vx = 0;
          var home = Math.round(ry / 360) * 360; // return to the front face, then sway gently
          settle = Math.min(1, settle + 0.012 * dt);
          idleT += dt / 60;
          var sway = reduce.matches ? -10 : Math.sin(idleT * 2 * Math.PI / 11) * 16;
          ry += (home + sway - ry) * 0.06 * settle * dt; rx += (0 - rx) * 0.08 * dt;
        }
      }
      rx = Math.max(-45, Math.min(45, rx));
      tilt.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      sraf = (heroSeen && !document.hidden) ? requestAnimationFrame(frame) : 0;
    }
    function kick() { if (!sraf) { lastT = 0; sraf = requestAnimationFrame(frame); } }
    stage.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || e.target.closest(".sat")) return;
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, touch: e.pointerType !== "mouse" };
      vy = vx = 0; stage.classList.add("dragging"); kick();
      if (!drag.touch) stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(), dtm = Math.max(1, now - drag.t);
      ry += dx * 0.45; vy = dx * 0.45 * 16.7 / dtm;
      if (!drag.touch) { rx -= dy * 0.3; vx = -dy * 0.3 * 16.7 / dtm; }
      drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
    });
    var endDrag = function (e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (performance.now() - drag.t > 80) { vy = vx = 0; }
      if (reduce.matches) vy = vx = 0;
      drag = null; settle = 0; stage.classList.remove("dragging");
    };
    stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag); stage.addEventListener("lostpointercapture", endDrag);
    stage.addEventListener("keydown", function (e) {
      var k = { ArrowLeft: [0, -20], ArrowRight: [0, 20], ArrowUp: [12, 0], ArrowDown: [-12, 0] }[e.key];
      if (!k) return; e.preventDefault(); rx += k[0]; ry += k[1]; settle = 0; kick();
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) kick(); }).observe(stage);
    document.addEventListener("visibilitychange", kick);
    kick();
    heroSync();
    }
  }

  /* ---------- Landing services list (same four groups as the About accordion) ---------- */
  var svc = $("#svc-list");
  if (svc) {
    svc.innerHTML = D.services.map(function (s, i) {
      return '<li><a class="svc-row" href="about.html#' + s.id + '"><span class="svc-n">0' + (i + 1) + '</span><span class="svc-t">' + esc(s.title) + "</span>" +
        '<span class="svc-i">' + s.items.map(esc).join(" · ") + '</span><span class="svc-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a></li>';
    }).join("");
  }

  /* ---------- Work grid: first 12 in three columns, the rest in two (portfolio); landing shows a 3x3 preview ---------- */
  // works for one grid per page, and for the single-page preview where the landing and portfolio grids sit side by side
  document.querySelectorAll("[data-work-grid]").forEach(function (grid) {
    var limit = parseInt(grid.dataset.limit || "0", 10), items = limit ? D.projects.slice(0, limit) : D.projects;
    var main = limit ? items : items.slice(0, 12), rest = limit ? [] : items.slice(12), restEl = grid.dataset.rest ? document.getElementById(grid.dataset.rest) : null;
    grid.innerHTML = main.map(function (p, i) { return tileHTML(p, i); }).join("");
    wireTiles(grid, items);
    if (restEl) {
      restEl.hidden = !rest.length;
      restEl.innerHTML = rest.map(function (p, i) { return tileHTML(p, 12 + i); }).join("");
      wireTiles(restEl, items);
    }
  });

  /* ---------- Services accordion: every item opens and closes on its own ---------- */
  var acc = $("#accordion");
  if (acc) {
    acc.innerHTML = D.services.map(function (s, i) {
      return '<div class="acc-item' + (i === 0 ? " open" : "") + '" id="' + s.id + '">' +
        '<h3><button class="acc-btn" type="button" id="' + s.id + '-btn" aria-expanded="' + (i === 0) + '" aria-controls="' + s.id + '-panel">' + esc(s.title) + '<span class="pm" aria-hidden="true"></span></button></h3>' +
        '<div class="acc-panel" id="' + s.id + '-panel" role="region" aria-labelledby="' + s.id + '-btn"><div><div class="acc-body"><p>' + esc(s.blurb) + "</p><ul>" +
        s.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div></div></div></div>";
    }).join("");
    var setItem = function (item, on) { item.classList.toggle("open", on); $(".acc-btn", item).setAttribute("aria-expanded", String(on)); };
    acc.addEventListener("click", function (e) {
      var b = e.target.closest(".acc-btn"); if (!b) return;
      var item = b.closest(".acc-item"); setItem(item, !item.classList.contains("open"));
    });
    var fromHash = function () { var t = location.hash && acc.querySelector(location.hash); if (t && t.classList.contains("acc-item")) setItem(t, true); };
    fromHash(); window.addEventListener("hashchange", fromHash);
  }

  /* ---------- Team ---------- */
  var team = $("#team-grid");
  if (team) {
    team.innerHTML = D.team.map(function (m) {
      return '<figure class="person" style="margin:0"><div class="photo"><img src="' + esc(m.photo) + '" alt="Portrait of ' + esc(m.name) + '" loading="lazy" style="object-position:' + esc(m.pos) + '"></div><figcaption><h3>' + esc(m.name) + "</h3><p>" + esc(m.title) + "</p></figcaption></figure>";
    }).join("");
  }

  /* ---------- Shared links and footer values ---------- */
  document.querySelectorAll("[data-instagram]").forEach(function (a) { a.href = D.config.instagram; a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll("[data-location]").forEach(function (el) { el.textContent = D.config.location; });
  if (D.config.whatsapp) document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
    a.href = "https://wa.me/" + D.config.whatsapp.replace(/\D/g, ""); a.textContent = D.config.whatsapp; a.target = "_blank"; a.rel = "noopener";
  });
})();
