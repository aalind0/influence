/* The Coat · fittings schedule + .ics calendar file (§7.14). */
(function () {
  'use strict';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseYMD(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d) ? null : d;
  }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addMonths(d, n) {
    var t = new Date(d.getFullYear(), d.getMonth() + n, 1);
    var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    t.setDate(Math.min(d.getDate(), last));
    return t;
  }
  function onOrAfterWeekday(d, wd) { return addDays(d, (wd - d.getDay() + 7) % 7); }
  function firstMondayAfter(d) {
    for (var i = 0; i < 14; i++) {
      var fm = onOrAfterWeekday(new Date(d.getFullYear(), d.getMonth() + i, 1), 1);
      if (fm > d) return fm;
    }
    return null;
  }
  function nextYearly(src, from) {
    var month = src.getMonth(), day = src.getDate();
    for (var y = from.getFullYear(); y < from.getFullYear() + 9; y++) {
      var c = new Date(y, month, day);
      if (c.getMonth() !== month) continue; // Feb 29 in a non-leap year
      if (c >= from) return c;
    }
    return null;
  }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }

  /* Turn fittings.events into dated entries, sorted by first occurrence. */
  function compute(coat) {
    var pub = parseYMD(coat.meta && coat.meta.publishedOn);
    if (!pub) { var n = new Date(); pub = new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
    var owner = coat.owner || {};
    var out = [];
    (coat.fittings.events || []).forEach(function (ev) {
      var e = { slug: ev.slug, title: ev.title, piece: ev.piece || null, type: ev.type, allDay: true, rrule: null, repeat: null };
      switch (ev.type) {
        case 'weekly':
          e.date = onOrAfterWeekday(pub, 5); e.allDay = false; e.start = [16, 0]; e.end = [16, 30];
          e.rrule = 'FREQ=WEEKLY;BYDAY=FR'; e.repeat = 'weekly'; break;
        case 'monthly':
          e.date = firstMondayAfter(pub); e.allDay = false; e.start = [9, 0]; e.end = [9, 20];
          e.rrule = 'FREQ=MONTHLY;BYDAY=1MO'; e.repeat = 'monthly'; break;
        case 'quarterly':
          e.date = addMonths(pub, 3); e.allDay = false; e.start = [10, 0]; e.end = [10, 30];
          e.rrule = 'FREQ=MONTHLY;INTERVAL=3'; e.repeat = 'quarterly'; break;
        case 'offset':
          e.date = addDays(pub, Number(ev.days) || 0); break;
        case 'fixed':
          e.date = parseYMD(ev.date); break;
        case 'owner-date':
          var src = parseYMD(owner[ev.field]);
          if (!src) return; // empty owner field: skip the event entirely
          if (ev.yearly) { e.date = nextYearly(src, pub); e.rrule = 'FREQ=YEARLY'; e.repeat = 'yearly'; }
          else e.date = src;
          break;
        default: return;
      }
      if (!e.date) return;
      out.push(e);
    });
    out.sort(function (a, b) { return a.date - b.date || (a.allDay === b.allDay ? 0 : a.allDay ? 1 : -1); });
    return out;
  }

  /* ---- iCalendar text ---- */
  function esc(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');
  }
  function utf8len(ch) {
    var cp = ch.codePointAt(0);
    return cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
  }
  /* Fold to 75 octets per line, never splitting a character. */
  function fold(line) {
    var out = [], cur = '', bytes = 0, chars = Array.from(line);
    for (var i = 0; i < chars.length; i++) {
      var b = utf8len(chars[i]);
      if (bytes + b > 75) { out.push(cur); cur = ' ' + chars[i]; bytes = 1 + b; }
      else { cur += chars[i]; bytes += b; }
    }
    out.push(cur);
    return out.join('\r\n');
  }
  function stampUTC(d) {
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }
  function siteURL() {
    try {
      if (location.protocol === 'file:') return '';
      return location.href.split('#')[0];
    } catch (e) { return ''; }
  }

  function build(coat) {
    var events = compute(coat);
    var now = stampUTC(new Date());
    var base = siteURL();
    var rules = {};
    (coat.pieces || []).forEach(function (p) { rules[p.id] = p.rule; });
    var L = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//The Coat//MIYO//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:' + esc(coat.meta.title)
    ];
    events.forEach(function (e) {
      var desc = [e.title];
      if (e.piece && rules[e.piece]) desc.push(rules[e.piece]);
      if (base) desc.push(base + (e.piece ? '#' + e.piece : ''));
      L.push('BEGIN:VEVENT');
      L.push('UID:' + e.slug + '-' + ymd(e.date) + '@the-coat');
      L.push('DTSTAMP:' + now);
      if (e.allDay) {
        L.push('DTSTART;VALUE=DATE:' + ymd(e.date));
        L.push('DTEND;VALUE=DATE:' + ymd(addDays(e.date, 1)));
        L.push('TRANSP:TRANSPARENT');
      } else {
        L.push('DTSTART:' + ymd(e.date) + 'T' + pad(e.start[0]) + pad(e.start[1]) + '00');
        L.push('DTEND:' + ymd(e.date) + 'T' + pad(e.end[0]) + pad(e.end[1]) + '00');
      }
      if (e.rrule) L.push('RRULE:' + e.rrule);
      L.push('SUMMARY:' + esc(e.title));
      L.push('DESCRIPTION:' + esc(desc.join('\n\n')));
      if (!e.allDay) {
        L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.title), 'TRIGGER:-PT15M', 'END:VALARM');
      }
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }

  function download(coat) {
    var text = build(coat);
    var blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'the-coat-fittings.ics';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  window.CoatICS = { compute: compute, build: build, download: download, parseYMD: parseYMD };
})();
