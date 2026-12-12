/* ============================================================
 * PaperFlow — Data & Business-Rule Layer (Mock API)
 * پیاده‌سازی قرارداد داده و قوانین کسب‌وکار فاز اول
 * داده‌ها از data/*.json بارگذاری و تغییرات در localStorage ماندگار می‌شوند.
 * هر متد نتیجه‌ای شبیه پاسخ API برمی‌گرداند: {ok, data} یا {ok:false, error:{code,message}}
 * ============================================================ */
(function (global) {
  'use strict';

  var SESSION_KEY = 'paperflow_session_v1';
  var MOCK_CREDENTIALS_KEY = 'paperflow_mock_credentials_v1';
  var SOURCE_TYPES = ['Journal', 'Conference', 'Preprint', 'Thesis', 'BookChapter', 'Other'];
  var db = null;

  var hasLS = (function () {
    try { return typeof localStorage !== 'undefined'; } catch (e) { return false; }
  })();

  /* ---------------- helpers ---------------- */
  function uuid() {
    if (global.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }
  function nowISO() { return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'); }
  function ok(data) { return { ok: true, data: data }; }
  function fail(code, message, field) { return { ok: false, error: { code: code, message: message, field: field || null } }; }
  function persist(){return global.PFRepository.save(db);}
  function byId(list, id) { return db[list].find(function (r) { return r.id === id; }) || null; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // فقط برای شبیه‌سازی Frontend؛ این هش ساده جایگزین احراز هویت امن Backend نیست.
  function mockPasswordHash(value) {
    var h1 = 2166136261, h2 = 5381, s = String(value);
    for (var i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); h2 = Math.imul(h2, 33) ^ s.charCodeAt(i); }
    return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
  }
  function credentials() {
    if (!hasLS) return {};
    try { return JSON.parse(localStorage.getItem(MOCK_CREDENTIALS_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveCredential(userId, password) {
    if (!hasLS) return;
    var all = credentials(); all[userId] = mockPasswordHash(password);
    try { localStorage.setItem(MOCK_CREDENTIALS_KEY, JSON.stringify(all)); } catch (e) { }
  }
  function log(userId, action, entityType, entityId) {
    db.activityLogs.unshift({ id: uuid(), userId: userId, action: action, entityType: entityType, entityId: entityId, occurredAt: nowISO() });
  }
  async function init(){db=await global.PFRepository.load();return db;}
  function initWithData(data) { db = clone(data); db.__v = 1; return db; } // for tests
  function resetData() { if (hasLS) { global.PFRepository.clear(); localStorage.removeItem(SESSION_KEY); localStorage.removeItem(MOCK_CREDENTIALS_KEY); } }
  function raw() { return db; }

  /* ---------------- session / auth ---------------- */
  function session() {
    if (!hasLS) return null;
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }
  function currentUser() {
    var s = session();
    if (!s) return null;
    var u = byId('users', s.userId);
    return u && u.isActive ? u : null;
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || ''); }
  function validPassword(v) { return typeof v === 'string' && v.trim().length > 0; }

  function register(input) {
    var email = (input.email || '').trim().toLowerCase();
    if (!input.firstName || !input.firstName.trim()) return fail('VALIDATION', 'نام الزامی است.', 'firstName');
    if (!input.lastName || !input.lastName.trim()) return fail('VALIDATION', 'نام خانوادگی الزامی است.', 'lastName');
    if (!validEmail(email)) return fail('VALIDATION', 'قالب ایمیل معتبر نیست.', 'email');
    if (db.users.some(function (u) { return u.email.toLowerCase() === email; }))
      return fail('EMAIL_EXISTS', 'این ایمیل قبلاً ثبت شده است.', 'email');
    if (!validPassword(input.password)) return fail('VALIDATION', 'رمز عبور الزامی است.', 'password');
    if (input.password !== input.confirmPassword) return fail('VALIDATION', 'تکرار رمز عبور مطابقت ندارد.', 'confirmPassword');
    var u = {
      id: uuid(), email: email, firstName: input.firstName.trim(), lastName: input.lastName.trim(),
      role: 'User', isActive: true, emailVerified: true, // تأیید ایمیل در فاز دوم شبیه‌سازی می‌شود
      createdAt: nowISO(), lastLoginAt: null,
    };
    db.users.push(u);
    saveCredential(u.id, input.password);
    log(u.id, 'User.Register', 'User', u.id);
    persist();
    return ok(u);
  }

  function login(email, password) {
    email = (email || '').trim().toLowerCase();
    if (!validEmail(email)) return fail('VALIDATION', 'قالب ایمیل معتبر نیست.', 'email');
    var u = db.users.find(function (x) { return x.email.toLowerCase() === email; });
    // اعتبارنامهٔ نمایشی در localStorage نگهداری می‌شود؛ احراز هویت امن در Backend پیاده‌سازی خواهد شد.
    if (!u || !validPassword(password)) return fail('INVALID_CREDENTIALS', 'ایمیل یا رمز عبور نادرست است.');
    var saved = credentials()[u.id];
    var expected = saved || mockPasswordHash('Demo@1405');
    if (mockPasswordHash(password) !== expected) return fail('INVALID_CREDENTIALS', 'ایمیل یا رمز عبور نادرست است.');
    if (!u.isActive) return fail('ACCOUNT_DISABLED', 'حساب شما غیرفعال شده است. با مدیر سامانه تماس بگیرید.');
    u.lastLoginAt = nowISO();
    log(u.id, 'User.Login', 'User', u.id);
    persist();
    if (hasLS) localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: u.id, loginAt: nowISO() }));
    return ok(u);
  }

  function logout() {
    var u = currentUser();
    if (u) log(u.id, 'User.Logout', 'User', u.id);
    persist();
    if (hasLS) localStorage.removeItem(SESSION_KEY);
    return ok(true);
  }

  function requestPasswordReset(email) {
    email = (email || '').trim().toLowerCase();
    if (!validEmail(email)) return fail('VALIDATION', 'قالب ایمیل معتبر نیست.', 'email');
    var u = db.users.find(function (x) { return x.email.toLowerCase() === email; });
    if (!u) return fail('EMAIL_NOT_FOUND', 'حسابی با این ایمیل یافت نشد.', 'email');
    if (!u.emailVerified) return fail('EMAIL_NOT_VERIFIED', 'ایمیل این حساب تأیید نشده است؛ بازیابی رمز ممکن نیست.', 'email');
    log(u.id, 'User.PasswordResetRequest', 'User', u.id);
    persist();
    return ok({ email: u.email }); // ارسال ایمیل در فاز Backend انجام می‌شود
  }

  function updateProfile(userId, input) {
    var u = byId('users', userId);
    if (!u) return fail('NOT_FOUND', 'کاربر یافت نشد.');
    if (!input.firstName || !input.firstName.trim()) return fail('VALIDATION', 'نام الزامی است.', 'firstName');
    if (!input.lastName || !input.lastName.trim()) return fail('VALIDATION', 'نام خانوادگی الزامی است.', 'lastName');
    var email = (input.email || '').trim().toLowerCase();
    if (!validEmail(email)) return fail('VALIDATION', 'قالب ایمیل معتبر نیست.', 'email');
    if (db.users.some(function (x) { return x.id !== userId && x.email.toLowerCase() === email; }))
      return fail('EMAIL_EXISTS', 'این ایمیل متعلق به کاربر دیگری است.', 'email');
    u.firstName = input.firstName.trim(); u.lastName = input.lastName.trim(); u.email = email;
    log(u.id, 'User.ProfileUpdate', 'User', u.id);
    persist();
    return ok(u);
  }

  function changePassword(userId, current, next, confirm) {
    var u = byId('users', userId);
    if (!u) return fail('NOT_FOUND', 'کاربر یافت نشد.');
    if (!current) return fail('VALIDATION', 'رمز عبور فعلی الزامی است.', 'current');
    var saved = credentials()[u.id] || mockPasswordHash('Demo@1405');
    if (mockPasswordHash(current) !== saved) return fail('INVALID_CREDENTIALS', 'رمز عبور فعلی صحیح نیست.', 'current');
    if (!validPassword(next)) return fail('VALIDATION', 'رمز عبور جدید الزامی است.', 'next');
    if (next !== confirm) return fail('VALIDATION', 'تکرار رمز جدید مطابقت ندارد.', 'confirm');
    if (current === next) return fail('VALIDATION', 'رمز جدید باید با رمز فعلی متفاوت باشد.', 'next');
    saveCredential(u.id, next);
    log(u.id, 'User.PasswordChange', 'User', u.id); // : متن رمز هرگز ذخیره نمی‌شود
    persist();
    return ok(true);
  }

  /* ---------------- access control ---------------- */
  function activeShare(articleId, recipientId) {
    return db.articleShares.find(function (s) {
      return s.articleId === articleId && s.recipientId === recipientId && !s.revokedAt;
    }) || null;
  }
  function hasAccess(userId, article) {
    if (!article || article.isDeleted) return false;
    var account = byId('users', userId);
    if (!account || !account.isActive) return false;
    if (article.ownerId === userId) return true;
    return !!activeShare(article.id, userId);
  }
  /** 'owner' | 'Comment' | 'View' | null */
  function accessLevel(userId, article) {
    if (!hasAccess(userId, article)) return null;
    if (article.ownerId === userId) return 'owner';
    var s = activeShare(article.id, userId);
    return s ? s.permission : null;
  }
  function canComment(userId, article) {
    var lvl = accessLevel(userId, article);
    return lvl === 'owner' || lvl === 'Comment';
  }

  /* ---------------- articles ---------------- */
  function normalizeDoi(v) {
    if (!v) return null;
    var d = String(v).trim().toLowerCase()
      .replace(/^https?:\/\/(dx\.)?doi\.org\//, '').replace(/^doi:\s*/, '');
    return d || null;
  }
  function doiConflict(ownerId, doi, excludeId) {
    if (!doi) return null;
    return db.articles.find(function (a) {
      return a.ownerId === ownerId && !a.isDeleted && a.id !== excludeId && normalizeDoi(a.doi) === doi;
    }) || null;
  }
  function validUrl(v) {
    try { var u = new URL(String(v || '').trim()); return (u.protocol === 'http:' || u.protocol === 'https:') && !!u.hostname; }
    catch (e) { return false; }
  }

  function validateArticleInput(input, isUpdate, existing) {
    if (!input.title || input.title.trim().length < 3) return fail('VALIDATION', 'عنوان مقاله الزامی است (حداقل ۳ نویسه).', 'title');
    var authors = (input.authors || []).map(function (a) { return a.trim(); }).filter(Boolean);
    if (!authors.length) return fail('VALIDATION', 'حداقل یک نویسنده الزامی است.', 'authors');
    var cat = byId('categories', input.categoryId);
    if (!cat) return fail('VALIDATION', 'دسته‌بندی معتبر انتخاب کنید.', 'categoryId');
    if (!cat.isActive && (!existing || existing.categoryId !== cat.id))
      return fail('CATEGORY_INACTIVE', 'دسته‌بندی غیرفعال برای مقالهٔ جدید قابل انتخاب نیست.', 'categoryId');
    if (!input.abstract || !input.abstract.trim()) return fail('VALIDATION', 'چکیده الزامی است.', 'abstract');
    var year = Number(input.publicationYear);
    var maxYear = new Date().getFullYear();
    if (!Number.isInteger(year) || year < 1900 || year > maxYear)
      return fail('VALIDATION', 'سال انتشار باید عددی بین ۱۹۰۰ تا ' + maxYear + ' باشد.', 'publicationYear');
    if (SOURCE_TYPES.indexOf(input.sourceType) === -1) return fail('VALIDATION', 'نوع منبع معتبر نیست.', 'sourceType');
    var url = input.sourceUrl ? String(input.sourceUrl).trim() : null;
    if (url && !validUrl(url)) return fail('VALIDATION', 'لینک منبع فقط با پروتکل HTTP یا HTTPS پذیرفته می‌شود.', 'sourceUrl');
    var hasPdf = isUpdate ? !!(existing && existing.pdfFileId) : !!input.pdfMeta;
    if (!hasPdf && !url) return fail('SOURCE_REQUIRED', 'حداقل یکی از فایل PDF یا لینک منبع الزامی است.', 'sourceUrl');
    if (input.pdfMeta) {
      if (input.pdfMeta.type !== 'application/pdf' && !/\.pdf$/i.test(input.pdfMeta.name || ''))
        return fail('FILE_TYPE', 'فقط فایل PDF پذیرفته می‌شود.', 'pdf');
      if (input.pdfMeta.size > 20 * 1024 * 1024) return fail('FILE_SIZE', 'حداکثر حجم فایل ۲۰ مگابایت است.', 'pdf');
    }
    var doi = normalizeDoi(input.doi);
    if (!doi) return fail('VALIDATION', 'وارد کردن DOI الزامی است.', 'doi');
    if (!/^10\.\d{4,9}\/\S+$/.test(doi)) return fail('VALIDATION', 'قالب DOI معتبر نیست (نمونه: 10.1000/xyz123).', 'doi');
    return ok({ authors: authors, url: url, doi: doi, year: year });
  }

  async function createWithPdf(userId,input,file) {
    var v = validateArticleInput(input,false,null);
    if (!v.ok) return v;
    if (doiConflict(userId,v.data.doi,null)) return fail('DOI_CONFLICT','این DOI قبلاً ثبت شده است.','doi');
    var key = uuid();
    try { await global.PFArticlePDF.save(key,file); }
    catch (e) { return fail('PDF_SAVE','ذخیرهٔ PDF ممکن نشد. اعتبار فایل و فضای مرورگر را بررسی کنید.','pdf'); }
    var result = currentUser()?.id === userId ? createArticle(userId,input,key) : fail('SESSION','دوباره وارد حساب شوید.');
    if (!result.ok) await global.PFArticlePDF.remove(key).catch(function(){});
    return result;
  }

  function createArticle(userId, input, savedFileId) {
    var v = validateArticleInput(input, false, null);
    if (!v.ok) return v;
    var conflict = doiConflict(userId, v.data.doi, null);
    if (conflict) return fail('DOI_CONFLICT', 'مقاله‌ای با این DOI قبلاً ثبت کرده‌اید (تعارض DOI).', 'doi');
    var pdfFileId = null;
    if (input.pdfMeta) {
      pdfFileId = savedFileId || uuid();
      db.files.push({
        id: pdfFileId, originalName: input.pdfMeta.name, mimeType: 'application/pdf',
        sizeBytes: input.pdfMeta.size, storageKey: 'private/files/' + pdfFileId + '.pdf', uploadedAt: nowISO(),
      });
    }
    var a = {
      id: uuid(), ownerId: userId, categoryId: input.categoryId,
      title: input.title.trim(), authors: v.data.authors, abstract: input.abstract.trim(),
      doi: v.data.doi, keywords: (input.keywords || []).map(function (k) { return k.trim(); }).filter(Boolean),
      publicationYear: v.data.year, sourceType: input.sourceType, sourceUrl: v.data.url,
      pdfFileId: pdfFileId, isDeleted: false, createdAt: nowISO(), updatedAt: nowISO(), deletedAt: null,
    };
    db.articles.unshift(a);
    log(userId, 'Article.Create', 'Article', a.id);
    if (!persist() && savedFileId) {
      db.articles.shift(); db.files.pop(); db.activityLogs.shift();
      return fail('STORAGE','فضای ذخیره‌سازی مرورگر کافی نیست.');
    }
    return ok(a);
  }

  function updateArticle(userId, articleId, input) {
    var a = byId('articles', articleId);
    if (!a || a.isDeleted) return fail('NOT_FOUND', 'مقاله یافت نشد.');
    if (a.ownerId !== userId) return fail('FORBIDDEN', 'فقط مالک مقاله اجازهٔ ویرایش دارد.');
    var v = validateArticleInput(input, true, a);
    if (!v.ok) return v;
    var conflict = doiConflict(userId, v.data.doi, a.id);
    if (conflict) return fail('DOI_CONFLICT', 'مقالهٔ فعال دیگری با این DOI دارید (تعارض DOI).', 'doi');
    a.title = input.title.trim(); a.authors = v.data.authors; a.abstract = input.abstract.trim();
    a.categoryId = input.categoryId; a.doi = v.data.doi;
    a.keywords = (input.keywords || []).map(function (k) { return k.trim(); }).filter(Boolean);
    a.publicationYear = v.data.year; a.sourceType = input.sourceType; a.sourceUrl = v.data.url;
    a.updatedAt = nowISO();
    // : جایگزینی PDF پشتیبانی نمی‌شود
    log(userId, 'Article.Update', 'Article', a.id);
    persist();
    return ok(a);
  }

  function softDeleteArticle(userId, articleId) {
    var a = byId('articles', articleId);
    if (!a) return fail('NOT_FOUND', 'مقاله یافت نشد.');
    if (a.ownerId !== userId) return fail('FORBIDDEN', 'فقط مالک مقاله اجازهٔ حذف دارد.');
    if (a.isDeleted) return fail('ALREADY_DELETED', 'این مقاله قبلاً حذف شده است.');
    a.isDeleted = true; a.deletedAt = nowISO();
    var revoked = 0;
    db.articleShares.forEach(function (s) { // : لغو همهٔ اشتراک‌های فعال
      if (s.articleId === a.id && !s.revokedAt) {
        s.revokedAt = a.deletedAt; s.revokeReason = 'ArticleDeleted'; revoked++;
        log(userId, 'Share.Revoke', 'ArticleShare', s.id);
      }
    });
    log(userId, 'Article.Delete', 'Article', a.id);
    persist();
    return ok({ article: a, revokedShares: revoked });
  }

  function restoreArticle(userId, articleId, suppliedDoi) {
    var a = byId('articles', articleId);
    if (!a) return fail('NOT_FOUND', 'مقاله یافت نشد.');
    if (a.ownerId !== userId) return fail('FORBIDDEN', 'فقط مالک مقاله اجازهٔ بازیابی دارد.');
    if (!a.isDeleted) return fail('NOT_DELETED', 'این مقاله حذف نشده است.');
    var doi = normalizeDoi(a.doi || suppliedDoi);
    if (!doi || !/^10\.\d{4,9}\/\S+$/.test(doi)) return fail('VALIDATION', 'برای بازیابی، DOI معتبر وارد کنید.', 'doi');
    var conflict = doiConflict(userId, doi, a.id); // 
    if (conflict) return fail('DOI_CONFLICT', 'تعارض DOI با مقالهٔ فعال دیگر؛ ابتدا DOI را ویرایش کنید.');
    a.doi = doi; a.isDeleted = false; a.deletedAt = null; a.updatedAt = nowISO();
    log(userId, 'Article.Restore', 'Article', a.id);
    persist();
    return ok(a); // اشتراک‌های قبلی فعال نمی‌شوند
  }

  function accessibleArticles(userId) {
    return db.articles.filter(function (a) { return hasAccess(userId, a); });
  }

  /** search + filter + sort + pagination */
  function searchArticles(userId, opts) {
    opts = opts || {};
    var q = (opts.q || '').trim().toLowerCase();
    var list = accessibleArticles(userId);
    if (opts.scope === 'own') list = list.filter(function (a) { return a.ownerId === userId; });
    if (opts.scope === 'shared') list = list.filter(function (a) { return a.ownerId !== userId; });
    if (opts.categoryId) list = list.filter(function (a) { return a.categoryId === opts.categoryId; });
    if (opts.year) list = list.filter(function (a) { return a.publicationYear === Number(opts.year); });
    if (opts.sourceType) list = list.filter(function (a) { return a.sourceType === opts.sourceType; });
    if (opts.sourceKind) list = list.filter(function (a) { return sourceKind(a) === opts.sourceKind; });
    if (opts.readingStatus !== undefined && opts.readingStatus !== null && opts.readingStatus !== '') {
      var st = Number(opts.readingStatus);
      list = list.filter(function (a) {
        var e = getEntry(userId, a.id);
        if (st === -1) return !e; // بدون عضویت در کتابخانه
        return e && e.readingStatus === st;
      });
    }
    if (q) {
      list = list.filter(function (a) {
        var cat = byId('categories', a.categoryId);
        var hay = [a.title, a.abstract, a.doi || '', (a.authors || []).join(' '),
        (a.keywords || []).join(' '), cat ? cat.name : ''].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }
    var sort = opts.sort || 'newest';
    list.sort(function (a, b) {
      if (sort === 'title') return a.title.localeCompare(b.title, 'fa');
      if (sort === 'year') return b.publicationYear - a.publicationYear;
      if (sort === 'oldest') return a.createdAt < b.createdAt ? -1 : 1;
      return a.createdAt < b.createdAt ? 1 : -1;
    });
    var pageSize = Math.min(Math.max(Number(opts.pageSize) || 20, 1), 50); // پیش‌فرض ۲۰، حداکثر ۵۰
    var total = list.length;
    var pages = Math.max(Math.ceil(total / pageSize), 1);
    var page = Math.min(Math.max(Number(opts.page) || 1, 1), pages);
    return ok({
      items: list.slice((page - 1) * pageSize, page * pageSize),
      total: total, page: page, pages: pages, pageSize: pageSize,
    });
  }

  function sourceKind(a) {
    if (a.pdfFileId && a.sourceUrl) return 'both';
    if (a.pdfFileId) return 'pdf';
    return 'link';
  }

  /* ---------------- library & reading ---------------- */
  function getEntry(userId, articleId) {
    return db.readingEntries.find(function (e) { return e.userId === userId && e.articleId === articleId; }) || null;
  }
  function addToLibrary(userId, articleId) {
    var a = byId('articles', articleId);
    if (!hasAccess(userId, a)) return fail('NO_ACCESS', 'دسترسی معتبر به این مقاله ندارید.');
    if (getEntry(userId, articleId)) return fail('LIBRARY_EXISTS', 'این مقاله قبلاً در کتابخانهٔ شماست.');
    var e = {
      id: uuid(), userId: userId, articleId: articleId, readingStatus: 0,
      startedAt: null, completedAt: null, createdAt: nowISO(), updatedAt: nowISO(),
    };
    db.readingEntries.push(e);
    log(userId, 'Library.Add', 'ReadingEntry', e.id);
    persist();
    return ok(e);
  }
  function removeFromLibrary(userId, articleId) {
    var e = getEntry(userId, articleId);
    if (!e) return fail('NOT_FOUND', 'این مقاله در کتابخانهٔ شما نیست.');
    db.readingEntries = db.readingEntries.filter(function (x) { return x.id !== e.id; });
    log(userId, 'Library.Remove', 'ReadingEntry', e.id); // خلاصه و یادداشت‌ها حفظ می‌شوند
    persist();
    return ok(true);
  }
  /** انتقال وضعیت مطابق جدول ۶ فاز اول */
  function setReadingStatus(userId, articleId, status) {
    status = Number(status);
    if ([0, 1, 2].indexOf(status) === -1) return fail('VALIDATION', 'وضعیت مطالعه معتبر نیست.');
    var a = byId('articles', articleId);
    var e = getEntry(userId, articleId);
    if (!e) return fail('NOT_FOUND', 'این مقاله در کتابخانهٔ شما نیست.');
    if (!hasAccess(userId, a)) return fail('NO_ACCESS', 'دسترسی معتبر به مقاله ندارید؛ تغییر وضعیت ممکن نیست.');
    var prev = e.readingStatus;
    if (prev === status) return ok({ entry: e, changed: false }); // ثبت مجدد وضعیت فعلی تغییر نیست
    var now = nowISO();
    if (status === 1) { // → Reading
      if (prev === 0) e.startedAt = now;
      else if (prev === 2) { e.startedAt = now; e.completedAt = null; } // مطالعهٔ مجدد
    } else if (status === 2) { // → Completed
      if (prev === 0) e.startedAt = null;
      e.completedAt = now; // از Reading: زمان شروع حفظ می‌شود
    } else { // → ToRead
      e.startedAt = null; e.completedAt = null;
    }
    e.readingStatus = status; e.updatedAt = now;
    log(userId, 'Reading.StatusChange', 'ReadingEntry', e.id);
    persist();
    return ok({ entry: e, changed: true });
  }
  function libraryOf(userId) {
    return db.readingEntries.filter(function (e) { return e.userId === userId; })
      .map(function (e) { return { entry: e, article: byId('articles', e.articleId) }; })
      .filter(function (x) { return x.article; });
  }

  /* ---------------- shares ---------------- */
  function shareByEmail(ownerId, articleId, email, permission) {
    var address = String(email || '').trim().toLowerCase();
    if (!validEmail(address)) return fail('VALIDATION', 'ایمیل معتبر وارد کنید.', 'recipientEmail');
    var user = db.users.find(function (u) { return u.email.trim().toLowerCase() === address; });
    if (!user) return fail('NOT_FOUND', 'این ایمیل ثبت نشده است.', 'recipientEmail');
    if (!user.isActive) return fail('RECIPIENT_INVALID', 'حساب این کاربر غیرفعال است.', 'recipientEmail');
    return createShare(ownerId, articleId, user.id, permission);
  }

  function createShare(ownerId, articleId, recipientId, permission) {
    var a = byId('articles', articleId);
    if (!a || a.isDeleted) return fail('NOT_FOUND', 'مقاله یافت نشد.');
    if (a.ownerId !== ownerId) return fail('FORBIDDEN', 'فقط مالک مقاله می‌تواند آن را به اشتراک بگذارد.');
    if (recipientId === ownerId) return fail('SELF_SHARE', 'اشتراک‌گذاری مقاله با خودتان ممکن نیست.');
    var r = byId('users', recipientId);
    if (!r || !r.isActive) return fail('RECIPIENT_INVALID', 'دریافت‌کننده باید کاربری ثبت‌نام‌شده و فعال باشد.');
    if (['View', 'Comment'].indexOf(permission) === -1) return fail('VALIDATION', 'سطح دسترسی فقط View یا Comment است.');
    if (activeShare(articleId, recipientId)) return fail('ACTIVE_SHARE_EXISTS', 'اشتراک فعال برای این کاربر وجود دارد؛ ابتدا آن را لغو کنید.');
    var s = {
      id: uuid(), articleId: articleId, ownerId: ownerId, recipientId: recipientId,
      permission: permission, createdAt: nowISO(), revokedAt: null, revokeReason: null,
    };
    db.articleShares.push(s);
    log(ownerId, 'Share.Create', 'ArticleShare', s.id);
    persist();
    return ok(s);
  }
  function revokeShare(ownerId, shareId) {
    var s = byId('articleShares', shareId);
    if (!s) return fail('NOT_FOUND', 'اشتراک یافت نشد.');
    if (s.ownerId !== ownerId) return fail('FORBIDDEN', 'فقط مالک می‌تواند اشتراک را لغو کند.');
    if (s.revokedAt) return fail('ALREADY_REVOKED', 'این اشتراک قبلاً لغو شده است.');
    s.revokedAt = nowISO(); s.revokeReason = 'ByOwner';
    log(ownerId, 'Share.Revoke', 'ArticleShare', s.id);
    persist();
    return ok(s);
  }
  function leaveShare(recipientId, shareId) { //  (مطلوب)
    var s = byId('articleShares', shareId);
    if (!s) return fail('NOT_FOUND', 'اشتراک یافت نشد.');
    if (s.recipientId !== recipientId) return fail('FORBIDDEN', 'این اشتراک متعلق به شما نیست.');
    if (s.revokedAt) return fail('ALREADY_REVOKED', 'این اشتراک قبلاً لغو شده است.');
    s.revokedAt = nowISO(); s.revokeReason = 'LeftByRecipient';
    log(recipientId, 'Share.Leave', 'ArticleShare', s.id);
    persist();
    return ok(s); // اطلاعات شخصی دریافت‌کننده حفظ می‌شود
  }
  function receivedShares(userId) {
    return db.articleShares.filter(function (s) { return s.recipientId === userId && !s.revokedAt; })
      .map(function (s) { return { share: s, article: byId('articles', s.articleId), owner: byId('users', s.ownerId) }; })
      .filter(function (x) { return x.article && !x.article.isDeleted; });
  }
  function sharesOfArticle(articleId) {
    return db.articleShares.filter(function (s) { return s.articleId === articleId; })
      .map(function (s) { return { share: s, recipient: byId('users', s.recipientId) }; });
  }

  /* ---------------- personal: summaries / notes / attachments ---------------- */
  function getSummary(userId, articleId) {
    return db.summaries.find(function (s) { return s.userId === userId && s.articleId === articleId; }) || null;
  }
  function saveSummary(userId, articleId, content) {
    if (!content || !content.trim()) return fail('VALIDATION', 'متن خلاصه الزامی است.', 'content');
    var existing = getSummary(userId, articleId);
    if (existing) { // ویرایش حتی پس از قطع دسترسی مجاز است
      existing.content = content.trim(); existing.updatedAt = nowISO();
      log(userId, 'Summary.Update', 'Summary', existing.id);
      persist();
      return ok(existing);
    }
    var a = byId('articles', articleId);
    if (!hasAccess(userId, a)) return fail('NO_ACCESS', 'ایجاد خلاصهٔ جدید نیازمند دسترسی معتبر به مقاله است.');
    var s = { id: uuid(), userId: userId, articleId: articleId, content: content.trim(), createdAt: nowISO(), updatedAt: nowISO() };
    db.summaries.push(s);
    log(userId, 'Summary.Create', 'Summary', s.id);
    persist();
    return ok(s);
  }
  function deleteSummary(userId, articleId) {
    var s = getSummary(userId, articleId);
    if (!s) return fail('NOT_FOUND', 'خلاصه‌ای یافت نشد.');
    db.attachments = db.attachments.filter(function (x) { return x.summaryId !== s.id; });
    db.summaries = db.summaries.filter(function (x) { return x.id !== s.id; });
    log(userId, 'Summary.Delete', 'Summary', s.id);
    persist();
    return ok(true);
  }
  function notesOf(userId, articleId) {
    return db.notes.filter(function (n) { return n.userId === userId && n.articleId === articleId; })
      .sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }
  function addNote(userId, articleId, content) {
    if (!content || !content.trim()) return fail('VALIDATION', 'متن یادداشت الزامی است.', 'content');
    var a = byId('articles', articleId);
    if (!hasAccess(userId, a)) return fail('NO_ACCESS', 'ایجاد یادداشت جدید نیازمند دسترسی معتبر به مقاله است.');
    var n = { id: uuid(), userId: userId, articleId: articleId, content: content.trim(), createdAt: nowISO(), updatedAt: nowISO() };
    db.notes.push(n);
    log(userId, 'Note.Create', 'Note', n.id);
    persist();
    return ok(n);
  }
  function updateNote(userId, noteId, content) {
    var n = byId('notes', noteId);
    if (!n || n.userId !== userId) return fail('FORBIDDEN', 'یادداشت متعلق به شما نیست.');
    if (!content || !content.trim()) return fail('VALIDATION', 'متن یادداشت الزامی است.', 'content');
    n.content = content.trim(); n.updatedAt = nowISO();
    log(userId, 'Note.Update', 'Note', n.id);
    persist();
    return ok(n);
  }
  function deleteNote(userId, noteId) {
    var n = byId('notes', noteId);
    if (!n || n.userId !== userId) return fail('FORBIDDEN', 'یادداشت متعلق به شما نیست.');
    db.notes = db.notes.filter(function (x) { return x.id !== noteId; });
    log(userId, 'Note.Delete', 'Note', noteId);
    persist();
    return ok(true);
  }
  function attachmentsOf(userId, summaryId) {
    var s = byId('summaries', summaryId);
    if (!s || s.userId !== userId) return [];
    return db.attachments.filter(function (x) { return x.summaryId === summaryId; })
      .map(function (x) { return { attachment: x, file: byId('files', x.fileId) }; });
  }
  function addAttachment(userId, summaryId, fileMeta) {
    var s = byId('summaries', summaryId);
    if (!s || s.userId !== userId) return fail('FORBIDDEN', 'ضمیمه فقط به خلاصهٔ خودتان اضافه می‌شود.');
    if (fileMeta.type !== 'application/pdf' && !/\.pdf$/i.test(fileMeta.name || ''))
      return fail('FILE_TYPE', 'فقط فایل PDF پذیرفته می‌شود.');
    if (fileMeta.size > 20 * 1024 * 1024) return fail('FILE_SIZE', 'حداکثر حجم فایل ۲۰ مگابایت است.');
    var fid = uuid();
    db.files.push({
      id: fid, originalName: fileMeta.name, mimeType: 'application/pdf',
      sizeBytes: fileMeta.size, storageKey: 'private/files/' + fid + '.pdf', uploadedAt: nowISO(),
    });
    var att = { id: uuid(), summaryId: summaryId, fileId: fid, createdAt: nowISO() };
    db.attachments.push(att);
    log(userId, 'Attachment.Upload', 'Attachment', att.id);
    persist();
    return ok(att);
  }
  function deleteAttachment(userId, attachmentId) {
    var att = byId('attachments', attachmentId);
    if (!att) return fail('NOT_FOUND', 'ضمیمه یافت نشد.');
    var s = byId('summaries', att.summaryId);
    if (!s || s.userId !== userId) return fail('FORBIDDEN', 'ضمیمه متعلق به شما نیست.');
    db.attachments = db.attachments.filter(function (x) { return x.id !== attachmentId; });
    log(userId, 'Attachment.Delete', 'Attachment', attachmentId);
    persist();
    return ok(true);
  }

  /* ---------------- comments ---------------- */
  function commentsOf(userId, articleId) {
    var a = byId('articles', articleId);
    if (!hasAccess(userId, a)) return fail('NO_ACCESS', 'دسترسی معتبر به مقاله ندارید.');
    var items = db.comments.filter(function (c) { return c.articleId === articleId; })
      .sort(function (x, y) { return x.createdAt < y.createdAt ? 1 : -1; })
      .map(function (c) { return { comment: c, author: byId('users', c.userId) }; });
    return ok(items);
  }
  function addComment(userId, articleId, content) {
    var a = byId('articles', articleId);
    if (!a || a.isDeleted) return fail('NOT_FOUND', 'مقاله یافت نشد.');
    if (!canComment(userId, a)) return fail('FORBIDDEN', 'سطح دسترسی View اجازهٔ ثبت نظر ندارد.');
    if (!content || !content.trim()) return fail('VALIDATION', 'متن نظر نمی‌تواند خالی باشد.', 'content');
    var c = { id: uuid(), articleId: articleId, userId: userId, content: content.trim(), createdAt: nowISO(), updatedAt: nowISO() };
    db.comments.push(c);
    log(userId, 'Comment.Create', 'Comment', c.id);
    persist();
    return ok(c);
  }
  function updateComment(userId, commentId, content) {
    var c = byId('comments', commentId);
    if (!c || c.userId !== userId) return fail('FORBIDDEN', 'فقط نویسندهٔ نظر می‌تواند آن را ویرایش کند.');
    var a = byId('articles', c.articleId);
    if (!hasAccess(userId, a)) return fail('NO_ACCESS', 'دسترسی شما به مقاله قطع شده است.');
    if (!content || !content.trim()) return fail('VALIDATION', 'متن نظر نمی‌تواند خالی باشد.', 'content');
    c.content = content.trim(); c.updatedAt = nowISO();
    log(userId, 'Comment.Update', 'Comment', c.id);
    persist();
    return ok(c);
  }
  function deleteComment(userId, commentId) {
    var c = byId('comments', commentId);
    if (!c) return fail('NOT_FOUND', 'نظر یافت نشد.');
    var a = byId('articles', c.articleId);
    var isAuthor = c.userId === userId, isOwner = a && a.ownerId === userId;
    if (!isAuthor && !isOwner) return fail('FORBIDDEN', 'اجازهٔ حذف این نظر را ندارید.');
    if (!hasAccess(userId, a)) return fail('NO_ACCESS', 'دسترسی شما به مقاله قطع شده است.');
    db.comments = db.comments.filter(function (x) { return x.id !== commentId; });
    log(userId, 'Comment.Delete', 'Comment', commentId);
    persist();
    return ok(true);
  }

  /* ---------------- archive ---------------- */
  function archiveOf(userId) {
    var map = {};
    function touch(articleId) {
      if (!map[articleId]) map[articleId] = { summaries: 0, notes: 0, entry: null };
    }
    db.summaries.forEach(function (s) { if (s.userId === userId) { touch(s.articleId); map[s.articleId].summaries++; } });
    db.notes.forEach(function (n) { if (n.userId === userId) { touch(n.articleId); map[n.articleId].notes++; } });
    db.readingEntries.forEach(function (e) { if (e.userId === userId) { touch(e.articleId); map[e.articleId].entry = e; } });
    return Object.keys(map).map(function (articleId) {
      var a = byId('articles', articleId);
      if (!a || a.ownerId === userId || hasAccess(userId, a)) return null;
      return { article: {id:a.id, title:a.title}, personal: map[articleId] };
    }).filter(Boolean);
  }

  /* ---------------- admin: users & categories ---------------- */
  function activeAdmins() { return db.users.filter(function (u) { return u.role === 'Admin' && u.isActive; }); }
  function requireAdmin(userId) {
    var u = byId('users', userId);
    return u && u.role === 'Admin' && u.isActive ? null : fail('FORBIDDEN', 'این عملیات مخصوص مدیر سامانه است.');
  }
  function setUserActive(adminId, targetId, active) {
    var g = requireAdmin(adminId); if (g) return g;
    var t = byId('users', targetId);
    if (!t) return fail('NOT_FOUND', 'کاربر یافت نشد.');
    if (!active && t.id === adminId) return fail('SELF_DEACTIVATE', 'مدیر نمی‌تواند حساب خودش را غیرفعال کند.');
    if (!active && t.role === 'Admin' && t.isActive && activeAdmins().length <= 1)
      return fail('LAST_ADMIN', 'غیرفعال‌سازی آخرین مدیر فعال مجاز نیست.');
    t.isActive = !!active;
    log(adminId, 'Admin.UserStatusChange', 'User', t.id);
    persist();
    return ok(t);
  }
  function setUserRole(adminId, targetId, role) {
    var g = requireAdmin(adminId); if (g) return g;
    var t = byId('users', targetId);
    if (!t) return fail('NOT_FOUND', 'کاربر یافت نشد.');
    if (['User', 'Admin'].indexOf(role) === -1) return fail('VALIDATION', 'نقش فقط User یا Admin است.');
    if (t.id === adminId) return fail('SELF_ROLE', 'تغییر نقش خودتان مجاز نیست.');
    if (t.role === 'Admin' && role === 'User' && t.isActive && activeAdmins().length <= 1)
      return fail('LAST_ADMIN', 'تنزل آخرین مدیر فعال مجاز نیست.');
    t.role = role;
    log(adminId, 'Admin.UserRoleChange', 'User', t.id);
    persist();
    return ok(t);
  }
  function saveCategory(adminId, categoryId, input) {
    var g = requireAdmin(adminId); if (g) return g;
    if (!input.name || !input.name.trim()) return fail('VALIDATION', 'نام دسته‌بندی الزامی است.', 'name');
    var name = input.name.trim();
    if (db.categories.some(function (c) { return c.name === name && c.id !== categoryId; }))
      return fail('CATEGORY_EXISTS', 'دسته‌بندی با این نام وجود دارد.', 'name');
    if (categoryId) {
      var c = byId('categories', categoryId);
      if (!c) return fail('NOT_FOUND', 'دسته‌بندی یافت نشد.');
      c.name = name; c.description = input.description || null; c.updatedAt = nowISO();
      log(adminId, 'Admin.CategoryUpdate', 'Category', c.id);
      persist();
      return ok(c);
    }
    var cat = { id: uuid(), name: name, description: input.description || null, isActive: true, createdAt: nowISO(), updatedAt: nowISO() };
    db.categories.push(cat);
    log(adminId, 'Admin.CategoryCreate', 'Category', cat.id);
    persist();
    return ok(cat);
  }
  function setCategoryActive(adminId, categoryId, active) {
    var g = requireAdmin(adminId); if (g) return g;
    var c = byId('categories', categoryId);
    if (!c) return fail('NOT_FOUND', 'دسته‌بندی یافت نشد.');
    c.isActive = !!active; c.updatedAt = nowISO();
    log(adminId, 'Admin.CategoryUpdate', 'Category', c.id);
    persist();
    return ok(c);
  }
  function deleteCategory(adminId, categoryId) {
    var g = requireAdmin(adminId); if (g) return g;
    var c = byId('categories', categoryId);
    if (!c) return fail('NOT_FOUND', 'دسته‌بندی یافت نشد.');
    var count = db.articles.filter(function (a) { return a.categoryId === categoryId; }).length;
    if (count > 0) return fail('CATEGORY_IN_USE', 'حذف دسته‌بندی دارای مقالهٔ وابسته مجاز نیست (' + count + ' مقاله).');
    db.categories = db.categories.filter(function (x) { return x.id !== categoryId; });
    log(adminId, 'Admin.CategoryDelete', 'Category', categoryId);
    persist();
    return ok(true);
  }
  function categoryCounts() {
    var m = {};
    db.articles.forEach(function (a) { if (!a.isDeleted) m[a.categoryId] = (m[a.categoryId] || 0) + 1; });
    return m;
  }

  const {validReportRange,reportRange,reportUserActivity,reportArticleStats,
    reportReadingProgress,reportCollaboration,dailySeries} =
    global.PFReports({raw,ok,fail,byId,hasAccess,getEntry,sourceKind});

  /* ---------------- dashboard stats ---------------- */
  function dashboardStats(userId) {
    var lib = libraryOf(userId).filter(function (x) { return !x.article.isDeleted && hasAccess(userId, x.article); });
    var counts = [0, 0, 0];
    lib.forEach(function (x) { counts[x.entry.readingStatus]++; });
    var mine = db.articles.filter(function (a) { return a.ownerId === userId && !a.isDeleted; });
    var received = receivedShares(userId);
    var myNotes = db.notes.filter(function (n) { return n.userId === userId; });
    var mySummaries = db.summaries.filter(function (s) { return s.userId === userId; });
    var myTrash = db.articles.filter(function (a) { return a.ownerId === userId && a.isDeleted; });
    var recent = accessibleArticles(userId).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }).slice(0, 6);
    var continueReading = lib.filter(function (x) { return x.entry.readingStatus === 1; })
      .sort(function (a, b) { return a.entry.updatedAt < b.entry.updatedAt ? 1 : -1; }).slice(0, 4);
    var myLogs = db.activityLogs.filter(function (l) { return l.userId === userId; }).slice(0, 9);
    var commentsOnMine = db.comments.filter(function (c) {
      var a = byId('articles', c.articleId);
      return a && !a.isDeleted && a.ownerId === userId && c.userId !== userId;
    }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }).slice(0, 5);
    // سری ۱۴ روز اخیر فعالیت کاربر
    var J = global.PFJalali;
    var to = J.today();
    var from = J.fromDate(new Date(Date.now() - 13 * 86400000));
    var series = dailySeries(db.activityLogs.filter(function (l) { return l.userId === userId; }), reportRange(from, to));
    return ok({
      library: { total: lib.length, toRead: counts[0], reading: counts[1], completed: counts[2] },
      myArticles: mine.length, received: received.length,
      notes: myNotes.length, summaries: mySummaries.length, trash: myTrash.length,
      recent: recent, continueReading: continueReading, myLogs: myLogs,
      commentsOnMine: commentsOnMine, activitySeries: series,
    });
  }

  /* ---------------- misc ---------------- */
  function fileName(fileId) { var f = byId('files', fileId); return f ? f.originalName : null; }
  function fileOf(fileId) { return byId('files', fileId); }
  function userFullName(u) { return u ? u.firstName + ' ' + u.lastName : 'کاربر حذف‌شده'; }
  function logsPage(opts) {
    opts = opts || {};
    var list = db.activityLogs.slice();
    if (opts.action) list = list.filter(function (l) { return l.action === opts.action; });
    if (opts.userId) list = list.filter(function (l) { return l.userId === opts.userId; });
    if (opts.q) {
      var q = opts.q.toLowerCase();
      list = list.filter(function (l) {
        var u = byId('users', l.userId);
        return (l.action + ' ' + (u ? userFullName(u) + ' ' + u.email : '')).toLowerCase().indexOf(q) !== -1;
      });
    }
    var pageSize = Math.min(Math.max(Number(opts.pageSize) || 20, 1), 50);
    var pages = Math.max(Math.ceil(list.length / pageSize), 1);
    var page = Math.min(Math.max(Number(opts.page) || 1, 1), pages);
    return ok({
      items: list.slice((page - 1) * pageSize, page * pageSize).map(function (l) { return { log: l, user: byId('users', l.userId) }; }),
      total: list.length, page: page, pages: pages, pageSize: pageSize,
    });
  }

  var api = {
    init: init, initWithData: initWithData, resetData: resetData, raw: raw, persist: persist,
    SOURCE_TYPES: SOURCE_TYPES, uuid: uuid, nowISO: nowISO,
    session: session, currentUser: currentUser, register: register, login: login, logout: logout,
    requestPasswordReset: requestPasswordReset, updateProfile: updateProfile, changePassword: changePassword,
    validEmail: validEmail, validPassword: validPassword,
    hasAccess: hasAccess, accessLevel: accessLevel, canComment: canComment, activeShare: activeShare,
    byId: byId, normalizeDoi: normalizeDoi, sourceKind: sourceKind,
    createWithPdf: createWithPdf, createArticle: createArticle, updateArticle: updateArticle,
    softDeleteArticle: softDeleteArticle, restoreArticle: restoreArticle,
    accessibleArticles: accessibleArticles, searchArticles: searchArticles,
    getEntry: getEntry, addToLibrary: addToLibrary, removeFromLibrary: removeFromLibrary,
    setReadingStatus: setReadingStatus, libraryOf: libraryOf,
    shareByEmail: shareByEmail, createShare: createShare, revokeShare: revokeShare, leaveShare: leaveShare,
    receivedShares: receivedShares, sharesOfArticle: sharesOfArticle,
    getSummary: getSummary, saveSummary: saveSummary, deleteSummary: deleteSummary,
    notesOf: notesOf, addNote: addNote, updateNote: updateNote, deleteNote: deleteNote,
    attachmentsOf: attachmentsOf, addAttachment: addAttachment, deleteAttachment: deleteAttachment,
    commentsOf: commentsOf, addComment: addComment, updateComment: updateComment, deleteComment: deleteComment,
    archiveOf: archiveOf,
    activeAdmins: activeAdmins, requireAdmin: requireAdmin,
    setUserActive: setUserActive, setUserRole: setUserRole,
    saveCategory: saveCategory, setCategoryActive: setCategoryActive, deleteCategory: deleteCategory,
    categoryCounts: categoryCounts,
    validReportRange: validReportRange, reportUserActivity: reportUserActivity, reportArticleStats: reportArticleStats,
    reportReadingProgress: reportReadingProgress, reportCollaboration: reportCollaboration,
    dashboardStats: dashboardStats, fileName: fileName, fileOf: fileOf, userFullName: userFullName,
    logsPage: logsPage, dailySeries: dailySeries,
  };

  global.PFStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
