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
    var rafId = 0;
    function loop(now) {
      if (lastT !== null && running && !document.hidden) advance((now - lastT) / 1000 / SEC);
      lastT = now;
      rafId = visible ? requestAnimationFrame(loop) : 0;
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
    onVisible(mount, function (vis) {
      visible = vis;
      if (vis && !rafId) { lastT = null; rafId = requestAnimationFrame(loop); }
    }, { threshold: 0.3 });

    mount.appendChild(svg);
    mount.appendChild(h('div', { 'class': 'dc__bar' }, readout, h('div', { 'class': 'dc__actions' }, noteBtn, resetBtn)));
    mount.appendChild(source(Dc.caption));
    mount.appendChild(announce);
  };

  /* A figure's own source line, under the interactive part. */
  function source(text) { return text ? h('p', { 'class': 'fig-source' }, text) : null; }

  /* A thread that sews itself along a path: the visible (dashed) path is
     revealed by a solid copy inside a mask. Returns draw(onDone). */
  function sewn(svg, d, cls, box) {
    var id = uid('sew');
    var defs = svg.querySelector('defs') || svg.insertBefore(h('svg:defs'), svg.firstChild);
    var mp = h('svg:path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-dasharray': '0 100000' });
    defs.appendChild(h('svg:mask', { id: id, maskUnits: 'userSpaceOnUse', x: box[0], y: box[1], width: box[2], height: box[3] }, mp));
    var path = h('svg:path', { d: d, 'class': cls, mask: 'url(#' + id + ')' });
    var stop = null;
    return {
      el: path,
      draw: function (ms, done) {
        if (stop) stop();
        var L = 0;
        try { L = mp.getTotalLength(); } catch (e) { L = 0; }
        if (!L) { mp.removeAttribute('stroke-dasharray'); if (done) done(); return; }
        stop = tween(ms, function (k) { mp.setAttribute('stroke-dasharray', (L * k).toFixed(1) + ' ' + (L + 10).toFixed(1)); }, done);
      },
      hide: function () { if (stop) stop(); mp.setAttribute('stroke-dasharray', '0 100000'); }
    };
  }

  /* Smooth closed or open curve through points (Catmull-Rom as cubic Béziers). */
  function smooth(points, closed) {
    var p = points, n = p.length, d = 'M' + p[0][0] + ',' + p[0][1];
    var last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ' C' + c1[0].toFixed(1) + ',' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ',' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d + (closed ? ' Z' : '');
  }

  /* Two-line SVG label: splits at the first comma, or at the last space when asked. */
  function svgLabel(attrs, text, splitSpace) {
    var t = h('svg:text', attrs);
    var parts = String(text).split(/,\s+/);
    if (parts.length > 1) parts[0] += ',';
    else if (splitSpace && text.indexOf(' ') > 0) { var k = text.lastIndexOf(' '); parts = [text.slice(0, k), text.slice(k + 1)]; }
    var lh = 1.2, first = attrs['data-valign'] === 'bottom' ? -(parts.length - 1) * lh : attrs['data-valign'] === 'middle' ? -(parts.length - 1) * lh / 2 : 0;
    parts.forEach(function (line, j) { t.appendChild(h('svg:tspan', { x: attrs.x, dy: (j === 0 ? first + 0.35 : lh) + 'em' }, line)); });
    return t;
  }

  /* ---------------------------------------------------------------------
     7.7 Warmth / competence: where I read now, and where I'm tailoring toward.
     --------------------------------------------------------------------- */
  D['warmth-quadrant'] = function (mount) {
    var Wd = C.demos.warmth, Q = Wd.quadrants, U = UI.warmth || {};
    var L = 50, R = 368, T = 12, B = 330;
    function X(p) { return L + (R - L) * p; }
    function Y(p) { return B - (B - T) * p; }
    var svg = h('svg:svg', { viewBox: '0 0 380 372', 'class': 'wq__svg', role: 'img', focusable: 'false' });
    var mx = X(0.5), my = Y(0.5);
    [[L, T, 'tl'], [mx, T, 'tr'], [L, my, 'bl'], [mx, my, 'br']].forEach(function (q) {
      svg.appendChild(h('svg:rect', { 'class': 'wq__cell wq__cell--' + q[2], x: q[0], y: q[1], width: (R - L) / 2, height: (B - T) / 2 }));
    });
    svg.appendChild(h('svg:line', { 'class': 'wq__mid', x1: mx, x2: mx, y1: T, y2: B }));
    svg.appendChild(h('svg:line', { 'class': 'wq__mid', x1: L, x2: R, y1: my, y2: my }));
    svg.appendChild(h('svg:line', { 'class': 'wq__axis', x1: L, x2: R, y1: B, y2: B }));
    svg.appendChild(h('svg:line', { 'class': 'wq__axis', x1: L, x2: L, y1: T, y2: B }));
    var pad = 12;
    svg.appendChild(svgLabel({ 'class': 'wq__q', x: L + pad, y: T + 18 }, Q.topLeft.toUpperCase()));
    svg.appendChild(svgLabel({ 'class': 'wq__q wq__q--hi', x: R - pad, y: T + 18, 'text-anchor': 'end' }, Q.topRight.toUpperCase()));
    svg.appendChild(svgLabel({ 'class': 'wq__q', x: L + pad, y: B - 14, 'data-valign': 'bottom' }, Q.bottomLeft.toUpperCase()));
    svg.appendChild(svgLabel({ 'class': 'wq__q', x: R - pad, y: B - 14, 'text-anchor': 'end', 'data-valign': 'bottom' }, Q.bottomRight.toUpperCase()));
    // axes
    svg.appendChild(h('svg:text', { 'class': 'wq__ax', x: (L + R) / 2, y: B + 26, 'text-anchor': 'middle' }, String(U.x || '').toUpperCase() + ' →'));
    svg.appendChild(h('svg:text', { 'class': 'wq__ax-end', x: L, y: B + 26 }, U.low));
    svg.appendChild(h('svg:text', { 'class': 'wq__ax-end', x: R, y: B + 26, 'text-anchor': 'end' }, U.high));
    var yMid = (T + B) / 2;
    svg.appendChild(h('svg:text', { 'class': 'wq__ax', x: 20, y: yMid, 'text-anchor': 'middle', transform: 'rotate(-90 20 ' + yMid + ')' }, String(U.y || '').toUpperCase() + ' →'));
    svg.appendChild(h('svg:text', { 'class': 'wq__ax-end', x: 20, y: B, transform: 'rotate(-90 20 ' + B + ')' }, U.low));
    svg.appendChild(h('svg:text', { 'class': 'wq__ax-end', x: 20, y: T, 'text-anchor': 'end', transform: 'rotate(-90 20 ' + T + ')' }, U.high));

    var a = [X(0.32), Y(0.78)], b = [X(0.78), Y(0.82)];
    var cx = (a[0] + b[0]) / 2, cy = Math.min(a[1], b[1]) - 46;
    var thread = sewn(svg, 'M' + a[0] + ',' + a[1] + ' Q' + cx + ',' + cy + ' ' + (b[0] - 9) + ',' + (b[1] - 2), 'wq__thread', [0, 0, 380, 372]);
    svg.appendChild(thread.el);
    var target = h('svg:g', { 'class': 'wq__target' },
      h('svg:circle', { 'class': 'wq__hollow', cx: b[0], cy: b[1], r: 7.5 }),
      h('svg:text', { 'class': 'wq__name', x: b[0], y: b[1] + 26, 'text-anchor': 'middle' }, Wd.target));
    svg.appendChild(target);
    svg.appendChild(h('svg:circle', { 'class': 'wq__dot', cx: a[0], cy: a[1], r: 7.5 }));
    svg.appendChild(h('svg:text', { 'class': 'wq__name', x: a[0], y: a[1] + 26, 'text-anchor': 'middle' }, Wd.now));
    var summary = Wd.now + ': ' + Q.topLeft + ' → ' + Wd.target + ': ' + Q.topRight;
    svg.setAttribute('aria-label', summary);
    var announce = live();

    // paired bars
    var key = h('div', { 'class': 'wq__key', 'aria-hidden': 'true' },
      h('span', { 'class': 'wq__key-w' }, U.x), h('span', { 'class': 'wq__key-c' }, U.y));
    function fmt(v) { return v.toFixed(2).replace(/^0/, ''); }
    var rows = h('ul', { 'class': 'wq__rows' }, Wd.bars.map(function (r, i) {
      return h('li', { 'class': 'wq__row', style: '--i:' + i },
        h('span', { 'class': 'wq__row-label' }, r.label),
        h('span', { 'class': 'wq__pair' },
          h('span', { 'class': 'wq__bar wq__bar--w', style: '--v:' + r.warmth }, h('span', { 'class': 'sr-only' }, U.x + ' '), h('b', null, fmt(r.warmth))),
          h('span', { 'class': 'wq__bar wq__bar--c', style: '--v:' + r.competence }, h('span', { 'class': 'sr-only' }, U.y + ' '), h('b', null, fmt(r.competence)))));
    }));
    var bars = h('div', { 'class': 'wq__bars' }, h('h4', { 'class': 'wq__bars-title' }, Wd.barsTitle), key, rows);
    var wrap = h('div', { 'class': 'wq' }, h('div', { 'class': 'wq__plot' }, svg), bars);
    mount.appendChild(wrap);
    mount.appendChild(source(Wd.caption));
    mount.appendChild(announce);

    onVisible(wrap, function (vis) {
      if (!vis) return;
      wrap.classList.add('is-in');
      setTimeout(function () {
        thread.draw(1100, function () { target.classList.add('is-on'); announce.textContent = summary; });
      }, reduced() ? 0 : 300);
    }, { once: true, threshold: 0.4 });
  };

  /* ---------------------------------------------------------------------
     7.8 Closer: the floor comes into focus as you get closer.
     --------------------------------------------------------------------- */
  D['closer'] = function (mount, piece) {
    var Cl = C.demos.closer, A = Cl.annotations || [];
    function person(x, headY, color, standing) {
      var g = h('svg:g', { 'class': 'cl__person' });
      var bodyTop = headY + 13, bodyH = standing ? 62 : 36;
      g.appendChild(h('svg:path', { d: 'M' + (x - 17) + ',' + (bodyTop + bodyH) + ' V' + (bodyTop + 12) + ' Q' + (x - 17) + ',' + bodyTop + ' ' + (x - 5) + ',' + bodyTop + ' H' + (x + 5) + ' Q' + (x + 17) + ',' + bodyTop + ' ' + (x + 17) + ',' + (bodyTop + 12) + ' V' + (bodyTop + bodyH) + ' Z', fill: color }));
      g.appendChild(h('svg:circle', { cx: x, cy: headY, r: 11, fill: '#D9C9B0' }));
      return g;
    }
    function desk(x, y, w) {
      return h('svg:g', { 'class': 'cl__desk' },
        h('svg:rect', { x: x, y: y, width: w, height: 40, rx: 7, fill: '#6B5A45' }),
        h('svg:rect', { x: x + 6, y: y + 40, width: 5, height: 18, fill: '#4E4234' }),
        h('svg:rect', { x: x + w - 11, y: y + 40, width: 5, height: 18, fill: '#4E4234' }));
    }
    function laptop(x, y) { return h('svg:path', { d: 'M' + x + ',' + y + ' l6,-20 h30 l6,20 Z', fill: '#2A2C30', stroke: '#8E9298', 'stroke-width': 1 }); }
    var sc = h('svg:svg', { viewBox: '0 0 560 320', 'class': 'cl__svg', 'aria-hidden': 'true', focusable: 'false' });
    sc.appendChild(h('svg:rect', { x: 0, y: 0, width: 560, height: 320, fill: '#3A3D43' }));
    sc.appendChild(h('svg:rect', { x: 0, y: 0, width: 560, height: 128, fill: '#45484F' }));
    sc.appendChild(h('svg:rect', { x: 0, y: 126, width: 560, height: 3, fill: '#2B2D31' }));
    // whiteboard with an argument on it
    sc.appendChild(h('svg:rect', { x: 34, y: 20, width: 180, height: 92, rx: 3, fill: '#EDE8DA', stroke: '#9A958A', 'stroke-width': 2 }));
    sc.appendChild(h('svg:path', { d: 'M52,44 h46 M52,58 h30 M52,72 h40', stroke: '#3A6790', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }));
    sc.appendChild(h('svg:path', { d: 'M130,40 l40,40 M170,40 l-40,40', stroke: '#B3362C', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }));
    sc.appendChild(h('svg:path', { d: 'M112,92 q20,-16 44,0 t44,0', stroke: '#2C7A71', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }));
    // window
    sc.appendChild(h('svg:rect', { x: 300, y: 22, width: 92, height: 70, rx: 2, fill: '#5E7489' }));
    sc.appendChild(h('svg:path', { d: 'M346,22 V92 M300,57 H392', stroke: '#45484F', 'stroke-width': 4 }));
    // plant
    sc.appendChild(h('svg:g', null,
      h('svg:circle', { cx: 252, cy: 168, r: 16, fill: '#3F6B4E' }), h('svg:circle', { cx: 238, cy: 182, r: 13, fill: '#4C7D5B' }), h('svg:circle', { cx: 266, cy: 184, r: 13, fill: '#3A6147' }),
      h('svg:path', { d: 'M236,196 h32 l-5,28 h-22 Z', fill: '#A8643F' })));
    // back row: two at one desk, a crowd at the other
    sc.appendChild(person(330, 146, '#2C7A71'));
    sc.appendChild(person(392, 146, '#A07E4E'));
    sc.appendChild(desk(300, 182, 122));
    sc.appendChild(laptop(316, 186)); sc.appendChild(laptop(378, 186));
    sc.appendChild(person(462, 122, '#7D8187', true));
    sc.appendChild(person(526, 124, '#3A6790', true));
    sc.appendChild(person(494, 146, '#B3362C'));
    sc.appendChild(desk(446, 182, 100));
    sc.appendChild(laptop(472, 186));
    // front row
    sc.appendChild(person(96, 232, '#5E6E8A'));
    sc.appendChild(person(166, 232, '#8A5A44'));
    sc.appendChild(desk(62, 266, 142));
    sc.appendChild(laptop(76, 270)); sc.appendChild(laptop(140, 270));
    sc.appendChild(person(290, 232, '#4C5A3E'));
    sc.appendChild(person(356, 232, '#9A8C78'));
    sc.appendChild(desk(256, 266, 140));
    sc.appendChild(laptop(268, 270)); sc.appendChild(laptop(334, 270));
    sc.appendChild(h('svg:rect', { x: 340, y: 254, width: 12, height: 12, fill: '#E8D27A', transform: 'rotate(-8 346 260)' }));
    sc.appendChild(h('svg:path', { d: 'M372,266 q-10,-14 6,-22', stroke: '#E8D27A', 'stroke-width': 2, fill: 'none' }));

    // chalk annotations, kept sharp on a layer above the blur
    var notes = [
      { x: 36, y: 152, anchor: 'start', arrow: 'M70,140 C 76,128 84,122 96,116' },
      { x: 380, y: 312, anchor: 'middle', arrow: 'M372,296 C 366,286 358,276 350,268' },
      { x: 548, y: 84, anchor: 'end', arrow: 'M500,92 C 502,104 498,116 494,126' }
    ];
    var ov = h('svg:svg', { viewBox: '0 0 560 320', 'class': 'cl__notes', 'aria-hidden': 'true', focusable: 'false' });
    var noteEls = A.map(function (txt, i) {
      var n = notes[i] || notes[0];
      var g = h('svg:g', { 'class': 'cl__note' },
        h('svg:path', { 'class': 'cl__arrow', d: n.arrow }),
        h('svg:text', { 'class': 'cl__hand', x: n.x, y: n.y, 'text-anchor': n.anchor }, txt));
      ov.appendChild(g);
      return g;
    });
    var blur = h('div', { 'class': 'cl__blur' }, sc);
    var scene = h('div', { 'class': 'cl__scene' }, blur, ov);
    var input = h('input', { type: 'range', 'class': 'cl__range', min: '0', max: '100', step: '1', value: '0', 'aria-label': Cl.far + ' – ' + Cl.near });
    var ends = h('div', { 'class': 'cl__ends', 'aria-hidden': 'true' }, h('span', null, Cl.far), h('span', null, Cl.near));
    var announce = live();
    var TH = [0.55, 0.72, 0.88], shown = -1;
    function set(v) {
      var k = v / 100;
      blur.style.filter = 'blur(' + (14 * (1 - k)).toFixed(2) + 'px) grayscale(' + (1 - k).toFixed(2) + ')';
      input.setAttribute('aria-valuetext', v <= 5 ? Cl.far : v >= 95 ? Cl.near : v + '%');
      var n = 0;
      noteEls.forEach(function (g, i) { var on = k >= TH[i]; g.classList.toggle('is-on', on); if (on) n++; });
      if (n !== shown) { shown = n; announce.textContent = A.slice(0, n).join(' · '); }
    }
    input.addEventListener('input', function () { set(Number(input.value)); });
    set(0);
    mount.appendChild(scene);
    mount.appendChild(h('div', { 'class': 'cl__control' }, input, ends));
    if (piece && piece.quote) mount.appendChild(source('“' + piece.quote.text + '” ' + piece.quote.by));
    mount.appendChild(announce);
  };

  /* ---------------------------------------------------------------------
     7.9 Half as long: a word-level diff collapses the email, twice.
     Then the pathos portfolio swatches.
     --------------------------------------------------------------------- */
  function words(t) { return String(t).trim().split(/\s+/); }
  function norm(w) { return w.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9']/g, ''); }
  function wordDiff(a, b) {
    var n = a.length, m = b.length, i, j, dp = [];
    for (i = 0; i <= n; i++) { dp.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) {
      dp[i][j] = norm(a[i]) === norm(b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
    var ops = []; i = 0; j = 0;
    while (i < n && j < m) {
      if (norm(a[i]) === norm(b[j])) { ops.push({ op: 'keep', text: b[j] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ op: 'del', text: a[i] }); i++; }
      else { ops.push({ op: 'add', text: b[j] }); j++; }
    }
    for (; i < n; i++) ops.push({ op: 'del', text: a[i] });
    for (; j < m; j++) ops.push({ op: 'add', text: b[j] });
    return ops;
  }

  var PATHOS_ICONS = {
    image: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="9" r="1.6"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    example: '<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    demonstration: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M10 8l5 2.5-5 2.5z"/><path d="M8 21h8M12 17v4"/>',
    puzzle: '<path d="M5 8h3a2 2 0 1 1 4 0h3v3a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H5v-4a2 2 0 1 0 0-4z"/>',
    analogy: '<circle cx="8.5" cy="12" r="5"/><circle cx="15.5" cy="12" r="5"/>',
    eyewitness: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    surprise: '<path d="M12 4v10"/><circle cx="12" cy="19" r="1.3"/><path d="M5 6l2 2M19 6l-2 2M4 13h2M18 13h2"/>',
    emotion: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    story: '<path d="M3 6c3-1.5 6-1.5 9 0v13c-3-1.5-6-1.5-9 0zM21 6c-3-1.5-6-1.5-9 0v13c3-1.5 6-1.5 9 0z"/>'
  };

  D['half-as-long'] = function (mount) {
    var Hl = C.demos.halfAsLong, V = Hl.versions, BT = Hl.buttons, U = UI.email || {};
    var step = 0, busy = false;
    var body = h('p', { 'class': 'ha__body' });
    var countN = h('b');
    var count = h('span', { 'class': 'ha__count', 'aria-hidden': 'true' }, countN, ' ' + U.words);
    var btn = h('button', { 'class': 'woven woven--thread ha__btn', type: 'button' }, BT[0]);
    var announce = live();
    var card = h('div', { 'class': 'ha__card' }, count, body);
    function setText(i) { body.textContent = V[i]; countN.textContent = String(words(V[i]).length); }
    function after(i) { step = i; btn.textContent = BT[i] || BT[0]; busy = false; body.removeAttribute('aria-busy'); announce.textContent = words(V[i]).length + ' ' + U.words; }
    function tickCount(from, to, ms) { tween(ms, function (k) { countN.textContent = String(Math.round(lerp(from, to, k))); }); }

    btn.addEventListener('click', function () {
      if (busy) return;
      var next = (step + 1) % V.length;
      if (next === 0 || reduced()) {
        if (reduced()) { setText(next); after(next); return; }
        busy = true;
        card.classList.add('is-fade');
        setTimeout(function () { setText(0); card.classList.remove('is-fade'); after(0); }, 220);
        return;
      }
      busy = true;
      body.setAttribute('aria-busy', 'true');
      var ops = wordDiff(words(V[step]), words(V[next]));
      while (body.firstChild) body.removeChild(body.firstChild);
      var dels = [], adds = [];
      ops.forEach(function (o) {
        var s = h('span', { 'class': 'w' + (o.op === 'del' ? ' is-del' : o.op === 'add' ? ' is-add' : '') }, o.text);
        body.appendChild(s);
        body.appendChild(doc.createTextNode(' '));
        if (o.op === 'del') dels.push(s); else if (o.op === 'add') adds.push(s);
      });
      dels.forEach(function (s) { s.style.maxWidth = s.offsetWidth + 'px'; });
      requestAnimationFrame(function () { dels.forEach(function (s) { s.classList.add('is-strike'); }); });
      setTimeout(function () {
        dels.forEach(function (s) { s.classList.add('is-gone'); });
        tickCount(words(V[step]).length, words(V[next]).length, 560);
      }, 330);
      setTimeout(function () { adds.forEach(function (s) { s.style.maxWidth = (s.scrollWidth + 2) + 'px'; s.classList.add('is-in'); }); }, 560);
      setTimeout(function () { setText(next); after(next); }, 1150);
    });
    setText(0);

    // pathos portfolio
    var sw = h('ul', { 'class': 'sw' }, (C.demos.pathos || []).map(function (p, i) {
      var icon = PATHOS_ICONS[p.name.toLowerCase()] || '';
      var b = h('button', { 'class': 'sw__item sw__item--' + (i % 5), type: 'button', 'aria-pressed': 'false' });
      var inner = h('span', { 'class': 'sw__inner' });
      var front = h('span', { 'class': 'sw__face sw__front' });
      front.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icon + '</svg>';
      front.appendChild(h('span', { 'class': 'sw__name' }, p.name));
      inner.appendChild(front);
      inner.appendChild(h('span', { 'class': 'sw__face sw__back' }, h('span', { 'class': 'sr-only' }, ': '), p.use));
      b.appendChild(inner);
      b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); });
      b.addEventListener('mouseleave', function () { b.setAttribute('aria-pressed', 'false'); });
      b.addEventListener('blur', function () { b.setAttribute('aria-pressed', 'false'); });
      return h('li', null, b);
    }));

    mount.appendChild(card);
    mount.appendChild(h('div', { 'class': 'ha__bar' }, btn));
    mount.appendChild(announce);
    mount.appendChild(h('div', { 'class': 'ha__pathos' }, sw, source(UI.pathos && UI.pathos.caption)));
  };

  /* ---------------------------------------------------------------------
     7.11 Coalition stitch: eight islands, three fleets.
     --------------------------------------------------------------------- */
  D['coalition-stitch'] = function (mount) {
    var Co = C.demos.coalition, names = Co.islands;
    var W = 560, H = 380;
    var POS = [[262, 96, 't'], [408, 214, 'r'], [300, 186, 'r'], [374, 112, 'r'], [176, 132, 'l'], [276, 282, 'b'], [184, 246, 'b'], [380, 292, 'r']];
    var isl = names.map(function (n, i) { var p = POS[i] || [280, 190, 'r']; return { name: n, x: p[0], y: p[1], side: p[2], r: [11, 9, 7, 10, 9, 12, 14, 7][i] || 9 }; });
    var FLEETS = [[56, 184, 1], [500, 54, -1], [498, 336, -1]];
    var svg = h('svg:svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'cs__svg', role: 'img', focusable: 'false' });
    var id = uid('cs');
    svg.appendChild(h('svg:defs', null,
      h('svg:marker', { id: id + '-a', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
        h('svg:path', { d: 'M0,1 L9,5 L0,9 Z', 'class': 'cs__head' }))));
    for (var wy = 30; wy < H; wy += 38) {
      var off = (wy / 38) % 2 ? 0 : 24, d = 'M' + (-30 + off) + ',' + wy;
      for (var wx = -30 + off; wx < W + 40; wx += 48) d += ' q12,-6 24,0 t24,0';
      svg.appendChild(h('svg:path', { 'class': 'cs__wave', d: d }));
    }
    // hull around the coalition (soft teal)
    var cxm = 0, cym = 0; isl.forEach(function (p) { cxm += p.x; cym += p.y; }); cxm /= isl.length; cym /= isl.length;
    var ring = isl.filter(function (p) { return Math.sqrt(Math.pow(p.x - cxm, 2) + Math.pow(p.y - cym, 2)) > 48; }).sort(function (p, q) { return Math.atan2(p.y - cym, p.x - cxm) - Math.atan2(q.y - cym, q.x - cxm); })
      .map(function (p) { var dx = p.x - cxm, dy = p.y - cym, dl = Math.sqrt(dx * dx + dy * dy) || 1; return [p.x + dx / dl * 34, p.y + dy / dl * 34]; });
    var hull = h('svg:path', { 'class': 'cs__hull', d: smooth(ring, true) });
    svg.appendChild(hull);
    // before: each fleet aims at single islands
    function seg(x1, y1, x2, y2, r1, r2) {
      var dx = x2 - x1, dy = y2 - y1, dl = Math.sqrt(dx * dx + dy * dy) || 1;
      return 'M' + (x1 + dx / dl * r1).toFixed(1) + ',' + (y1 + dy / dl * r1).toFixed(1) + ' L' + (x2 - dx / dl * r2).toFixed(1) + ',' + (y2 - dy / dl * r2).toFixed(1);
    }
    var aims = [[0, 4], [0, 6], [0, 2], [1, 0], [1, 3], [2, 7], [2, 1], [2, 5]];
    var before = h('svg:g', { 'class': 'cs__before' });
    aims.forEach(function (a) { var f = FLEETS[a[0]], p = isl[a[1]]; if (!p) return; before.appendChild(h('svg:path', { 'class': 'cs__aim', d: seg(f[0], f[1], p.x, p.y, 40, p.r + 8), 'marker-end': 'url(#' + id + '-a)' })); });
    svg.appendChild(before);
    // after: fleets bid against each other, around the coalition
    var afterG = h('svg:g', { 'class': 'cs__after' });
    [['M96,160 Q250,-6 452,46'], ['M520,96 Q590,200 520,296'], ['M448,350 Q250,404 92,216']].forEach(function (d) {
      afterG.appendChild(h('svg:path', { 'class': 'cs__bid', d: d[0], 'marker-end': 'url(#' + id + '-a)' }));
    });
    svg.appendChild(afterG);
    // the stitch
    var order = [4, 0, 3, 2, 1, 7, 5, 6].filter(function (i) { return isl[i]; });
    var thread = sewn(svg, smooth(order.map(function (i) { return [isl[i].x, isl[i].y]; }), true), 'cs__thread', [0, 0, W, H]);
    svg.appendChild(thread.el);
    // fleets
    FLEETS.forEach(function (f) {
      var g = h('svg:g', { 'class': 'cs__fleet', transform: 'translate(' + f[0] + ' ' + f[1] + ') scale(' + f[2] + ' 1)' });
      g.appendChild(h('svg:path', { d: 'M-34,0 H26 L36,-10 H-30 Z' }));
      g.appendChild(h('svg:rect', { x: -18, y: -20, width: 22, height: 10, rx: 1 }));
      g.appendChild(h('svg:rect', { x: -8, y: -28, width: 6, height: 8 }));
      g.appendChild(h('svg:path', { d: 'M-48,12 H-22 M-44,18 H-30', 'class': 'cs__wake' }));
      svg.appendChild(g);
    });
    // islands
    isl.forEach(function (p) {
      svg.appendChild(h('svg:circle', { 'class': 'cs__island', cx: p.x, cy: p.y, r: p.r }));
      var gap = p.r + 7, attrs = { 'class': 'cs__name' };
      if (p.side === 'r') { attrs.x = p.x + gap; attrs.y = p.y; attrs['data-valign'] = 'middle'; }
      else if (p.side === 'l') { attrs.x = p.x - gap; attrs.y = p.y; attrs['text-anchor'] = 'end'; attrs['data-valign'] = 'middle'; }
      else if (p.side === 't') { attrs.x = p.x; attrs.y = p.y - gap - 4; attrs['text-anchor'] = 'middle'; attrs['data-valign'] = 'bottom'; }
      else { attrs.x = p.x; attrs.y = p.y + gap + 8; attrs['text-anchor'] = 'middle'; }
      svg.appendChild(svgLabel(attrs, p.name.toUpperCase(), true));
    });
    var chalk = h('svg:text', { 'class': 'cs__chalk', x: 24, y: 364 }, Co.chalk);
    svg.appendChild(chalk);

    var state = h('p', { 'class': 'cs__state', 'aria-live': 'polite' });
    var btn = h('button', { 'class': 'woven woven--thread cs__btn', type: 'button', 'aria-pressed': 'false' }, Co.toggleOn);
    var on = false, timers = [];
    function set(next, animate) {
      on = next;
      timers.forEach(clearTimeout); timers = [];
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? Co.toggleOff : Co.toggleOn;
      svg.setAttribute('aria-label', on ? Co.after + ' ' + Co.chalk : Co.before);
      if (!on) {
        thread.hide();
        svg.classList.remove('is-hull', 'is-after');
        state.textContent = Co.before;
        return;
      }
      svg.classList.add('is-stitching');
      thread.draw(animate ? 900 : 0, function () {
        svg.classList.add('is-hull');
        timers.push(setTimeout(function () {
          svg.classList.add('is-after');
          state.textContent = Co.after + ' ' + Co.chalk + '.';
        }, animate && !reduced() ? 350 : 0));
      });
    }
    btn.addEventListener('click', function () { set(!on, true); });
    set(false, false);
    mount.appendChild(svg);
    mount.appendChild(h('div', { 'class': 'cs__bar' }, state, btn));
  };

  /* ---------------------------------------------------------------------
     7.13 Pockets: twelve strategies, one overstuffed, one being sewn.
     --------------------------------------------------------------------- */
  var HAMMER = '<g class="pk__hammer"><rect x="-2.6" y="-2" width="5.2" height="32" rx="2" fill="#A07E52"/><rect x="-12" y="-12" width="24" height="11" rx="2" fill="#C3C8CD" stroke="#5E6266" stroke-width="1.2"/></g>';
  D['pockets'] = function (mount) {
    var Pk = C.demos.pockets, S = Pk.strategies;
    var next = String((C.owner && C.owner.nextPocket) || '').trim().toLowerCase();
    var scored = S.some(function (s) { return typeof s.score === 'number' && isFinite(s.score); });
    var readName = h('b'), readDef = h('span');
    var read = h('p', { 'class': 'pk__read', 'aria-live': 'polite' }, readName, readDef);
    var nextSew = null, heavyEls = [];
    function show(s) { readName.textContent = s.name; readDef.textContent = ' ' + s.def; }
    var cols = Pk.groups.map(function (g) {
      var list = S.filter(function (s) { return s.group === g; });
      return h('div', { 'class': 'pk__col', style: '--c:' + Math.max(1, Math.ceil(list.length / 2)) },
        h('h4', { 'class': 'pk__group' }, g),
        h('ul', { 'class': 'pk__list' }, list.map(function (s) {
          var isNext = next && (s.id === next || s.name.toLowerCase() === next);
          var heavy = s.emphasis === 'heavy';
          var defId = uid('pkd');
          var b = h('button', { 'class': 'pk' + (heavy ? ' is-heavy' : '') + (isNext ? ' is-next' : ''), type: 'button', 'aria-describedby': defId });
          var art = '<svg class="pk__art" viewBox="0 0 100 104" aria-hidden="true" focusable="false">' +
            (heavy ? '<g transform="translate(29 14) rotate(-24)">' + HAMMER + '</g><g transform="translate(71 13) rotate(20)">' + HAMMER + '</g><g transform="translate(50 9) rotate(-4)">' + HAMMER + '</g>' : '') +
            '<path class="pk__patch" d="M10,24 H90 V80 Q90,98 72,98 H28 Q10,98 10,80 Z"/>' +
            '<path class="pk__stitch" d="M17,30 H83 V79 Q83,91 71,91 H29 Q17,91 17,79 Z"/>' +
            (scored && typeof s.score === 'number' ? '<rect class="pk__fill" x="18" y="' + (91 - 60 * s.score / 4) + '" width="64" height="' + (60 * s.score / 4) + '"/>' : '') +
            '<path class="pk__flap" d="M6,14 H94 V32 Q50,50 6,32 Z"/>' +
            '<path class="pk__flap-stitch" d="M12,20 H88 V30 Q50,45 12,30 Z"/>' +
            '<circle class="pk__btn" cx="50" cy="36" r="4"/>' +
            '</svg>';
          b.innerHTML = art;
          if (isNext) { var sv = b.querySelector('svg'); nextSew = sewn(sv, 'M5,9 H95 V82 Q95,103 72,103 H28 Q5,103 5,82 Z', 'pk__sew', [-4, -4, 108, 112]); sv.appendChild(nextSew.el); }
          b.appendChild(h('span', { 'class': 'pk__name' }, s.name));
          if (scored && typeof s.score === 'number') b.appendChild(h('span', { 'class': 'pk__score' }, String(s.score)));
          if (isNext) b.appendChild(h('span', { 'class': 'pk__tag' }, Pk.sewingTag));
          b.appendChild(h('span', { 'class': 'sr-only', id: defId }, s.def));
          b.addEventListener('mouseenter', function () { show(s); });
          b.addEventListener('focus', function () { show(s); });
          b.addEventListener('click', function () { show(s); });
          if (heavy) heavyEls.push(b);
          return h('li', null, b);
        })));
    });
    var grid = h('div', { 'class': 'pk__grid' }, cols);
    var first = S.filter(function (s) { return next && (s.id === next || s.name.toLowerCase() === next); })[0] || S.filter(function (s) { return s.emphasis === 'heavy'; })[0] || S[0];
    if (first) show(first);
    mount.appendChild(grid);
    mount.appendChild(read);
    mount.appendChild(source(Pk.caption));
    onVisible(grid, function (vis) {
      if (!vis) return;
      grid.classList.add('is-in');
      if (!reduced()) heavyEls.forEach(function (b) { b.classList.add('is-jiggle'); });
      if (nextSew) setTimeout(function () { nextSew.draw(1400); }, reduced() ? 0 : 400);
    }, { once: true, threshold: 0.35 });
  };

  /* ---------------------------------------------------------------------
     7.15 Rack: hanger cards swing when touched and flip to show the reason.
     --------------------------------------------------------------------- */
  D.rack = function (rack) {
    rack.classList.add('is-live');
    Array.prototype.forEach.call(rack.querySelectorAll('.hanger'), function (li) {
      var card = li.querySelector('.hanger__card');
      var reason = card && card.querySelector('.hanger__reason');
      var name = card && card.querySelector('.hanger__name');
      if (!card || !reason || !name) return;
      var front = h('div', { 'class': 'hanger__front' });
      while (card.firstChild && card.firstChild !== reason) front.appendChild(card.firstChild);
      var backId = uid('rk'), nameId = name.id || uid('rkn');
      name.id = nameId;
      var back = h('div', { 'class': 'hanger__back', id: backId }, reason);
      while (card.firstChild) front.appendChild(card.firstChild);
      var btn = h('button', { 'class': 'hanger__flip', type: 'button', 'aria-expanded': 'false', 'aria-controls': backId, 'aria-labelledby': nameId });
      card.appendChild(front);
      card.appendChild(back);
      card.appendChild(btn);
      function swing() {
        if (reduced()) return;
        li.classList.remove('is-swing'); void li.offsetWidth; li.classList.add('is-swing');
      }
      li.addEventListener('mouseenter', swing);
      btn.addEventListener('focus', swing);
      li.addEventListener('animationend', function () { li.classList.remove('is-swing'); });
      var turnT = 0;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        clearTimeout(turnT);
        if (reduced()) { li.classList.toggle('is-flipped', open); return; }
        li.classList.add('is-turning');
        turnT = setTimeout(function () { li.classList.toggle('is-flipped', open); li.classList.remove('is-turning'); }, 190);
      });
    });
  };
})();
