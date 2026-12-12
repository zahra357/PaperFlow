/* ============================================================
 * PaperFlow — Jalali (Shamsi) calendar core
 * پیاده‌سازی الگوریتم استاندارد تبدیل تاریخ جلالی (Borkowski / jalaali)
 * دقت: معتبر برای بازهٔ سال‌های ۱۱۷۸ تا ۱۶۳۳۵ جلالی
 * بدون هیچ وابستگی خارجی — Vanilla JavaScript
 * ============================================================ */
(function (global) {
  'use strict';

  /* ---------- core conversion (jalaali algorithm) ---------- */
  var breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
    1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

  function div(a, b) { return ~~(a / b); }
  function mod(a, b) { return a - ~~(a / b) * b; }

  function jalCal(jy, withoutLeap) {
    var bl = breaks.length, gy = jy + 621, leapJ = -14, jp = breaks[0],
      jm, jump, leap, leapG, march, n, i;
    if (jy < jp || jy >= breaks[bl - 1]) throw new Error('Invalid Jalali year ' + jy);
    for (i = 1; i < bl; i += 1) {
      jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    march = 20 + leapJ - leapG;
    if (!withoutLeap) {
      if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
      leap = mod(mod(n + 1, 33) - 1, 4);
      if (leap === -1) leap = 4;
    }
    return { leap: leap, gy: gy, march: march };
  }

  function j2d(jy, jm, jd) {
    var r = jalCal(jy, true);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }

  function d2j(jdn) {
    var gy = d2g(jdn).gy, jy = gy - 621, r = jalCal(jy, false),
      jdn1f = g2d(gy, 3, r.march), jd, jm, k;
    k = jdn - jdn1f;
    if (k >= 0) {
      if (k <= 185) {
        jm = 1 + div(k, 31);
        jd = mod(k, 31) + 1;
        return { jy: jy, jm: jm, jd: jd };
      } else {
        k -= 186;
      }
    } else {
      jy -= 1;
      k += 179;
      if (r.leap === 1) k += 1;
    }
    jm = 7 + div(k, 30);
    jd = mod(k, 30) + 1;
    return { jy: jy, jm: jm, jd: jd };
  }

  function g2d(gy, gm, gd) {
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4)
      + div(153 * mod(gm + 9, 12) + 2, 5)
      + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }

  function d2g(jdn) {
    var j, i, gd, gm, gy;
    j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    i = div(mod(j, 1461), 4) * 5 + 308;
    gd = div(mod(i, 153), 5) + 1;
    gm = mod(div(i, 153), 12) + 1;
    gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }

  function isLeapJalali(jy) { return jalCal(jy, false).leap === 0; }

  function jalaliMonthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return isLeapJalali(jy) ? 30 : 29;
  }

  /* ---------- public conversion API ---------- */
  function toJalali(gy, gm, gd) { return d2j(g2d(gy, gm, gd)); }
  function toGregorian(jy, jm, jd) { return d2g(j2d(jy, jm, jd)); }

  /** Date (local) -> {jy,jm,jd} */
  function fromDate(date) { return toJalali(date.getFullYear(), date.getMonth() + 1, date.getDate()); }

  /** {jy,jm,jd} -> Date at local midnight */
  function toDate(jy, jm, jd) {
    var g = toGregorian(jy, jm, jd);
    return new Date(g.gy, g.gm - 1, g.gd);
  }

  /** ISO string / Date -> Jalali parts of local time */
  function fromISO(iso) { return fromDate(new Date(iso)); }

  /* ---------- Persian formatting ---------- */
  var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  var WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه']; // Date.getDay() order
  var WEEKDAYS_SHORT = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
  // Saturday-first order for calendar header
  var WEEK_HEADER = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function faDigits(input) {
    return String(input).replace(/\d/g, function (d) { return FA_DIGITS[+d]; });
  }
  function enDigits(input) {
    return String(input)
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /**
   * format(iso|Date, style)
   *  'full'    → «۲۱ آذر ۱۴۰۵»
   *  'long'    → «شنبه، ۲۱ آذر ۱۴۰۵»
   *  'datetime'→ «۲۱ آذر ۱۴۰۵ - ۱۴:۳۰»
   *  'short'   → «۱۴۰۵/۰۹/۲۱»
   *  'compact' → «۲۱ آذر»
   *  'month'   → «آذر ۱۴۰۵»
   */
  function format(value, style) {
    if (!value) return '—';
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date)) return '—';
    var j = fromDate(date);
    var day = faDigits(j.jd), mon = MONTHS[j.jm - 1], year = faDigits(j.jy);
    switch (style || 'full') {
      case 'long': return WEEKDAYS[date.getDay()] + '، ' + day + ' ' + mon + ' ' + year;
      case 'datetime': return day + ' ' + mon + ' ' + year + ' - ' + faDigits(pad2(date.getHours()) + ':' + pad2(date.getMinutes()));
      case 'short': return faDigits(j.jy + '/' + pad2(j.jm) + '/' + pad2(j.jd));
      case 'compact': return day + ' ' + mon;
      case 'month': return mon + ' ' + year;
      case 'time': return faDigits(pad2(date.getHours()) + ':' + pad2(date.getMinutes()));
      default: return day + ' ' + mon + ' ' + year;
    }
  }

  /** relative time in Persian: «۳ روز پیش» */
  function timeAgo(value) {
    var date = value instanceof Date ? value : new Date(value);
    var diff = (Date.now() - date.getTime()) / 1000;
    if (diff < 60) return 'لحظاتی پیش';
    if (diff < 3600) return faDigits(Math.floor(diff / 60)) + ' دقیقه پیش';
    if (diff < 86400) return faDigits(Math.floor(diff / 3600)) + ' ساعت پیش';
    if (diff < 86400 * 30) return faDigits(Math.floor(diff / 86400)) + ' روز پیش';
    return format(date, 'full');
  }

  /** days between two jalali dates (b - a) */
  function diffDays(a, b) { return j2d(b.jy, b.jm, b.jd) - j2d(a.jy, a.jm, a.jd); }

  /** jalali day-of-week: 0=شنبه ... 6=جمعه */
  function dayOfWeek(jy, jm, jd) {
    var g = toGregorian(jy, jm, jd);
    var dow = new Date(g.gy, g.gm - 1, g.gd).getDay(); // 0=Sunday
    return (dow + 1) % 7;
  }

  /** today parts */
  function today() { return fromDate(new Date()); }

  /** parse «۱۴۰۵/۰۹/۲۱» or «1405-9-21» → {jy,jm,jd} | null */
  function parse(str) {
    var m = enDigits(String(str).trim()).match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
    if (!m) return null;
    var jy = +m[1], jm = +m[2], jd = +m[3];
    if (jm < 1 || jm > 12 || jd < 1 || jd > jalaliMonthLength(jy, jm)) return null;
    return { jy: jy, jm: jm, jd: jd };
  }

  /** ISO range helpers for reports: start/end of a jalali day as Date */
  function dayStart(j) { return toDate(j.jy, j.jm, j.jd); }
  function dayEnd(j) {
    var d = toDate(j.jy, j.jm, j.jd);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  var api = {
    toJalali: toJalali, toGregorian: toGregorian, fromDate: fromDate, toDate: toDate,
    fromISO: fromISO, isLeap: isLeapJalali, monthLength: jalaliMonthLength,
    months: MONTHS, weekdays: WEEKDAYS, weekdaysShort: WEEKDAYS_SHORT, weekHeader: WEEK_HEADER,
    faDigits: faDigits, enDigits: enDigits, format: format, timeAgo: timeAgo,
    diffDays: diffDays, dayOfWeek: dayOfWeek, today: today, parse: parse,
    dayStart: dayStart, dayEnd: dayEnd, pad2: pad2
  };

  global.PFJalali = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);