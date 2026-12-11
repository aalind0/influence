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

  /* Figures land here in Phases 2 and 3. */
  void D;
})();
