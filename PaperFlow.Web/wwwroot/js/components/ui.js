/* ============================================================
 * PaperFlow — Shared UI (Vanilla JS + Bootstrap 5)
 * چیدمان مشترک (Navbar/Sidebar/Footer)، تم، Toast، Modal،
 * تقویم شمسی، صفحه‌بندی، آیکون‌ها و ابزارهای فرم
 * ============================================================ */
(function (global) {
  'use strict';
  var S = global.PFStore, J = global.PFJalali;

  /* ---------------- icons (inline SVG, feather-style) ---------------- */
  var P = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    archive: '<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    edit: '<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
    restore: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    comment: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    note: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    clip: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    chevL: '<polyline points="15 18 9 12 15 6"/>',
    chevR: '<polyline points="9 18 15 12 9 6"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
    mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  };
  function icon(name, size, cls) {
    size = size || 18;
    return '<svg class="' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.info) + '</svg>';
  }

  /* ---------------- small helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fa(n) { return J.faDigits(n); }
  function fmtBytes(b) {
    if (b == null) return '—';
    if (b < 1024) return fa(b) + ' بایت';
    if (b < 1048576) return fa((b / 1024).toFixed(1)) + ' کیلوبایت';
    if (b < 1073741824) return fa((b / 1048576).toFixed(1)) + ' مگابایت';
    return fa((b / 1073741824).toFixed(2)) + ' گیگابایت';
  }
  var GRADS = [['#6366f1', '#8b5cf6'], ['#0ea5e9', '#06b6d4'], ['#22c55e', '#14b8a6'], ['#f59e0b', '#f97316'],
  ['#ec4899', '#f43f5e'], ['#8b5cf6', '#d946ef'], ['#14b8a6', '#0ea5e9'], ['#f97316', '#ef4444'],
  ['#84cc16', '#22c55e'], ['#06b6d4', '#6366f1'], ['#d946ef', '#ec4899'], ['#f43f5e', '#f59e0b']];
  function hashStr(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function gradOf(key) { return GRADS[hashStr(String(key)) % GRADS.length]; }
  function catColor(catId) {
    var cats = S.raw().categories;
    var idx = cats.findIndex(function (c) { return c.id === catId; });
    return GRADS[(idx < 0 ? 0 : idx) % GRADS.length][0];
  }
  function categoryMarker(select) {
    var holder = document.createElement('div');
    holder.className = 'category-choice';
    select.before(holder);
    var mark = document.createElement('span');
    mark.className = 'category-swatch';
    mark.setAttribute('aria-hidden','true');
    holder.append(select,mark);
    function paint(){
      mark.hidden = !select.value;
      mark.style.backgroundColor = select.value ? catColor(select.value) : '';
      select.style.paddingInlineStart = select.value ? '2.1rem' : '';
    }
    select.addEventListener('change',paint);
    paint();
    return paint;
  }
  function avatar(user, cls) {
    var initials = initialAvatar(user, cls);
    if (!user || !user.id) return initials;
    var url = global.PFPortrait.read(user.id);
    var photo = url ? '<img alt="" src="' + url + '">' : '';
    return initials.replace('<span ', '<span data-portrait="' + esc(user.id) + '" ').replace(/<\/span>$/,photo+'</span>');
  }
  function initialAvatar(user, cls) {
    if (!user) return '<span class="pf-avatar ' + (cls || '') + '" style="background:#94a3b8">؟</span>';
    var g = gradOf(user.id);
    var initials = (user.firstName[0] || '') + ' ' + (user.lastName[0] || '');
    return '<span class="pf-avatar ' + (cls || '') + '" style="background:linear-gradient(135deg,' + g[0] + ',' + g[1] + ')">' + esc(initials) + '</span>';
  }
  var STATUS_LABEL = ['در صف مطالعه', 'در حال مطالعه', 'تکمیل‌شده'];
  var STATUS_ICON = ['clock', 'bookOpen', 'checkCircle'];
  function statusBadge(st) {
    return '<span class="badge-status st-' + st + '">' + icon(STATUS_ICON[st], 13) + ' ' + STATUS_LABEL[st] + '</span>';
  }
  function permBadge(p) {
    return '<span class="badge-status perm-' + p + '">' + icon(p === 'Comment' ? 'comment' : 'eye', 13) + ' ' + (p === 'Comment' ? 'نظردهی' : 'فقط مشاهده') + '</span>';
  }
  function roleBadge(r) {
    return '<span class="badge-status role-' + r + '">' + icon(r === 'Admin' ? 'shield' : 'user', 13) + ' ' + (r === 'Admin' ? 'مدیر' : 'پژوهشگر') + '</span>';
  }
  function catChip(catId) {
    var c = S.byId('categories', catId);
    if (!c) return '';
    return '<span class="chip chip-cat" style="background:' + catColor(catId) + '">' + esc(c.name) + '</span>';
  }
  function sourceKindLabel(a) {
    var k = S.sourceKind(a);
    return k === 'both' ? 'PDF + لینک' : k === 'pdf' ? 'فایل PDF' : 'لینک منبع';
  }
  var SOURCE_LABEL = { Journal: 'ژورنال', Conference: 'کنفرانس', Preprint: 'پیش‌چاپ', Thesis: 'پایان‌نامه', BookChapter: 'فصل کتاب', Other: 'سایر' };

  /* ---------------- theme ---------------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.setAttribute('data-bs-theme', t);
    try { localStorage.setItem('paperflow_theme', t); } catch (e) { }
    document.dispatchEvent(new CustomEvent('pf:theme-changed', { detail: t }));
  }
  function currentTheme() { return document.documentElement.getAttribute('data-theme') || 'light'; }
  function toggleTheme(btn) {
    var t = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(t);
    if (btn) {
      btn.innerHTML = icon(t === 'dark' ? 'sun' : 'moon', 18, 'theme-spin');
      btn.title = t === 'dark' ? 'تم روشن' : 'تم تاریک';
    }
  }

  /* ---------------- toast ---------------- */
  var TOAST_META = {
    success: { c: '#22c55e', i: 'checkCircle' },
    error: { c: '#ef4444', i: 'alert' },
    warning: { c: '#f59e0b', i: 'alert' },
    info: { c: '#0ea5e9', i: 'info' },
  };
  function toast(type, msg, timeout) {
    var holder = document.querySelector('.pf-toasts');
    if (!holder) { holder = document.createElement('div'); holder.className = 'pf-toasts'; document.body.appendChild(holder); }
    var meta = TOAST_META[type] || TOAST_META.info;
    var el = document.createElement('div');
    el.className = 'pf-toast';
    el.style.setProperty('--t-c', meta.c);
    el.innerHTML = '<span class="t-icon" style="color:' + meta.c + '">' + icon(meta.i, 20) + '</span><div>' + msg + '</div>' +
      '<button class="t-close" aria-label="بستن">' + icon('x', 14) + '</button>';
    holder.appendChild(el);
    function close() { el.classList.add('hide'); setTimeout(function () { el.remove(); }, 320); }
    el.querySelector('.t-close').addEventListener('click', close);
    setTimeout(close, timeout || 4600);
  }
  function toastResult(res, successMsg) {
    if (res.ok) { if (successMsg) toast('success', successMsg); return true; }
    toast('error', esc(res.error.message) + ' <span class="text-muted-2 small-2 ltr">(' + res.error.code + ')</span>');
    return false;
  }

  /* ---------------- modal & confirm ---------------- */
  function modal(opts) {
    var wrap = document.createElement('div');
    wrap.className = 'modal fade';
    wrap.tabIndex = -1;
    wrap.innerHTML =
      '<div class="modal-dialog ' + (opts.size || '') + ' modal-dialog-centered modal-dialog-scrollable">' +
      '<div class="modal-content"><div class="modal-header"><h5 class="modal-title">' + (opts.title || '') + '</h5>' +
      '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button></div>' +
      '<div class="modal-body">' + (opts.body || '') + '</div>' +
      (opts.footer === null ? '' : '<div class="modal-footer">' + (opts.footer || '') + '</div>') +
      '</div></div>';
    document.body.appendChild(wrap);
    var m = new bootstrap.Modal(wrap);
    wrap.addEventListener('hidden.bs.modal', function () { wrap.remove(); if (opts.onClose) opts.onClose(); });
    m.show();
    if (opts.onShown) wrap.addEventListener('shown.bs.modal', function () { opts.onShown(wrap); }, { once: true });
    return { el: wrap, instance: m, close: function () { m.hide(); } };
  }
  function confirmDlg(opts) {
    return new Promise(function (resolve) {
      var danger = opts.type === 'danger';
      var md = modal({
        title: (danger ? icon('alert', 18) + ' ' : icon('info', 18) + ' ') + esc(opts.title || 'تأیید عملیات'),
        body: '<p class="mb-1" style="line-height:2">' + (opts.message || '') + '</p>' + (opts.hint ? '<div class="form-text mt-2">' + opts.hint + '</div>' : ''),
        footer: '<button class="btn btn-soft" data-bs-dismiss="modal">انصراف</button>' +
          '<button class="btn ' + (danger ? 'btn-pink' : 'btn-pf') + '" id="pf-confirm-ok">' + esc(opts.confirmText || 'تأیید') + '</button>',
        onClose: function () { resolve(false); },
      });
      md.el.querySelector('#pf-confirm-ok').addEventListener('click', function () {
        md.el.removeEventListener('hidden.bs.modal', function () { });
        resolve(true);
        md.close();
      });
    });
  }

  /* ---------------- forms ---------------- */
  function readForm(form) {
    var o = {};
    form.querySelectorAll('[name]').forEach(function (el) {
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else o[el.name] = el.value;
    });
    return o;
  }
  function clearErrors(form) {
    form.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
    form.querySelectorAll('.invalid-feedback[data-dyn]').forEach(function (el) { el.remove(); });
  }
  function fieldError(form, name, msg) {
    var el = form.querySelector('[name="' + name + '"]');
    if (!el) { toast('error', esc(msg)); return; }
    el.classList.add('is-invalid');
    var fb = document.createElement('div');
    fb.className = 'invalid-feedback d-block';
    fb.setAttribute('data-dyn', '1');
    fb.textContent = msg;
    el.parentElement.appendChild(fb);
    el.focus();
  }
  function showFormResult(form, res, successMsg) {
    clearErrors(form);
    if (res.ok) { if (successMsg) toast('success', successMsg); return true; }
    if (res.error.field) fieldError(form, res.error.field, res.error.message);
    else toast('error', esc(res.error.message));
    return false;
  }

  /* ---------------- pagination ---------------- */
  function pagination(el, info, onPage) {
    el.innerHTML = '';
    if (info.pages <= 1) {
      el.innerHTML = '<span class="text-muted-2 small-2">مجموع ' + fa(info.total) + ' مورد</span>';
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'pf-pagination';
    function btn(label, page, disabled, active) {
      var b = document.createElement('button');
      b.className = 'pf-page-btn' + (active ? ' active' : '');
      b.innerHTML = label;
      b.disabled = !!disabled;
      b.addEventListener('click', function () { onPage(page); });
      wrap.appendChild(b);
    }
    btn(icon('chevR', 14), info.page - 1, info.page <= 1);
    var pages = [];
    for (var i = 1; i <= info.pages; i++) {
      if (i === 1 || i === info.pages || Math.abs(i - info.page) <= 2) pages.push(i);
      else if (pages[pages.length - 1] !== '…') pages.push('…');
    }
    pages.forEach(function (p) {
      if (p === '…') { var s = document.createElement('span'); s.className = 'text-muted-2'; s.textContent = '…'; wrap.appendChild(s); }
      else btn(fa(p), p, false, p === info.page);
    });
    btn(icon('chevL', 14), info.page + 1, info.page >= info.pages);
    var infoSpan = document.createElement('span');
    infoSpan.className = 'text-muted-2 small-2 ms-2';
    infoSpan.textContent = 'صفحه ' + fa(info.page) + ' از ' + fa(info.pages) + ' · ' + fa(info.total) + ' مورد';
    wrap.appendChild(infoSpan);
    el.appendChild(wrap);
  }

  /* ---------------- count-up ---------------- */
  function countUp(el, value, duration) {
    var start = performance.now();
    duration = duration || 1000;
    function frame(now) {
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fa(Math.round(value * eased).toLocaleString('en-US').replace(/,/g, '٬'));
      if (t < 1) requestAnimationFrame(frame);
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = fa(String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
    } else requestAnimationFrame(frame);
  }

  /* ---------------- Jalali date picker ---------------- */
  function jalaliInput(input, opts) {
    opts = opts || {};
    var state = { view: 'days', jy: 0, jm: 0, selected: opts.value || J.today() };
    state.jy = state.selected.jy; state.jm = state.selected.jm;
    input.readOnly = true;
    input.classList.add('clickable');
    input.setAttribute('autocomplete', 'off');
    var pop = null;

    function setValue(j) {
      state.selected = j;
      input.value = J.format(J.toDate(j.jy, j.jm, j.jd), 'short');
      input.dataset.jy = j.jy; input.dataset.jm = j.jm; input.dataset.jd = j.jd;
      if (opts.onChange) opts.onChange(j);
    }
    function get() { return state.selected; }
    setValue(state.selected);

    function close() { if (pop) { pop.remove(); pop = null; document.removeEventListener('click', outside); } }
    function outside(ev) { if (pop && !ev.composedPath().includes(pop) && ev.target !== input) close(); }

    function render() {
      if (!pop) return;
      var head = '', body = '';
      if (state.view === 'days') {
        head = '<button class="btn btn-soft btn-sm" data-nav="1">' + icon('chevR', 13) + '</button>' +
          '<button class="pf-jalali-title btn" data-view="months">' + J.months[state.jm - 1] + ' ' + fa(state.jy) + '</button>' +
          '<button class="btn btn-soft btn-sm" data-nav="-1">' + icon('chevL', 13) + '</button>';
        body = '<div class="pf-jalali-grid">' + J.weekHeader.map(function (w) { return '<span class="wd">' + w + '</span>'; }).join('');
        var firstDow = J.dayOfWeek(state.jy, state.jm, 1);
        var len = J.monthLength(state.jy, state.jm);
        var today = J.today();
        for (var b = 0; b < firstDow; b++) body += '<span></span>';
        for (var d = 1; d <= len; d++) {
          var isToday = today.jy === state.jy && today.jm === state.jm && today.jd === d;
          var isSel = state.selected && state.selected.jy === state.jy && state.selected.jm === state.jm && state.selected.jd === d;
          var dow = (firstDow + d - 1) % 7;
          body += '<button type="button" class="pf-jalali-day' + (isToday ? ' today' : '') + (isSel ? ' selected' : '') + (dow === 6 ? ' friday' : '') + '" data-day="' + d + '">' + fa(d) + '</button>';
        }
        body += '</div>';
      } else if (state.view === 'months') {
        head = '<button class="btn btn-soft btn-sm" data-year="1">' + icon('chevR', 13) + '</button>' +
          '<button class="pf-jalali-title btn" data-view="years">' + fa(state.jy) + '</button>' +
          '<button class="btn btn-soft btn-sm" data-year="-1">' + icon('chevL', 13) + '</button>';
        body = '<div class="pf-jalali-months">' + J.months.map(function (m, i) {
          return '<button type="button" class="pf-jalali-day' + (state.jm === i + 1 ? ' selected' : '') + '" data-month="' + (i + 1) + '">' + m + '</button>';
        }).join('') + '</div>';
      } else {
        var base = state.jy - 6;
        head = '<button class="btn btn-soft btn-sm" data-yearpage="12">' + icon('chevR', 13) + '</button>' +
          '<span class="pf-jalali-title">' + fa(base) + ' تا ' + fa(base + 11) + '</span>' +
          '<button class="btn btn-soft btn-sm" data-yearpage="-12">' + icon('chevL', 13) + '</button>';
        body = '<div class="pf-jalali-years">';
        for (var y = base; y < base + 12; y++)
          body += '<button type="button" class="pf-jalali-day' + (state.jy === y ? ' selected' : '') + '" data-yearpick="' + y + '">' + fa(y) + '</button>';
        body += '</div>';
      }
      pop.innerHTML = '<div class="pf-jalali-head">' + head + '</div>' + body +
        '<div class="pf-jalali-foot"><button type="button" class="btn btn-soft btn-sm" data-today>امروز</button>' +
        '<button type="button" class="btn btn-soft btn-sm" data-close>بستن</button></div>';

      var limit = J.today();
      pop.querySelectorAll('button').forEach(function(button){
        var k = button.dataset, y = state.jy, m = state.jm;
        button.type = 'button';
        if (k.day) button.disabled = J.diffDays({jy:y,jm:m,jd:+k.day}, limit)<0;
        if (k.month) button.disabled = y===limit.jy && +k.month>limit.jm;
        if (k.yearpick) button.disabled = +k.yearpick>limit.jy || +k.yearpick<1000;
        if (k.nav) {
          button.ariaLabel = +k.nav===1 ? 'ماه قبل' : 'ماه بعد';
          button.disabled = +k.nav===1 ? y===1000 && m===1 : y===limit.jy && m===limit.jm;
        }
        if (k.year) button.disabled = y-k.year>limit.jy || y-k.year<1000;
        if (k.yearpage) button.disabled = y-k.yearpage-6>limit.jy || y-k.yearpage+5<1000;
      });
      pop.querySelectorAll('[data-nav]').forEach(function (b) {
        b.addEventListener('click', function () {
          // RTL: chevR = previous month
          var dir = +b.dataset.nav;
          state.jm -= dir;
          if (state.jm < 1) { state.jm = 12; state.jy--; }
          if (state.jm > 12) { state.jm = 1; state.jy++; }
          render();
        });
      });
      pop.querySelectorAll('[data-year]').forEach(function (b) {
        b.addEventListener('click', function () { state.jy -= +b.dataset.year; render(); });
      });
      pop.querySelectorAll('[data-yearpage]').forEach(function (b) {
        b.addEventListener('click', function () { state.jy -= +b.dataset.yearpage; render(); });
      });
      pop.querySelectorAll('[data-view]').forEach(function (b) {
        b.addEventListener('click', function () { state.view = b.dataset.view; render(); });
      });
      pop.querySelectorAll('[data-day]').forEach(function (b) {
        b.addEventListener('click', function () {
          setValue({ jy: state.jy, jm: state.jm, jd: +b.dataset.day });
          close();
        });
      });
      pop.querySelectorAll('[data-month]').forEach(function (b) {
        b.addEventListener('click', function () { state.jm = +b.dataset.month; state.view = 'days'; render(); });
      });
      pop.querySelectorAll('[data-yearpick]').forEach(function (b) {
        b.addEventListener('click', function () { state.jy = +b.dataset.yearpick; state.view = 'months'; render(); });
      });
      var td = pop.querySelector('[data-today]');
      if (td) td.addEventListener('click', function () {
        var t = J.today(); state.jy = t.jy; state.jm = t.jm; setValue(t); close();
      });
      var cl = pop.querySelector('[data-close]');
      if (cl) cl.addEventListener('click', close);
    }

    function open() {
      close();
      var holder = input.closest('.pf-date-input') || input.parentElement;
      holder.style.position = 'relative';
      pop = document.createElement('div');
      pop.className = 'pf-jalali-pop';
      holder.appendChild(pop);
      state.view = 'days'; state.jy = state.selected.jy; state.jm = state.selected.jm;
      render();
      document.addEventListener('click', outside);
    }
    input.addEventListener('click', function () { pop ? close() : open(); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    return { get: get, set: setValue, close: close };
  }

  /* ---------------- mock PDF download ---------------- */
  function mockPdfDownload(name, lines) {
    // یک PDF واقعی و حداقلی صرفاً برای شبیه‌سازی دریافت فایل در فاز فرانت‌اند
    function pdfEsc(s) { return String(s).replace(/[^\x20-\x7E]/g, '?').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }
    var content = 'BT /F1 16 Tf 50 780 Td (PaperFlow - File details) Tj ET\n';
    var y = 750;
    lines.forEach(function (ln) {
      content += 'BT /F1 10 Tf 50 ' + y + ' Td (' + pdfEsc(ln) + ') Tj ET\n';
      y -= 18;
    });
    var objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream',
    ];
    var pdf = '%PDF-1.4\n';
    var offsets = [];
    objs.forEach(function (o, i) { offsets.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xref = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offsets.forEach(function (off) { pdf += ('0000000000' + off).slice(-10) + ' 00000 n \n'; });
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    var blob = new Blob([pdf], { type: 'application/pdf' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = /\.pdf$/i.test(name) ? name : name + '.pdf';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast('success', 'فایل «' + esc(a.download) + '» دریافت شد.');
  }

  // Razor renders the navigation. Bind account-specific content after the local session loads.
  function buildShell(user) {
    var nav = document.querySelector('.pf-nav');
    var side = document.getElementById('pf-sidebar');
    var backdrop = document.querySelector('.pf-sidebar-backdrop');
    var admin = user.role === 'Admin';
    nav.querySelector('[data-admin-only]').hidden = !admin;
    if (!admin) side.querySelector('[data-menu="admin"]').remove();

    document.querySelectorAll('[data-icon]').forEach(function (node) {
      node.insertAdjacentHTML('afterbegin', icon(node.dataset.icon, Number(node.dataset.size) || 15));
    });
    nav.querySelector('#pf-date').append(' ' + J.format(new Date(), 'long'));
    nav.querySelector('.pf-user-chip').insertAdjacentHTML('afterbegin', avatar(user));
    nav.querySelector('#pf-name').textContent = S.userFullName(user);
    nav.querySelector('#pf-role').textContent = admin ? 'مدیر سامانه' : 'پژوهشگر';
    var theme = nav.querySelector('#pf-theme-toggle');
    var dark = currentTheme() === 'dark';
    theme.title = dark ? 'تم روشن' : 'تم تاریک';
    theme.innerHTML = icon(dark ? 'sun' : 'moon', 18);

    var counts = {
      lib: S.libraryOf(user.id).filter(function (x) { return !x.article.isDeleted; }).length,
      shared: S.receivedShares(user.id).length,
      archive: S.archiveOf(user.id).length
    };
    side.querySelectorAll('[data-count-for]').forEach(function (badge) {
      var count = counts[badge.dataset.countFor];
      badge.hidden = !count;
      badge.textContent = fa(count);
    });
    nav.hidden = side.hidden = false;
    function closeSide() { side.classList.remove('open'); backdrop.classList.remove('show'); }
    nav.querySelector('#pf-side-toggle').addEventListener('click', function () {
      side.classList.toggle('open'); backdrop.classList.toggle('show');
    });
    backdrop.addEventListener('click', closeSide);

    nav.querySelector('#pf-theme-toggle').addEventListener('click', function () { toggleTheme(this); });
    nav.querySelector('#pf-logout').addEventListener('click', function () {
      confirmDlg({ title: 'خروج از حساب', message: 'از حساب کاربری خود خارج می‌شوید؟', confirmText: 'خروج' }).then(function (yes) {
        if (!yes) return;
        S.logout();
        location.href = '/';
      });
    });
  }

  function pageHead(opts) {
    return '<div class="pf-page-head anim-in">' +
      '<div class="flex-grow-1">' +
      (opts.crumb ? '<div class="pf-crumb mb-1">' + opts.crumb.map(function (c, i) {
        return (i ? icon('chevL', 12) : '') + (c.href ? '<a href="' + c.href + '">' + esc(c.label) + '</a>' : '<span>' + esc(c.label) + '</span>');
      }).join(' ') + '</div>' : '') +
      '<h1 class="pf-page-title">' + esc(opts.title) + '</h1>' +
      (opts.sub ? '<div class="pf-page-sub">' + opts.sub + '</div>' : '') +
      '</div>' + (opts.actions || '') + '</div>';
  }

  /* ---------------- ripple & entrance ---------------- */
  function wireRipple() {
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.btn-pf, .btn-sky, .btn-green, .btn-amber, .btn-pink, .pf-tab');
      if (!btn) return;
      var r = btn.getBoundingClientRect();
      var s = document.createElement('span');
      s.className = 'pf-ripple';
      var size = Math.max(r.width, r.height);
      s.style.width = s.style.height = size + 'px';
      s.style.left = (ev.clientX - r.left - size / 2) + 'px';
      s.style.top = (ev.clientY - r.top - size / 2) + 'px';
      btn.appendChild(s);
      setTimeout(function () { s.remove(); }, 600);
    });
  }

  /* ---------------- boot ---------------- */
  var pages = {};
  function page(name, fn) { pages[name] = fn; }
  function boot() {
    var name = document.body.dataset.page;
    var publicPage = document.body.dataset.public === '1';
    wireRipple();
    S.init().then(function () {
      var user = S.currentUser();
      if (!publicPage && !user) { location.replace('/'); return; }
      if (publicPage && user && name === 'auth') { location.replace('/Dashboard'); return; }
      if (name === 'admin' && (!user || user.role !== 'Admin')) {
        toast('error', 'دسترسی به پنل مدیریت فقط برای نقش Admin مجاز است.');
        setTimeout(function () { location.replace('/Dashboard'); }, 900);
        return;
      }
      if (!publicPage) buildShell(user);
      if (pages[name]) pages[name](user);
    }).catch(function (err) {
      document.body.insertAdjacentHTML('afterbegin',
        '<div class="alert alert-danger m-4" style="direction:rtl">خطا در بارگذاری داده‌ها: ' + esc(err.message) +
        '</div>');
    });
  }
  document.addEventListener('DOMContentLoaded', boot);

  global.PFUI = {
    icon: icon, esc: esc, fa: fa, fmtBytes: fmtBytes, gradOf: gradOf, catColor: catColor, categoryMarker: categoryMarker,
    avatar: avatar, statusBadge: statusBadge, permBadge: permBadge, roleBadge: roleBadge,
    catChip: catChip, sourceKindLabel: sourceKindLabel, SOURCE_LABEL: SOURCE_LABEL, STATUS_LABEL: STATUS_LABEL,
    applyTheme: applyTheme, currentTheme: currentTheme, toggleTheme: toggleTheme,
    toast: toast, toastResult: toastResult, modal: modal, confirm: confirmDlg,
    readForm: readForm, clearErrors: clearErrors, fieldError: fieldError, showFormResult: showFormResult,
    pagination: pagination, countUp: countUp, jalaliInput: jalaliInput,
    mockPdfDownload: mockPdfDownload, pageHead: pageHead, page: page, boot: boot,
  };
})(window);