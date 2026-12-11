/* The Coat · interactive figures (§7), plus the small helper kit app.js also uses. */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var doc = document;
  var motionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function reduced() { return !!(motionMQ && motionMQ.matches); }

  /* h('div', {class: 'x', onclick: fn}, child, [children], 'text') ; 'svg:rect' makes SVG elements */
  function h(tag, props) {
    var isSvg = tag.indexOf('svg:') === 0;
    var el = isSvg ? doc.createElementNS(SVGNS, tag.slice(4)) : doc.createElement(tag);
    if (props) {
      for (var k in props) {
        if (!Object.prototype.hasOwnProperty.call(props, k)) continue;
        var v = props[k];
        if (v == null || v === false) continue;
        if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { for (var i = 0; i < c.length; i++) add(el, c[i]); return; }
    el.appendChild(typeof c === 'object' ? c : doc.createTextNode(String(c)));
  }

  /* Storage is optional sugar: every call is wrapped. */
  var store = {
    get: function (k, session) { try { return (session ? window.sessionStorage : window.localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, session) { try { (session ? window.sessionStorage : window.localStorage).setItem(k, v); return true; } catch (e) { return false; } },
    remove: function (k, session) { try { (session ? window.sessionStorage : window.localStorage).removeItem(k); } catch (e) { /* ignore */ } }
  };

  /* Replace {nextPocket} / {fellowTraveler}. Returns null when a token's value is empty,
     so the caller can skip the whole element. */
  function fillTokens(text) {
    if (typeof text !== 'string') return text;
    var owner = (window.COAT && window.COAT.owner) || {};
    var missing = false;
    var out = text.replace(/\{(nextPocket|fellowTraveler)\}/g, function (m, key) {
      var v = owner[key] == null ? '' : String(owner[key]).trim();
      if (!v) missing = true;
      return v;
    });
    return missing ? null : out;
  }

  /* Calls cb(isVisible) as the element enters/leaves view. once: stop after first entry. */
  function onVisible(el, cb, opts) {
    opts = opts || {};
    if (!('IntersectionObserver' in window)) { cb(true); return null; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        cb(e.isIntersecting, e);
        if (e.isIntersecting && opts.once) io.disconnect();
      });
    }, { threshold: opts.threshold == null ? 0.25 : opts.threshold, rootMargin: opts.rootMargin || '0px' });
    io.observe(el);
    return io;
  }

  var uidN = 0;
  function uid(prefix) { uidN += 1; return (prefix || 'u') + '-' + uidN; }

  window.CoatKit = { h: h, add: add, store: store, reduced: reduced, fillTokens: fillTokens, onVisible: onVisible, uid: uid, SVGNS: SVGNS };

  /* Figure registry: CoatDemos[name](mountEl, data, figureEl). Filled in below. */
  var D = window.CoatDemos = {};

  var UI = window.COAT_UI || {};
  var C = window.COAT || {};

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  /* point on a circle; deg is a compass angle (0 = up, clockwise) */
  function pt(cx, cy, r, deg) { var a = deg * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
  function live(cls) { return h('p', { 'class': cls || 'sr-only', 'aria-live': 'polite' }); }
  function tween(ms, step, done) {
    if (reduced() || ms <= 0) { step(1); if (done) done(); return function () {}; }
    var t0 = null, id = 0, stopped = false;
    function f(now) {
      if (stopped) return;
      if (t0 === null) t0 = now;
      var k = clamp((now - t0) / ms, 0, 1);
      step(easeOut(k));
      if (k < 1) id = requestAnimationFrame(f); else if (done) done();
    }
    id = requestAnimationFrame(f);
    return function () { stopped = true; cancelAnimationFrame(id); };
  }

  /* ---------------------------------------------------------------------
     7.1 Hero assembly: pattern pieces glide in from the cutting table.
     First visit per session only; skipped with reduced motion or a deep link.
     --------------------------------------------------------------------- */
  D['hero-assembly'] = function (svg) {
    if (!svg) return;
    var labels = UI.patternLabels || {};
    Array.prototype.forEach.call(svg.querySelectorAll('.cut-label'), function (t) {
      t.textContent = String(labels[t.getAttribute('data-label')] || '').toUpperCase();
    });
    if (store.get('coat:assembled', true) || reduced() || location.hash.length > 1) return;
    store.set('coat:assembled', '1', true);

    var CUT = {
      'body': 'translate(0px, 16px) scale(.97)',
      'lining': 'translate(0px, -30px) rotate(5deg)',
      'shoulder-l': 'translate(-48px, -36px) rotate(-10deg)',
      'shoulder-r': 'translate(48px, -36px) rotate(10deg)',
      'lapel-l': 'translate(-60px, 8px) rotate(-12deg)',
      'lapel-r': 'translate(60px, 8px) rotate(12deg)',
      'collar': 'translate(0px, -64px) rotate(-4deg)',
      'sleeve-l': 'translate(-78px, 34px) rotate(-14deg)',
      'sleeve-r': 'translate(78px, 34px) rotate(14deg)',
      'pocket-c': 'translate(88px, -32px) rotate(9deg)',
      'pocket-l': 'translate(-98px, 50px) rotate(-14deg)',
      'pocket-r': 'translate(98px, 50px) rotate(14deg)'
    };
    var order = Object.keys(CUT);
    var parts = order.map(function (k) { return svg.querySelector('[data-part="' + k + '"]'); }).filter(Boolean);
    var seams = svg.querySelector('.seams');
    var maskRect = svg.querySelector('#hero-seam-mask rect');
    var btns = Array.prototype.slice.call(svg.querySelectorAll('.btn'));
    var skip = document.querySelector('.hero__skip');
    var timers = [], stopSeams = null, done = false;

    svg.classList.add('is-cut');
    parts.forEach(function (p) { p.style.transform = CUT[p.getAttribute('data-part')]; });
    btns.forEach(function (b) { b.style.transform = 'scale(0)'; });
    if (seams && maskRect) { maskRect.setAttribute('height', '0'); seams.setAttribute('mask', 'url(#hero-seam-mask)'); }
    if (skip) { skip.textContent = UI.skip; skip.hidden = false; }

    function finish() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      if (stopSeams) stopSeams();
      svg.classList.add('is-instant');
      parts.forEach(function (p) { p.style.transform = ''; p.style.transitionDelay = ''; });
      btns.forEach(function (b) { b.style.transform = ''; b.classList.remove('is-pop'); });
      if (maskRect) maskRect.setAttribute('height', '760');
      if (seams) seams.removeAttribute('mask');
      svg.classList.remove('is-cut', 'is-assembling');
      if (skip) {
        var hadFocus = document.activeElement === skip;
        skip.hidden = true;
        if (hadFocus) { var h1 = document.getElementById('top-h'); if (h1) h1.focus({ preventScroll: true }); }
      }
      requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.remove('is-instant'); }); });
    }
    if (skip) skip.addEventListener('click', finish);

    var STAGGER = 120, START = 200;
    var seamAt = START + (parts.length - 1) * STAGGER + 500;
    var btnAt = seamAt + 300;
    timers.push(setTimeout(function () {
      svg.classList.add('is-assembling');
      parts.forEach(function (p, i) { p.style.transitionDelay = (i * STAGGER) + 'ms'; p.style.transform = ''; });
    }, START));
    timers.push(setTimeout(function () {
      svg.classList.remove('is-cut');
      if (!maskRect) return;
      stopSeams = tween(600, function (k) { maskRect.setAttribute('height', String(760 * k)); });
    }, seamAt));
    btns.forEach(function (b, i) {
      timers.push(setTimeout(function () { b.style.transform = ''; b.classList.add('is-pop'); }, btnAt + i * 60));
    });
    timers.push(setTimeout(finish, btnAt + btns.length * 60 + 420));
  };

  /* ---------------------------------------------------------------------
     7.5 Lining flip: the coat's front, then the silk lining inside.
     --------------------------------------------------------------------- */
  D['lining-flip'] = function (mount, piece) {
    var L = UI.lining || {};
    var myLine = String((C.owner && C.owner.myLine) || '').trim();
    var backBody;
    if (myLine) {
      backBody = h('p', { 'class': 'flip__embroidery' }, myLine);
    } else {
      var src = (piece.prescription && piece.prescription.ifThen && piece.prescription.ifThen[0]) || '';
      var qs = (src.slice(src.indexOf(':') + 1).match(/[^?]+\?/g) || []).map(function (s) { return s.trim(); });
      backBody = h('ol', { 'class': 'flip__questions' }, qs.map(function (q) { return h('li', null, q); }));
    }
    var openBtn = h('button', { 'class': 'woven woven--dark flip__btn', type: 'button' }, L.open);
    var closeBtn = h('button', { 'class': 'woven flip__btn flip__btn--silk', type: 'button' }, L.close);
    var front = h('div', { 'class': 'flip__face flip__front' },
      h('p', { 'class': 'flip__label' }, L.front),
      h('blockquote', { 'class': 'flip__quote' }, h('p', null, piece.quote.text)),
      h('p', { 'class': 'flip__by' }, piece.quote.by),
      openBtn);
    var back = h('div', { 'class': 'flip__face flip__back', 'aria-hidden': 'true', inert: true },
      h('p', { 'class': 'flip__label' }, L.back),
      backBody,
      closeBtn);
    var card = h('div', { 'class': 'flip' }, h('div', { 'class': 'flip__inner' }, front, back));
    var readout = live();
    mount.appendChild(card);
    mount.appendChild(readout);
    function set(open) {
      card.classList.toggle('is-flipped', open);
      front.toggleAttribute('inert', open);
      back.toggleAttribute('inert', !open);
      front.setAttribute('aria-hidden', open ? 'true' : 'false');
      back.setAttribute('aria-hidden', open ? 'false' : 'true');
      readout.textContent = open ? L.back : L.front;
      (open ? closeBtn : openBtn).focus({ preventScroll: true });
    }
    openBtn.addEventListener('click', function () { set(true); });
    closeBtn.addEventListener('click', function () { set(false); });
  };

  /* ---------------------------------------------------------------------
     7.6 Might dial + "who am I fighting for?" + likely outcomes.
     --------------------------------------------------------------------- */
  D['might-dial'] = function (mount, piece) {
    var M = C.demos.mightDial, S = M.settings, U = UI.might || {};
    var N = S.length, A0 = -135, A1 = 135;
    var W = 560, H = 330, cx = 280, cy = 168, KR = 70;
    function ang(i) { return A0 + (A1 - A0) * i / (N - 1); }

    var svg = h('svg:svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'dial__svg', 'aria-hidden': 'true', focusable: 'false' });
    var p0 = pt(cx, cy, 92, A0), p1 = pt(cx, cy, 92, A1);
    svg.appendChild(h('svg:path', { 'class': 'dial__track', d: 'M' + p0.join(',') + ' A92,92 0 1 1 ' + p1.join(',') }));
    var ticks = [], labels = [];
    S.forEach(function (s, i) {
      var a = ang(i), t0 = pt(cx, cy, 84, a), t1 = pt(cx, cy, 101, a);
      var tick = h('svg:line', { 'class': 'dial__tick', x1: t0[0], y1: t0[1], x2: t1[0], y2: t1[1] });
      svg.appendChild(tick); ticks.push(tick);
      var lp = pt(cx, cy, 118, a);
      var anchor = lp[0] < cx - 10 ? 'end' : lp[0] > cx + 10 ? 'start' : 'middle';
      var parts = s.label.split(/,\s+/);
      if (parts.length > 1) parts[0] += ',';
      var text = h('svg:text', { 'class': 'dial__label', x: lp[0], y: lp[1], 'text-anchor': anchor });
      parts.forEach(function (line, j) {
        text.appendChild(h('svg:tspan', { x: lp[0], dy: j === 0 ? (parts.length > 1 ? '-0.2em' : '0.35em') : '1.2em' }, line.toUpperCase()));
      });
      text.addEventListener('click', function () { setVal(i, true); });
      svg.appendChild(text); labels.push(text);
    });

    var knob = h('div', { 'class': 'dial__knob' }, h('span', { 'class': 'dial__needle' }));
    knob.style.left = (cx / W * 100) + '%';
    knob.style.top = (cy / H * 100) + '%';
    knob.style.width = (2 * KR / W * 100) + '%';
    var stage = h('div', { 'class': 'dial__stage', role: 'slider', tabindex: '0', 'aria-label': piece.rule, 'aria-valuemin': '0', 'aria-valuemax': String(N - 1), 'aria-orientation': 'horizontal' }, svg, knob);
    var readLabel = h('span', { 'class': 'dial__read-label' });
    var readNote = h('span', { 'class': 'dial__read-note' });
    var read = h('p', { 'class': 'dial__read', 'aria-live': 'polite' }, readLabel, readNote);

    var val = -1, swapT = 0;
    function setVal(i, user) {
      i = clamp(i, 0, N - 1);
      if (i === val) return;
      val = i;
      knob.style.transform = 'translate(-50%, -50%) rotate(' + ang(i) + 'deg)';
      stage.setAttribute('aria-valuenow', String(i));
      stage.setAttribute('aria-valuetext', S[i].label);
      stage.classList.toggle('is-hot', i >= 4);
      ticks.forEach(function (t, j) { t.classList.toggle('is-on', j === i); });
      labels.forEach(function (t, j) { t.classList.toggle('is-on', j === i); });
      function paint() { readLabel.textContent = S[i].label; readNote.textContent = S[i].note; read.classList.remove('is-swap'); }
      if (!user || reduced()) { paint(); return; }
      read.classList.add('is-swap');
      clearTimeout(swapT);
      swapT = setTimeout(paint, 160);
    }
    setVal(0, false);

    stage.addEventListener('keydown', function (e) {
      var k = e.key, next = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') next = val + 1;
      else if (k === 'ArrowLeft' || k === 'ArrowDown') next = val - 1;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = N - 1;
      else if (k === 'PageUp') next = val + 2;
      else if (k === 'PageDown') next = val - 2;
      if (next === null) return;
      e.preventDefault();
      setVal(next, true);
    });
    var dragging = false;
    function fromPointer(e) {
      var r = knob.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var a = Math.atan2(dx, -dy) * 180 / Math.PI;
      a = clamp(a, A0, A1); // the gap at the bottom snaps to the nearest end
      setVal(Math.round((a - A0) / ((A1 - A0) / (N - 1))), true);
    }
    knob.addEventListener('pointerdown', function (e) {
      dragging = true; knob.setPointerCapture(e.pointerId); stage.focus({ preventScroll: true }); e.preventDefault();
    });
    knob.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
    knob.addEventListener('pointerup', function () { dragging = false; });
    knob.addEventListener('pointercancel', function () { dragging = false; });

    /* Who am I fighting for? */
    var F = M.fightingFor;
    var who = 'me';
    var bMe = h('button', { type: 'button', 'class': 'seg__btn', 'aria-pressed': 'true' }, F.me);
    var bOrg = h('button', { type: 'button', 'class': 'seg__btn', 'aria-pressed': 'false' }, F.org);
    function bar(k, label, v) {
      return h('div', { 'class': 'ff__col', 'data-k': k },
        h('div', { 'class': 'ff__slot' }, h('div', { 'class': 'ff__bar', style: '--v:' + v }, h('div', { 'class': 'ff__fill' }))),
        h('span', { 'class': 'ff__name' }, label));
    }
    var ffBars = h('div', { 'class': 'ff__bars' }, bar('me', F.me, 0.3), bar('org', F.org, 0.92));
    var ffLive = live();
    function setWho(k) {
      who = k;
      bMe.setAttribute('aria-pressed', String(k === 'me'));
      bOrg.setAttribute('aria-pressed', String(k === 'org'));
      Array.prototype.forEach.call(ffBars.children, function (c) { c.classList.toggle('is-on', c.getAttribute('data-k') === k); });
      ffLive.textContent = F.barLabel + ': ' + (k === 'me' ? F.me : F.org);
    }
    bMe.addEventListener('click', function () { setWho('me'); });
    bOrg.addEventListener('click', function () { setWho('org'); });
    var ff = h('figure', { 'class': 'subfig ff' },
      h('h4', { 'class': 'subfig__title' }, U.fightingTitle),
      h('div', { 'class': 'seg', role: 'group', 'aria-label': U.fightingTitle }, bMe, bOrg),
      h('div', { 'class': 'ff__chart' }, h('span', { 'class': 'ff__axis' }, F.barLabel), ffBars),
      ffLive,
      h('figcaption', null, F.caption));
    setWho('me');

    /* Likely outcomes from using might */
    var O = M.outcomes;
    function group(title, items, cls) {
      return h('div', { 'class': 'oc__group ' + cls },
        h('p', { 'class': 'oc__title' }, title),
        h('ul', { 'class': 'oc__list' }, items.map(function (it, i) {
          return h('li', { 'class': 'oc__row' },
            h('span', { 'class': 'oc__label' }, it.label),
            h('span', { 'class': 'oc__track' }, h('span', { 'class': 'oc__bar', style: '--w:' + it.w + ';--i:' + i })));
        })));
    }
    var oc = h('figure', { 'class': 'subfig oc' },
      h('h4', { 'class': 'subfig__title' }, U.outcomesTitle),
      group(O.typicalTitle, O.typical, 'is-typical'),
      group(O.betterTitle, O.better, 'is-better'),
      h('figcaption', null, O.caption));
    onVisible(oc, function (vis) { if (vis) oc.classList.add('is-in'); }, { once: true, threshold: 0.35 });

    mount.appendChild(stage);
    mount.appendChild(read);
    mount.appendChild(h('div', { 'class': 'subfigs' }, ff, oc));
  };

  /* ---------------------------------------------------------------------
     7.12 Laugh meter: same joke, rising title, rising laughter.
     --------------------------------------------------------------------- */
  D['laugh-meter'] = function (mount) {
    var Lm = C.demos.laughMeter, T = Lm.titles, R = Lm.reactions, U = UI.laugh || {};
    var LEVELS = [0, 0.2, 0.42, 0.64, 0.84, 1];
    var LAG = [0, 0.14, 0.05, 0.22, 0.09, 0.17, 0.02, 0.2, 0.11, 0.06, 0.25, 0.04];
    var svg = h('svg:svg', { viewBox: '0 0 480 66', 'class': 'lm__faces', 'aria-hidden': 'true', focusable: 'false' });
    var faces = LAG.map(function (lag, j) {
      var x = 20 + j * 40, y = 34;
      var g = h('svg:g', { 'class': 'lm__face', style: 'animation-delay:' + ((j % 5) * 70) + 'ms' });
      g.appendChild(h('svg:circle', { 'class': 'lm__head', cx: x, cy: y, r: 15 }));
      var eyeL = h('svg:path', { 'class': 'lm__eye' }), eyeR = h('svg:path', { 'class': 'lm__eye' }), mouth = h('svg:path', { 'class': 'lm__mouth' });
      g.appendChild(eyeL); g.appendChild(eyeR); g.appendChild(mouth);
      svg.appendChild(g);
      return { x: x, y: y, lag: lag, eyeL: eyeL, eyeR: eyeR, mouth: mouth };
    });
    function drawFace(f, level) {
      var e = clamp((level - f.lag) / (1 - f.lag), 0, 1);
      var ew = e < 0.62 ? 0 : (e - 0.62) / 0.38 * 2.8, ek = e < 0.62 ? 0 : (e - 0.62) / 0.38 * 3;
      [[f.eyeL, f.x - 5.5], [f.eyeR, f.x + 5.5]].forEach(function (pair) {
        var ex = pair[1], ey = f.y - 4;
        pair[0].setAttribute('d', 'M' + (ex - ew).toFixed(2) + ',' + ey + ' Q' + ex + ',' + (ey - ek).toFixed(2) + ' ' + (ex + ew + 0.01).toFixed(2) + ',' + ey);
      });
      var mw = 6 + 2.2 * e, my = f.y + 5, c1, c2;
      if (e < 0.5) { c1 = c2 = 12 * e; } else { c1 = 6 + 15 * (e - 0.5); c2 = 6 - 11 * (e - 0.5); }
      f.mouth.setAttribute('d', 'M' + (f.x - mw).toFixed(2) + ',' + my + ' Q' + f.x + ',' + (my + c1).toFixed(2) + ' ' + (f.x + mw).toFixed(2) + ',' + my + ' Q' + f.x + ',' + (my + c2).toFixed(2) + ' ' + (f.x - mw).toFixed(2) + ',' + my + ' Z');
      f.mouth.classList.toggle('is-open', e > 0.55);
    }
    var bubble = h('div', { 'class': 'lm__bubble' }, h('p', null, Lm.joke));
    var meterFill = h('span', { 'class': 'lm__fill' });
    var meter = h('div', { 'class': 'lm__meter' }, h('span', { 'class': 'lm__meter-label' }, U.meter), h('span', { 'class': 'lm__track' }, meterFill));
    var input = h('input', { type: 'range', 'class': 'lm__range', min: '0', max: String(T.length - 1), step: '1', value: '0', 'aria-label': T[0] + ' – ' + T[T.length - 1] });
    var ticks = h('div', { 'class': 'lm__ticks', 'aria-hidden': 'true' }, T.map(function (t) { return h('span', null, t); }));
    var srTitle = h('span', { 'class': 'sr-only' });
    var reaction = h('span');
    var readout = h('p', { 'class': 'lm__reaction', 'aria-live': 'polite' }, srTitle, reaction);
    var fixed = h('p', { 'class': 'lm__fixed' }, Lm.fixedLine);

    var level = 0, stop = null;
    function render(lv) { level = lv; faces.forEach(function (f) { drawFace(f, lv); }); meterFill.style.transform = 'scaleX(' + Math.max(0.02, lv) + ')'; }
    function set(i, animate) {
      i = clamp(i, 0, T.length - 1);
      input.setAttribute('aria-valuetext', T[i]);
      srTitle.textContent = T[i] + ': ';
      reaction.textContent = R[i] || '';
      Array.prototype.forEach.call(ticks.children, function (s, j) { s.classList.toggle('is-on', j === i); });
      var from = level, to = LEVELS[i] == null ? i / (T.length - 1) : LEVELS[i];
      if (stop) stop();
      if (!animate) render(to);
      else stop = tween(420, function (k) { render(lerp(from, to, k)); });
      svg.classList.remove('is-bounce');
      if (animate && i >= 4 && !reduced()) { void svg.getBoundingClientRect(); svg.classList.add('is-bounce'); }
    }
    input.addEventListener('input', function () { set(Number(input.value), true); });
    set(0, false);

    mount.appendChild(bubble);
    mount.appendChild(svg);
    mount.appendChild(meter);
    mount.appendChild(h('div', { 'class': 'lm__control' }, input, ticks));
    mount.appendChild(readout);
    mount.appendChild(fixed);
  };

  /* ---------------------------------------------------------------------
     7.10 Relationship decay: weeks run while the chart is in view.
     --------------------------------------------------------------------- */
  D['decay-curve'] = function (mount) {
    var Dc = C.demos.decay, U = UI.decay || {};
    var W = 560, H = 300, x0 = 58, x1 = 540, y0 = 252, y1 = 20, MAXW = 52, FLOOR = 0.15, K = 0.08, SEC = 0.6;
    function X(w) { return x0 + (x1 - x0) * w / MAXW; }
    function Y(s) { return y0 - (y0 - y1) * s; }
    function base(w) { return FLOOR + (1 - FLOOR) * Math.exp(-K * w); }

    var svg = h('svg:svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'dc__svg', role: 'img', 'aria-label': Dc.yLabel + ' / ' + Dc.xLabel, focusable: 'false' });
    [0, 0.25, 0.5, 0.75, 1].forEach(function (s) {
      svg.appendChild(h('svg:line', { 'class': 'dc__grid', x1: x0, x2: x1, y1: Y(s), y2: Y(s) }));
      if (s === 0 || s === 0.5 || s === 1) svg.appendChild(h('svg:text', { 'class': 'dc__tick', x: x0 - 10, y: Y(s) + 4, 'text-anchor': 'end' }, s.toFixed(1)));
    });
    [0, 13, 26, 39, 52].forEach(function (w) {
      svg.appendChild(h('svg:text', { 'class': 'dc__tick', x: X(w), y: y0 + 20, 'text-anchor': 'middle' }, String(w)));
    });
    svg.appendChild(h('svg:line', { 'class': 'dc__axis', x1: x0, x2: x1, y1: y0, y2: y0 }));
    svg.appendChild(h('svg:line', { 'class': 'dc__axis', x1: x0, x2: x0, y1: y1, y2: y0 }));
    svg.appendChild(h('svg:text', { 'class': 'dc__axis-label', x: (x0 + x1) / 2, y: H - 4, 'text-anchor': 'middle' }, Dc.xLabel.toUpperCase()));
    svg.appendChild(h('svg:text', { 'class': 'dc__axis-label', x: 14, y: (y0 + y1) / 2, 'text-anchor': 'middle', transform: 'rotate(-90 14 ' + ((y0 + y1) / 2) + ')' }, Dc.yLabel.toUpperCase()));
    var bd = [];
    for (var w = 0; w <= MAXW; w += 0.5) bd.push((w === 0 ? 'M' : 'L') + X(w).toFixed(1) + ',' + Y(base(w)).toFixed(1));
    svg.appendChild(h('svg:path', { 'class': 'dc__baseline', d: bd.join(' ') }));
    svg.appendChild(h('svg:text', { 'class': 'dc__baseline-label', x: X(40), y: Y(base(40)) - 10, 'text-anchor': 'middle' }, Dc.baseline.toUpperCase()));
    var line = h('svg:path', { 'class': 'dc__line' });
    var markers = h('svg:g', { 'class': 'dc__markers' });
    var head = h('svg:circle', { 'class': 'dc__head', r: 4.5 });
    svg.appendChild(line); svg.appendChild(markers); svg.appendChild(head);

    var readout = h('p', { 'class': 'dc__readout' });
    var announce = live();
    var noteBtn = h('button', { 'class': 'woven woven--thread', type: 'button' }, Dc.note);
    var resetBtn = h('button', { 'class': 'textbtn', type: 'button' }, Dc.reset);

    var week, s, notes, pts, lastPt, visible = false, running = !reduced(), lastT = null, shown = '';
    function text() { return U.week + ' ' + Math.floor(week) + ' · ' + notes + ' ' + (notes === 1 ? U.noteSent : U.notesSent) + ' · ' + U.strength + ' ' + s.toFixed(2); }
    function draw() {
      line.setAttribute('d', pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + ' L' + X(week).toFixed(1) + ',' + Y(s).toFixed(1));
      head.setAttribute('cx', X(week).toFixed(1)); head.setAttribute('cy', Y(s).toFixed(1));
      var t = text();
      if (t !== shown) { shown = t; readout.textContent = t; }
    }
    function reset() {
      week = 0; s = 1; notes = 0; pts = [[0, 1]]; lastPt = 0;
      while (markers.firstChild) markers.removeChild(markers.firstChild);
      draw();
    }
    function advance(dw) {
      dw = Math.min(dw, MAXW - week);
      if (dw <= 0) return;
      week += dw;
      s = FLOOR + (s - FLOOR) * Math.exp(-K * dw);
      if (week - lastPt >= 0.25 || week >= MAXW) { pts.push([week, s]); lastPt = week; }
      draw();
    }
    function loop(now) {
      if (lastT !== null && running && visible && !document.hidden) advance((now - lastT) / 1000 / SEC);
      lastT = now;
      requestAnimationFrame(loop);
    }
    noteBtn.addEventListener('click', function () {
      running = true;
      pts.push([week, s]);
      s = s + (0.95 - s) * 0.9;
      pts.push([week, s]); lastPt = week;
      notes += 1;
      var g = h('svg:g', { 'class': 'dc__btn', transform: 'translate(' + X(week).toFixed(1) + ' ' + Y(s).toFixed(1) + ')' });
      var inner = h('svg:g', { 'class': 'dc__btn-drop' });
      inner.appendChild(h('svg:circle', { r: 6.5, 'class': 'dc__btn-face' }));
      [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]].forEach(function (o) { inner.appendChild(h('svg:circle', { cx: o[0], cy: o[1], r: 1, 'class': 'dc__btn-hole' })); });
      g.appendChild(inner);
      markers.appendChild(g);
      draw();
      announce.textContent = text();
    });
    resetBtn.addEventListener('click', function () { reset(); announce.textContent = text(); });
    reset();
    onVisible(mount, function (vis) { visible = vis; }, { threshold: 0.3 });
    requestAnimationFrame(loop);

    mount.appendChild(svg);
    mount.appendChild(h('div', { 'class': 'dc__bar' }, readout, h('div', { 'class': 'dc__actions' }, noteBtn, resetBtn)));
    mount.appendChild(announce);
  };
})();
