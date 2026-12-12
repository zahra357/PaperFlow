/* Shared aggregations for the dashboard and the four management reports. */
(function(global){
  'use strict';
  global.PFReports = function({raw,ok,fail,byId,hasAccess,getEntry,sourceKind}){
    function inRange(isoStr, from, to) {
      if (!isoStr) return false;
      var t = new Date(isoStr).getTime();
      return t >= from.getTime() && t <= to.getTime();
    }
    /* ---------------- admin reports ---------------- */
    function validReportRange(start, end) {
      var J = global.PFJalali, now = J.today();
      function valid(d) {
        return !!d && Number.isInteger(d.jy) && d.jy >= 1000 && d.jy <= now.jy &&
          Number.isInteger(d.jm) && d.jm >= 1 && d.jm <= 12 &&
          Number.isInteger(d.jd) && d.jd >= 1 && d.jd <= J.monthLength(d.jy,d.jm);
      }
      return valid(start) && valid(end) && J.diffDays(start,end)>=0 && J.diffDays(end,now)>=0;
    }
    function reportRange(fromJ, toJ) {
      var J = global.PFJalali;
      return { from: J.dayStart(fromJ), to: J.dayEnd(toJ) };
    }

    /** گزارش ۱: فعالیت کاربران */
    function reportUserActivity(fromJ, toJ) {
      const db = raw();
      if (!validReportRange(fromJ,toJ)) return fail('VALIDATION','بازهٔ تاریخ نامعتبر است.');
      var r = reportRange(fromJ, toJ);
      var logs = db.activityLogs.filter(function (l) { return inRange(l.occurredAt, r.from, r.to); });
      var activeIds = {};
      logs.forEach(function (l) { activeIds[l.userId] = (activeIds[l.userId] || 0) + 1; });
      var newUsers = db.users.filter(function (u) { return inRange(u.createdAt, r.from, r.to); });
      var rows = db.users.map(function (u) {
        return {
          user: u,
          events: activeIds[u.id] || 0,
          articles: db.articles.filter(function (a) { return a.ownerId === u.id && inRange(a.createdAt, r.from, r.to); }).length,
          comments: db.comments.filter(function (c) { return c.userId === u.id && inRange(c.createdAt, r.from, r.to); }).length,
          shares: db.articleShares.filter(function (s) { return s.ownerId === u.id && inRange(s.createdAt, r.from, r.to); }).length,
        };
      }).sort(function (a, b) { return b.events - a.events; });
      var daily = dailySeries(logs, r);
      return ok({
        newUsers: newUsers.length, activeUsers: Object.keys(activeIds).length,
        totalEvents: logs.length,
        logins: logs.filter(function (l) { return l.action === 'User.Login'; }).length,
        rows: rows, daily: daily,
      });
    }

    /** گزارش ۲: آمار مقالات */
    function reportArticleStats(fromJ, toJ) {
      const db = raw();
      if (!validReportRange(fromJ,toJ)) return fail('VALIDATION','بازهٔ تاریخ نامعتبر است.');
      var r = reportRange(fromJ, toJ);
      var active = db.articles.filter(function (a) { return !a.isDeleted; });
      var deleted = db.articles.filter(function (a) { return a.isDeleted; });
      var created = db.articles.filter(function (a) { return inRange(a.createdAt, r.from, r.to); });
      var deletedInRange = deleted.filter(function (a) { return inRange(a.deletedAt, r.from, r.to); });
      var byCat = {}, byYear = {}, kinds = { pdf: 0, link: 0, both: 0 };
      active.forEach(function (a) {
        byCat[a.categoryId] = (byCat[a.categoryId] || 0) + 1;
        byYear[a.publicationYear] = (byYear[a.publicationYear] || 0) + 1;
        kinds[sourceKind(a)]++;
      });
      var storage = 0;
      active.forEach(function (a) {
        if (a.pdfFileId) { var f = byId('files', a.pdfFileId); if (f) storage += f.sizeBytes; }
      });
      var daily = dailySeries(created.map(function (a) { return { occurredAt: a.createdAt }; }), r);
      return ok({
        activeTotal: active.length, deletedTotal: deleted.length,
        createdInRange: created.length, deletedInRange: deletedInRange.length,
        byCategory: byCat, byYear: byYear, sourceKinds: kinds, storageBytes: storage, daily: daily,
      });
    }

    /** گزارش ۳: پیشرفت مطالعه (فقط ReadingEntryهای معتبر) */
    function reportReadingProgress(fromJ, toJ) {
      const db = raw();
      if (!validReportRange(fromJ,toJ)) return fail('VALIDATION','بازهٔ تاریخ نامعتبر است.');
      var r = reportRange(fromJ, toJ);
      var valid = db.readingEntries.filter(function (e) {
        var u = byId('users', e.userId);
        var a = byId('articles', e.articleId);
        return u && u.isActive && a && !a.isDeleted && hasAccess(e.userId, a);
      });
      var counts = [0, 0, 0], durations = [], completedInRange = 0;
      var byCatStatus = {};
      valid.forEach(function (e) {
        counts[e.readingStatus]++;
        if (e.startedAt && e.completedAt) {
          var d = (new Date(e.completedAt) - new Date(e.startedAt)) / 86400000;
          if (d >= 0) durations.push(d);
        }
        if (e.readingStatus === 2 && inRange(e.completedAt, r.from, r.to)) completedInRange++;
        var a = byId('articles', e.articleId);
        if (!byCatStatus[a.categoryId]) byCatStatus[a.categoryId] = [0, 0, 0];
        byCatStatus[a.categoryId][e.readingStatus]++;
      });
      var total = valid.length;
      var avg = durations.length ? durations.reduce(function (s, x) { return s + x; }, 0) / durations.length : null;
      return ok({
        toRead: counts[0], reading: counts[1], completed: counts[2], total: total,
        completionRate: total ? counts[2] / total : 0,
        avgDays: avg, measuredCount: durations.length,
        completedInRange: completedInRange, byCatStatus: byCatStatus,
        invalidExcluded: db.readingEntries.length - total,
      });
    }

    /** گزارش ۴: اشتراک‌گذاری و همکاری */
    function reportCollaboration(fromJ, toJ) {
      const db = raw();
      if (!validReportRange(fromJ,toJ)) return fail('VALIDATION','بازهٔ تاریخ نامعتبر است.');
      var r = reportRange(fromJ, toJ);
      var created = db.articleShares.filter(function (s) { return inRange(s.createdAt, r.from, r.to); });
      var active = db.articleShares.filter(function (s) { return !s.revokedAt; });
      var revoked = db.articleShares.filter(function (s) { return inRange(s.revokedAt, r.from, r.to); });
      var reasons = { ByOwner: 0, LeftByRecipient: 0, ArticleDeleted: 0 };
      revoked.forEach(function (s) { if (s.revokeReason) reasons[s.revokeReason]++; });
      var comments = db.comments.filter(function (c) { return inRange(c.createdAt, r.from, r.to); });
      // نسبت افزودن به کتابخانه: زوج‌های یکتای (مقاله، دریافت‌کننده)
      var pairs = {}, adopted = {};
      created.forEach(function (s) {
        var key = s.articleId + '|' + s.recipientId;
        pairs[key] = true;
        var e = getEntry(s.recipientId, s.articleId);
        var a = byId('articles', s.articleId);
        if (e && a && !a.isDeleted && hasAccess(s.recipientId, a)) adopted[key] = true;
      });
      var pairCount = Object.keys(pairs).length, adoptedCount = Object.keys(adopted).length;
      var dailyShares = dailySeries(created.map(function (s) { return { occurredAt: s.createdAt }; }), r);
      var dailyComments = dailySeries(comments.map(function (c) { return { occurredAt: c.createdAt }; }), r);
      return ok({
        created: created.length, active: active.length, revoked: revoked.length,
        reasons: reasons, comments: comments.length,
        pairCount: pairCount, adoptedCount: adoptedCount,
        adoptionRate: pairCount ? adoptedCount / pairCount : 0,
        dailyShares: dailyShares, dailyComments: dailyComments,
      });
    }

    function dailySeries(events, r) {
      var J = global.PFJalali;
      var days = [];
      var startJ = J.fromDate(r.from), endJ = J.fromDate(r.to);
      var n = J.diffDays(startJ, endJ);
      if (n > 366) n = 366;
      var counts = {};
      events.forEach(function (e) {
        var j = J.fromISO(e.occurredAt);
        var key = j.jy + '/' + j.jm + '/' + j.jd;
        counts[key] = (counts[key] || 0) + 1;
      });
      for (var i = 0; i <= n; i++) {
        var d = new Date(r.from.getTime() + i * 86400000);
        var j = J.fromDate(d);
        days.push({ label: j.jd + ' ' + J.months[j.jm - 1], key: j.jy + '/' + j.jm + '/' + j.jd, value: counts[j.jy + '/' + j.jm + '/' + j.jd] || 0, date: d });
      }
      return days;
    }


    return { validReportRange, reportRange, reportUserActivity, reportArticleStats,
      reportReadingProgress, reportCollaboration, dailySeries };
  };
})(globalThis);
