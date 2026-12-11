/* The Coat · renders content.js into the page: sections, nav, scroll-spy, tape, today's thread, signature. */
(function () {
  'use strict';

  var C = window.COAT;
  var UI = window.COAT_UI || {};
  var K = window.CoatKit;
  var D = window.CoatDemos || {};
  if (!C || !K) return;

  var h = K.h, store = K.store, reduced = K.reduced, fill = K.fillTokens;
  var doc = document;
  var root = doc.documentElement;

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function slot(name) { return $('[data-slot="' + name + '"]'); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.error('[coat] ' + name, e); } }

  function paras(list, cls) {
    return (list || []).map(function (t) {
      var f = fill(t);
      return f ? h('p', cls ? { 'class': cls } : null, f) : null;
    });
  }
  function fmtDate(d) {
    try { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
    catch (e) { return d.toDateString(); }
  }
  function isoDate(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  function svgIcon(viewBox, inner, cls) {
    var span = h('span', { 'class': cls || 'icon', 'aria-hidden': 'true' });
    span.innerHTML = '<svg viewBox="' + viewBox + '" focusable="false">' + inner + '</svg>';
    return span;
  }

  /* ---------- navigation ---------- */
  function goTo(id, push) {
    var t = doc.getElementById(id);
    if (!t) return;
    var target = /^H[1-3]$/.test(t.tagName) ? t : (t.querySelector('h1, h2, h3') || t);
    t.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    try { target.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    if (push !== false) { try { history.pushState(null, '', '#' + id); } catch (e) { /* file:// etc. */ } }
  }
  K.goTo = goTo;

  function stitchEl(inline) {
    var d = h('div', { 'class': 'stitch' + (inline ? ' stitch--inline' : ''), 'aria-hidden': 'true' });
    d.innerHTML = '<svg focusable="false"><line x1="0" y1="5" x2="100%" y2="5"/></svg>';
    return d;
  }

  function sectionHead(id, title, intro) {
    return h('header', { 'class': 'section-head reveal' },
      h('h2', { 'class': 'section-title', id: id, tabindex: '-1' }, title),
      intro ? h('p', { 'class': 'intro' }, intro) : null);
  }

  function quote(q, cls) {
    if (!q || !q.text) return null;
    return h('figure', { 'class': 'quote ' + (cls || '') },
      h('blockquote', null, h('p', null, q.text)),
      q.by ? h('figcaption', null, q.by) : null);
  }

  /* ---------- nav + menu sheet ---------- */
  function renderNav() {
    var ul = slot('nav'), sheetUl = slot('sheet');
    $$('.nav__mark').forEach(function (m) { m.textContent = C.meta.title; });
    C.nav.forEach(function (n, i) {
      ul.appendChild(h('li', null, h('a', { href: n.href, 'data-nav': n.href.slice(1) }, n.label)));
      sheetUl.appendChild(h('li', null, h('a', { href: n.href }, h('span', null, pad2(i + 1)), n.label)));
    });

    var btn = $('.nav__menu'), sheet = $('#sheet'), closeBtn = $('.sheet__close');
    btn.textContent = UI.menu;
    btn.hidden = false;
    closeBtn.textContent = UI.closeMenu;
    sheet.setAttribute('aria-label', UI.menu);

    function focusables() { return $$('a, button', sheet); }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key === 'Tab') {
        var f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    function open() {
      sheet.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      doc.body.style.overflow = 'hidden';
      doc.addEventListener('keydown', onKey);
      var a = $('a', sheet); if (a) a.focus();
    }
    function close(returnFocus) {
      sheet.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      doc.body.style.overflow = '';
      doc.removeEventListener('keydown', onKey);
      if (returnFocus) btn.focus();
    }
    btn.addEventListener('click', open);
    closeBtn.addEventListener('click', function () { close(true); });
    sheet.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (a) close(false);
    });
  }

  /* Every in-page link scrolls (smoothly unless reduced motion) and moves focus. */
  function wireAnchors() {
    doc.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      if (!id || !doc.getElementById(id)) return;
      e.preventDefault();
      goTo(id);
    });
  }

  /* ---------- 1 · hero + today's thread ---------- */
  function renderHero() {
    var H = C.hero, s = slot('hero');
    s.appendChild(h('p', { 'class': 'eyebrow' }, H.eyebrow));
    s.appendChild(h('h1', { id: 'top-h', tabindex: '-1' }, H.title));
    if (H.lede) s.appendChild(h('p', { 'class': 'hero__lede' }, H.lede));
    s.appendChild(quote(H.quote, 'hero__quote'));
    s.appendChild(h('a', { 'class': 'woven woven--thread woven--lg hero__cta', href: '#fitting' },
      H.cta, h('span', { 'aria-hidden': 'true' }, UI.ctaArrow)));
  }

  function collectThreads() {
    var out = [];
    C.pieces.forEach(function (p) {
      (p.prescription.ifThen || []).forEach(function (t) {
        var f = fill(t); if (f) out.push({ text: f, id: p.id, name: p.name });
      });
    });
    (C.mirror.prescription.ifThen || []).forEach(function (t) {
      var f = fill(t); if (f) out.push({ text: f, id: 'mirror', name: C.mirror.heading });
    });
    return out;
  }

  function renderToday() {
    var s = slot('today'), T = C.today;
    var threads = collectThreads();
    if (!s || !threads.length) return;
    s.setAttribute('aria-label', T.kicker);

    var kicker = h('p', { 'class': 'today__kicker mono' });
    var text = h('span', { 'class': 'today__text' });
    var line = h('p', { 'class': 'today__line', 'aria-live': 'polite', 'aria-atomic': 'true' }, text);
    var btn = h('button', { 'class': 'textbtn today__btn', type: 'button' }, T.button);
    s.appendChild(h('div', { 'class': 'today' },
      kicker,
      T.intro ? h('p', { 'class': 'today__intro' }, T.intro) : null,
      line,
      btn));

    var KEY = 'coat:lastThread';
    var current = -1;
    function pick(exclude) {
      if (threads.length === 1) return 0;
      var i;
      do { i = Math.floor(Math.random() * threads.length); } while (i === exclude);
      return i;
    }
    function paint(i) {
      var t = threads[i];
      current = i;
      kicker.textContent = '';
      kicker.appendChild(doc.createTextNode(T.kicker + ' · ' + UI.todayFrom + ' '));
      kicker.appendChild(h('a', { href: '#' + t.id }, t.name));
      text.textContent = t.text;
      store.set(KEY, t.text);
    }
    var last = store.get(KEY);
    var lastIdx = -1;
    threads.forEach(function (t, i) { if (t.text === last) lastIdx = i; });
    paint(pick(lastIdx));

    var busy = false;
    btn.addEventListener('click', function () {
      if (busy) return;
      var next = pick(current);
      if (reduced()) { paint(next); return; }
      busy = true;
      line.classList.add('is-pulling');
      setTimeout(function () {
        paint(next);
        line.classList.remove('is-pulling');
        line.classList.add('is-arriving');
        setTimeout(function () { line.classList.remove('is-arriving'); busy = false; }, 340);
      }, 330);
    });
  }

  /* ---------- 2 · the fitting ---------- */
  function renderFitting() {
    var F = C.fitting, s = slot('fitting');
    s.appendChild(sectionHead('fitting-h', F.heading, F.intro));
    s.appendChild(h('div', { 'class': 'measures' }, F.measurements.map(function (m) {
      return h('article', { 'class': 'measure reveal' },
        h('h3', { 'class': 'measure__label mono' }, m.label),
        h('p', { 'class': 'measure__value' }, m.value),
        h('p', { 'class': 'measure__body' }, m.body));
    })));

    var diag = h('div', { 'class': 'diagnosis reveal' });
    var PHRASE = 'all shoulders';
    F.diagnosis.forEach(function (t, i) {
      var p = h('p');
      var at = t.indexOf(PHRASE);
      if (i === 0 && F.annotation && at > -1) {
        p.appendChild(doc.createTextNode(t.slice(0, at)));
        p.appendChild(h('span', { 'class': 'chalk-mark' }, PHRASE));
        p.appendChild(doc.createTextNode(t.slice(at + PHRASE.length)));
      } else p.textContent = t;
      diag.appendChild(p);
    });
    if (F.annotation && $('.chalk-mark', diag)) {
      var note = h('span', { 'class': 'chalk-note', 'aria-hidden': 'true' });
      note.innerHTML = '<svg viewBox="0 0 64 40" focusable="false"><path class="arr" d="M60 26 C 44 30, 26 28, 8 16"/><path class="arr" d="M8 16 L 17 15 M8 16 L 12 24"/></svg>';
      note.appendChild(h('span', { 'class': 'chalk-note__text' }, F.annotation));
      diag.appendChild(note);
    }
    s.appendChild(diag);
  }

  /* Position the chalk note next to “all shoulders”: in the right margin when there is room, else above the paragraph. */
  function placeChalk() {
    var diag = $('.diagnosis'), mark = diag && $('.chalk-mark', diag), note = diag && $('.chalk-note', diag);
    if (!mark || !note) return;
    var arrows = $$('.arr', note);
    var cont = diag.parentNode.getBoundingClientRect();
    diag.classList.remove('note-above');
    var dr = diag.getBoundingClientRect();
    var room = cont.right - dr.right - 40;
    note.className = 'chalk-note is-right';
    var nw = note.offsetWidth;
    if (room > nw + 12) {
      var rects = mark.getClientRects(), mr = rects[rects.length - 1];
      note.style.left = (dr.width + 16) + 'px';
      note.style.top = (mr.top - dr.top + mr.height / 2 - 30) + 'px';
      arrows[0].setAttribute('d', 'M62 26 C 46 30, 26 30, 6 22');
      arrows[1].setAttribute('d', 'M6 22 L 14 17 M6 22 L 14 28');
    } else {
      // Narrow: the note gets its own space above the paragraph and points down at the circled phrase.
      diag.classList.add('note-above');
      note.className = 'chalk-note is-above';
      dr = diag.getBoundingClientRect();
      var m0 = mark.getClientRects()[0];
      var firstP = $('p', diag);
      var cx = m0.left - dr.left + m0.width / 2;
      nw = note.offsetWidth;
      note.style.left = Math.min(Math.max(0, cx - 16), Math.max(0, dr.width - nw)) + 'px';
      note.style.top = (firstP.offsetTop - 2) + 'px';
      arrows[0].setAttribute('d', 'M26 2 C 10 10, 10 24, 16 36');
      arrows[1].setAttribute('d', 'M16 36 L 9 30 M16 36 L 19 28');
    }
  }

  /* ---------- 3 · the coat ---------- */
  function borrowed(list) {
    if (!list || !list.length) return null;
    return h('div', { 'class': 'borrowed' },
      h('span', { 'class': 'label-mono' }, UI.borrowedFrom),
      h('ul', null, list.map(function (n) { return h('li', { 'class': 'woven woven--dark woven--chip' }, n); })));
  }

  function figure(demo, caption, data) {
    var fn = D[demo];
    if (typeof fn !== 'function') return null;
    var fig = h('figure', { 'class': 'figure reveal', 'data-demo': demo });
    var body = h('div', { 'class': 'figure__body' });
    fig.appendChild(body);
    if (caption) fig.appendChild(h('figcaption', null, caption));
    try { fn(body, data, fig); } catch (e) { if (window.console) console.error('[coat] demo ' + demo, e); return null; }
    return fig;
  }

  function ifThenItem(text) {
    var li = h('li');
    var m = /^(If)(\b[\s\S]*?)(\bthen\b)([\s\S]*)$/.exec(text);
    if (m) li.appendChild(h('span', null, h('b', { 'class': 'ifw' }, m[1]), m[2], h('b', { 'class': 'ifw' }, m[3]), m[4]));
    else li.textContent = text;
    return li;
  }

  function ticket(pr, n) {
    if (!pr) return null;
    var t = h('div', { 'class': 'ticket' });
    if (n) t.appendChild(h('span', { 'class': 'ticket__no', 'aria-hidden': 'true' }, n));
    var lines = (pr.ifThen || []).map(fill).filter(Boolean);
    if (lines.length) {
      t.appendChild(h('h4', { 'class': 'label-mono' }, UI.ticket.ifThen));
      t.appendChild(h('ul', { 'class': 'ticket__ifthen' }, lines.map(ifThenItem)));
    }
    var commits = (pr.commitment || []).map(fill).filter(Boolean);
    if (commits.length) {
      t.appendChild(h('h4', { 'class': 'label-mono' }, UI.ticket.commitment));
      t.appendChild(h('ul', { 'class': 'ticket__commit' }, commits.map(function (c) { return h('li', null, c); })));
    }
    if (pr.fitSignal) {
      t.appendChild(h('h4', { 'class': 'label-mono' }, UI.ticket.fitSignal));
      t.appendChild(h('p', { 'class': 'ticket__fit' }, pr.fitSignal));
    }
    return h('div', { 'class': 'ticket-wrap reveal' }, t);
  }

  function renderCoat() {
    var I = C.coatIntro;
    slot('coat-intro').appendChild(sectionHead('coat-h', I.heading, I.intro));

    var wrap = slot('pieces'), total = C.pieces.length;
    C.pieces.forEach(function (p, i) {
      var n = pad2(i + 1);
      var art = h('article', { 'class': 'piece-sec', id: p.id, 'aria-labelledby': p.id + '-h' },
        h('p', { 'class': 'kicker' }, h('b', null, UI.piece + ' ' + n + ' / ' + pad2(total)), ' · ' + p.kicker),
        h('h3', { 'class': 'piece-sec__name', id: p.id + '-h', tabindex: '-1' }, p.name),
        h('p', { 'class': 'piece-sec__part' }, p.part),
        h('p', { 'class': 'rule piece-rule' }, p.rule),
        borrowed(p.borrowedFrom),
        h('div', { 'class': 'story' }, paras(p.story)),
        quote(p.quote, 'pull'),
        figure(p.demo, p.demoCaption, p),
        (p.whyMe && p.whyMe.length) ? h('div', { 'class': 'why' }, h('h4', { 'class': 'label-mono' }, UI.whyMe), paras(p.whyMe)) : null,
        p.myMoment ? h('aside', { 'class': 'moment' }, h('h4', { 'class': 'label-mono' }, UI.myMoment), h('p', null, p.myMoment)) : null,
        ticket(p.prescription, n + ' / ' + pad2(total)));
      if (i < total - 1) art.appendChild(stitchEl(true));
      wrap.appendChild(art);
    });

    var chips = slot('coat-chips');
    C.pieces.forEach(function (p) {
      chips.appendChild(h('button', { 'class': 'woven woven--dark woven--chip', type: 'button', 'data-chip': p.id, onclick: function () { goTo(p.id); } }, p.name));
    });
  }

  /* Pin labels, hover/focus highlight, click-to-scroll and scroll-spy for the interactive coat (§6). */
  function setupCoat() {
    var svg = $('#coat-svg');
    if (!svg) return;
    var byId = {};
    C.pieces.forEach(function (p, i) { byId[p.id] = { p: p, n: pad2(i + 1) }; });

    var anchors = { lining: [300, 150], shoulders: [205, 108], collar: [300, 50], sleeves: [112, 420], lapels: [252, 210], buttons: [300, 420], seams: [226, 610], pockets: [240, 482] };
    var left = { shoulders: 1, lapels: 1, sleeves: 1, seams: 1 };
    var pinsG = $('.pins', svg);
    Object.keys(anchors).forEach(function (id) {
      if (!byId[id]) return;
      var a = anchors[id], isL = !!left[id];
      var tx = isL ? 52 : 548;
      var g = h('svg:g', { 'class': 'pin', 'data-pin': id });
      g.appendChild(h('svg:line', { 'class': 'pin__leader', x1: isL ? tx + 8 : a[0], y1: a[1], x2: isL ? a[0] : tx - 8, y2: a[1] }));
      g.appendChild(h('svg:circle', { 'class': 'pin__head', cx: a[0], cy: a[1], r: 5 }));
      var name = byId[id].p.name.replace(/^The\s+/i, '').toUpperCase();
      var text = h('svg:text', { 'class': 'pin__text', x: tx, y: a[1] + 6, 'text-anchor': isL ? 'end' : 'start' });
      text.appendChild(h('svg:tspan', { 'class': 'pin__num' }, byId[id].n + ' '));
      text.appendChild(doc.createTextNode(name));
      g.appendChild(text);
      g.addEventListener('click', function () { goTo(id); });
      g.addEventListener('mouseenter', function () { setHover(id); });
      g.addEventListener('mouseleave', function () { setHover(null); });
      pinsG.appendChild(g);
    });

    var wide = window.matchMedia('(min-width: 1024px)');
    function applyViewBox() { svg.setAttribute('viewBox', wide.matches ? '-122 22 806 700' : '70 22 460 702'); }
    applyViewBox();
    if (wide.addEventListener) wide.addEventListener('change', applyViewBox); else if (wide.addListener) wide.addListener(applyViewBox);

    var hover = null, active = null;
    var groups = $$('.piece', svg), pins = $$('.pin', svg), chips = $$('[data-chip]');
    function paint() {
      var hot = hover || active;
      groups.forEach(function (g) { g.classList.toggle('is-hot', g.getAttribute('data-piece') === hot); });
      pins.forEach(function (g) { g.classList.toggle('is-hot', g.getAttribute('data-pin') === hot); });
      chips.forEach(function (c) { c.classList.toggle('is-active', c.getAttribute('data-chip') === active); });
      svg.classList.toggle('is-dim-strong', !!hover);
      svg.classList.toggle('is-dim-soft', !hover && !!active);
    }
    function setHover(id) { hover = id; paint(); }

    groups.forEach(function (g) {
      var id = g.getAttribute('data-piece'), info = byId[id];
      if (!info) return;
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', info.p.name + ': ' + info.p.part);
      g.addEventListener('mouseenter', function () { setHover(id); });
      g.addEventListener('mouseleave', function () { setHover(null); });
      g.addEventListener('focus', function () { setHover(id); });
      g.addEventListener('blur', function () { setHover(null); });
      g.addEventListener('click', function () { goTo(id); });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); goTo(id); }
      });
    });

    if (!('IntersectionObserver' in window)) return;
    var visible = {};
    var arts = C.pieces.map(function (p) { return doc.getElementById(p.id); }).filter(Boolean);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var now = null;
      arts.forEach(function (a) { if (visible[a.id]) now = a.id; });
      if (now !== active) { active = now; paint(); }
    }, { rootMargin: '-40% 0px -50% 0px' });
    arts.forEach(function (a) { io.observe(a); });
  }

  /* ---------- 4 · mirror ---------- */
  function renderMirror() {
    var M = C.mirror, s = slot('mirror');
    s.appendChild(h('header', { 'class': 'mirror-head reveal' },
      h('h2', { 'class': 'section-title', id: 'mirror-h', tabindex: '-1' }, M.heading),
      M.rule ? h('p', { 'class': 'rule' }, M.rule) : null));
    s.appendChild(h('div', { 'class': 'mirror-body' },
      h('div', { 'class': 'story reveal' }, paras(M.story)),
      h('div', { 'class': 'why reveal' }, paras(M.whyMe)),
      figure('laugh-meter', M.rule, M),
      ticket(M.prescription),
      M.footnote ? h('p', { 'class': 'mirror-foot reveal' }, M.footnote) : null));
    var q = quote(M.quote, 'mirror-quote reveal');
    if (q) s.appendChild(q);
  }

  /* ---------- 5 · rack ---------- */
  var HANGER = '<svg class="hanger__wire" viewBox="0 0 120 58" aria-hidden="true" focusable="false"><path d="M60 26 V20 C 60 16, 67 14, 67 8.5 C 67 4, 63.5 1.5, 60 1.5 C 56 1.5, 53.5 4, 53.5 7"/><path d="M60 26 L 9 51 Q 3 55 10 56 L 110 56 Q 117 55 111 51 Z"/></svg>';
  function renderRack() {
    var R = C.rack, s = slot('rack');
    s.appendChild(sectionHead('rack-h', R.heading, R.intro));
    var list = h('ul', { 'class': 'rack__items' });
    R.items.forEach(function (it, i) {
      var li = h('li', { 'class': 'hanger' + (it.takenOff ? ' is-off' : ''), 'data-rack': i });
      li.innerHTML = HANGER;
      li.appendChild(h('div', { 'class': 'hanger__card' },
        it.takenOff ? h('span', { 'class': 'hanger__off' }, UI.rack.takenOff) : null,
        h('span', { 'class': 'hanger__tag' }, it.tag),
        h('h3', { 'class': 'hanger__name' }, it.name),
        h('p', { 'class': 'hanger__reason' }, it.reason)));
      list.appendChild(li);
    });
    var rack = h('div', { 'class': 'rack reveal' }, h('div', { 'class': 'rack__rail', 'aria-hidden': 'true' }), list);
    s.appendChild(rack);
    if (typeof D.rack === 'function') safe('rack', function () { D.rack(rack, R); });
  }

  /* ---------- 6 · fittings ---------- */
  var PIN = '<svg class="timeline__pin" viewBox="0 0 30 30" aria-hidden="true" focusable="false"><path d="M15 28 C 15 28, 6 17.5, 6 11.5 A 9 9 0 0 1 24 11.5 C 24 17.5, 15 28, 15 28 Z" fill="url(#brass-face)" stroke="#6E5532" stroke-width="1.4"/><circle cx="15" cy="11.5" r="3.4" fill="#F3EEE3" stroke="#6E5532" stroke-width="1"/></svg>';
  var CAL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M12 12.5v5M9.5 15h5"/></svg>';

  function renderFittings() {
    var F = C.fittings, s = slot('fittings');
    s.appendChild(sectionHead('fittings-h', F.heading, F.intro));

    var events = window.CoatICS ? window.CoatICS.compute(C) : [];
    var tl = h('ol', { 'class': 'timeline' });
    events.forEach(function (ev) {
      var li = h('li');
      li.innerHTML = PIN;
      li.appendChild(h('time', { 'class': 'timeline__date', datetime: isoDate(ev.date) }, fmtDate(ev.date)));
      if (ev.repeat && UI.repeat[ev.repeat]) li.appendChild(h('span', { 'class': 'timeline__repeat' }, UI.repeat[ev.repeat]));
      li.appendChild(h('span', { 'class': 'timeline__title' }, ev.title));
      tl.appendChild(li);
    });

    var btn = h('button', { 'class': 'woven woven--thread woven--lg', type: 'button' });
    btn.innerHTML = CAL;
    btn.appendChild(doc.createTextNode(F.button));
    btn.addEventListener('click', function () { if (window.CoatICS) window.CoatICS.download(C); });

    var leftCol = h('div', { 'class': 'fittings-col reveal' },
      tl,
      F.note ? h('p', { 'class': 'fittings-note' }, F.note) : null,
      h('div', { 'class': 'ics' }, btn, F.buttonNote ? h('p', { 'class': 'ics__note' }, F.buttonNote) : null));

    var L = F.letter;
    var letter = L ? h('article', { 'class': 'letter reveal', 'aria-labelledby': 'letter-h' },
      h('h3', { id: 'letter-h' }, L.heading), paras(L.body), L.signoff ? h('p', { 'class': 'letter__sign' }, L.signoff) : null) : null;
    var traveler = fill(F.fellowTraveler);

    var rightCol = h('div', { 'class': 'fittings-col' },
      letter,
      traveler ? h('p', { 'class': 'traveler reveal' }, traveler) : null,
      F.signature ? renderOrder(F.signature) : null);

    s.appendChild(h('div', { 'class': 'fittings-grid' }, leftCol, rightCol));
  }

  /* Work-order signature (§7.16). Initials live in localStorage only. */
  function renderOrder(S) {
    var KEY = 'coat:signature';
    var memo = null;
    function read() {
      var raw = store.get(KEY);
      if (raw) { try { var o = JSON.parse(raw); if (o && o.i) return o; } catch (e) { /* ignore */ } }
      return memo;
    }
    var box = h('div', { 'class': 'order reveal' });
    box.appendChild(h('h3', null, S.heading));
    box.appendChild(h('p', { 'class': 'order__slip' }, S.slip));
    var area = h('div', { 'class': 'order__area', 'aria-live': 'polite' });
    box.appendChild(area);
    if (S.note) box.appendChild(h('p', { 'class': 'order__note' }, S.note));

    function draw(focusAfter) {
      area.textContent = '';
      var saved = read();
      if (saved) {
        var clear = h('button', { 'class': 'textbtn', type: 'button' }, UI.signature.clear);
        clear.addEventListener('click', function () {
          memo = null; store.remove(KEY); box.classList.remove('just-signed'); draw('input');
        });
        area.appendChild(h('div', { 'class': 'order__signed' },
          h('div', { 'class': 'order__sig' },
            h('span', { 'class': 'order__initials' }, saved.i),
            h('span', { 'class': 'order__date' }, fmtDate(new Date(saved.d)))),
          h('span', { 'class': 'stamp' }, S.stamp),
          clear));
        if (focusAfter) clear.focus();
      } else {
        var input = h('input', { id: 'order-initials', name: 'initials', type: 'text', maxlength: '4', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', required: true });
        input.addEventListener('input', function () {
          var v = input.value.toUpperCase().replace(/[^\p{L}]/gu, '').slice(0, 4);
          if (v !== input.value) input.value = v;
        });
        var form = h('form', { 'class': 'order__form', novalidate: true },
          h('div', { 'class': 'order__field' }, h('label', { 'for': 'order-initials' }, S.label), input),
          h('button', { 'class': 'woven woven--thread', type: 'submit' }, S.button));
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var v = input.value.trim().toUpperCase().slice(0, 4);
          if (!v) { input.focus(); return; }
          memo = { i: v, d: new Date().toISOString() };
          store.set(KEY, JSON.stringify(memo));
          box.classList.add('just-signed');
          draw(true);
        });
        area.appendChild(form);
        if (focusAfter === 'input') input.focus();
      }
    }
    draw(false);
    return box;
  }

  /* ---------- 7 · how it's cut ---------- */
  var CUT_ICONS = [
    '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    '<rect x="2.5" y="8" width="19" height="8" rx="1"/><path d="M6 8v3M9.5 8v4.5M13 8v3M16.5 8v4.5"/>',
    '<path d="M10 4.6a2 2 0 1 1 2 2.1v1.8L3.4 14.9c-.8.6-.4 1.6.6 1.6h16c1 0 1.4-1 .6-1.6L12 8.5"/>',
    '<path d="M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6.5v13"/>',
    '<circle cx="12" cy="13.5" r="6.5"/><path d="M12 13.5l3.6-3.6M4.6 6.1l1.3 1.3M19.4 6.1l-1.3 1.3M12 3v1.8"/>',
    '<path d="M5 3.5v6a4 4 0 0 0 4 4h10"/><path d="M15.5 10l3.5 3.5-3.5 3.5"/><path d="M5 13.5v7"/>',
    '<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13.5h2M12 13.5h2M8 17h2"/>',
    '<rect x="3" y="6" width="18" height="13" rx="1.5"/><path d="M3.5 7l8.5 6.5L20.5 7"/>'
  ];
  function renderCut() {
    var X = C.cut, s = slot('cut');
    s.appendChild(sectionHead('cut-h', X.heading, X.intro));
    s.appendChild(h('ul', { 'class': 'cut-grid' }, X.notes.map(function (n, i) {
      return h('li', { 'class': 'cut-note reveal' },
        svgIcon('0 0 24 24', CUT_ICONS[i % CUT_ICONS.length], 'cut-note__icon'),
        h('h3', null, n.title),
        h('p', null, n.body));
    })));
  }

  /* ---------- 8 · close ---------- */
  var BRASS_BUTTON = '<svg class="close-button" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="29" fill="url(#brass-face)" stroke="#6E5532" stroke-width="2.5"/><circle cx="32" cy="32" r="20" fill="none" stroke="#6E5532" stroke-width="1.5" opacity=".55"/><g fill="#24262A"><circle cx="26.5" cy="26.5" r="3.4"/><circle cx="37.5" cy="26.5" r="3.4"/><circle cx="26.5" cy="37.5" r="3.4"/><circle cx="37.5" cy="37.5" r="3.4"/></g></svg>';
  function renderClose() {
    var s = slot('close');
    var q = quote(C.close.quote, 'close-quote reveal');
    if (q) s.appendChild(q);
    var b = h('div', { 'class': 'reveal' });
    b.innerHTML = BRASS_BUTTON;
    s.appendChild(b);
  }

  /* ---------- 9 · the label ---------- */
  var CARE_ICONS = [
    '<path d="M3 8.5l2.2 10.5h13.6L21 8.5"/><path d="M3 8.5c1.5 1.4 3 1.4 4.5 0s3-1.4 4.5 0 3 1.4 4.5 0 3-1.4 4.5 0"/>',
    '<path d="M3 18h18l-1.6-6.2C18.8 9.5 16.9 8 14.5 8H7.5"/><path d="M7.5 8V6.2h7.5"/><circle cx="12" cy="14.2" r=".9" fill="currentColor" stroke="none"/>',
    '<path d="M12 4l9 16H3z"/><path d="M5 6.5l14 13M19 6.5l-14 13"/>',
    '<rect x="3.5" y="3.5" width="17" height="17" rx="1"/><circle cx="12" cy="12" r="5.5"/>'
  ];
  function leadPara(t) {
    var m = /^([^.:]{2,40}[.:])\s+([\s\S]+)$/.exec(t);
    if (m && m[1].split(/\s+/).length <= 5) return h('p', null, h('strong', null, m[1]), ' ' + m[2]);
    return h('p', null, t);
  }
  function renderLabel() {
    var L = C.label, s = slot('label');
    s.appendChild(h('header', { 'class': 'label-head reveal' }, h('h2', { 'class': 'section-title', id: 'label-h', tabindex: '-1' }, L.heading)));
    s.appendChild(h('div', { 'class': 'care reveal' },
      h('ul', { 'class': 'care__lines' }, L.lines.map(function (l) { return h('li', null, l); })),
      h('ul', { 'class': 'care__symbols' }, L.care.map(function (c, i) {
        var li = h('li');
        li.appendChild(svgIcon('0 0 24 24', CARE_ICONS[i % CARE_ICONS.length], 'care__icon'));
        li.appendChild(h('span', null, c));
        return li;
      }))));
    s.appendChild(h('div', { 'class': 'disclosure reveal' },
      h('h3', null, L.disclosureHeading),
      L.disclosure.map(leadPara)));
    if (C.footer) slot('footer').appendChild(h('p', null, C.footer));
  }

  /* ---------- stitches, reveal, tape, nav spy ---------- */
  function addStitches() {
    $$('main > section').forEach(function (sec, i) { if (i > 0) sec.insertBefore(stitchEl(false), sec.firstChild); });
  }

  function setupReveal() {
    var els = $$('.reveal, .stitch');
    if (!('IntersectionObserver' in window) || reduced()) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
  }

  function setupTape() {
    var marker = $('.tape__marker'), readout = $('.tape__readout');
    var sections = $$('main > section');
    var navLinks = $$('.nav__links a');
    var ticking = false, lastSec = null;
    function update() {
      ticking = false;
      var max = root.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      marker.style.transform = 'translateX(' + Math.round(p * (window.innerWidth - 2)) + 'px)';
      var line = window.innerHeight * 0.35, cur = sections[0];
      for (var i = 0; i < sections.length; i++) { if (sections[i].getBoundingClientRect().top <= line) cur = sections[i]; }
      readout.textContent = ((UI.sections && UI.sections[cur.id]) || cur.id) + ' · ' + Math.round(p * 100) + ' cm';
      if (cur !== lastSec) {
        lastSec = cur;
        navLinks.forEach(function (a) {
          if (a.getAttribute('data-nav') === cur.id) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
      }
    }
    function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- boot ---------- */
  safe('nav', renderNav);
  safe('hero', renderHero);
  safe('today', renderToday);
  safe('fitting', renderFitting);
  safe('coat', renderCoat);
  safe('coat-svg', setupCoat);
  safe('mirror', renderMirror);
  safe('rack', renderRack);
  safe('fittings', renderFittings);
  safe('cut', renderCut);
  safe('close', renderClose);
  safe('label', renderLabel);
  safe('stitches', addStitches);
  safe('anchors', wireAnchors);
  safe('hero-assembly', function () { if (typeof D['hero-assembly'] === 'function') D['hero-assembly']($('#hero-coat'), C); });

  root.classList.add('is-ready');

  safe('reveal', setupReveal);
  safe('tape', setupTape);
  safe('chalk', function () {
    placeChalk();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(placeChalk, 120); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(placeChalk);
  });

  /* Deep links (#shoulders) arrive before the content exists, so jump once it does. */
  if (location.hash.length > 1) {
    var target = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 0);
  }
})();
