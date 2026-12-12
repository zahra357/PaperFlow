/* PaperFlow — داشبورد: خلاصهٔ کتابخانه، مقالات اخیر و فعالیت مطالعاتی */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali, C = window.PFCharts;

  var ACTION_META = {
    'User.Login': ['ورود به سامانه', 'logout', '#0ea5e9'],
    'User.Register': ['ثبت‌نام', 'user', '#22c55e'],
    'Article.Create': ['ثبت مقالهٔ جدید', 'file', '#6366f1'],
    'Article.Update': ['ویرایش مقاله', 'edit', '#8b5cf6'],
    'Article.Delete': ['حذف مقاله', 'trash', '#ef4444'],
    'Article.Restore': ['بازیابی مقاله', 'restore', '#22c55e'],
    'Share.Create': ['اشتراک‌گذاری مقاله', 'share', '#ec4899'],
    'Share.Revoke': ['لغو اشتراک', 'x', '#f97316'],
    'Share.Leave': ['ترک اشتراک', 'logout', '#f59e0b'],
    'Comment.Create': ['ثبت نظر', 'comment', '#14b8a6'],
    'Library.Add': ['افزودن به کتابخانه', 'book', '#22c55e'],
    'Library.Remove': ['حذف از کتابخانه', 'trash', '#f97316'],
    'Reading.StatusChange': ['تغییر وضعیت مطالعه', 'bookOpen', '#0ea5e9'],
    'Summary.Create': ['ثبت خلاصه', 'note', '#f59e0b'],
    'Note.Create': ['ثبت یادداشت', 'note', '#f59e0b'],
  };
  function actionMeta(a) { return ACTION_META[a] || [a, 'activity', '#64748b']; }

  U.page('dashboard', function (user) {
    var st = S.dashboardStats(user.id).data;
    var el = document.getElementById('content');
    var completion = st.library.total ? st.library.completed / st.library.total : 0;

    el.innerHTML =
      U.pageHead({
        title: 'سلام، ' + user.firstName + '!',
        sub: J.format(new Date(), 'long') + ' — خلاصهٔ وضعیت پژوهش شما در یک نگاه',
        actions: '<div class="d-flex gap-2 flex-wrap">' +
          '<a class="btn btn-pf" href="/Articles/Mine?new=1">' + U.icon('plus', 16) + ' مقالهٔ جدید</a>' +
          '<a class="btn btn-soft" href="/Articles">' + U.icon('search', 16) + ' جست‌وجو</a></div>',
      }) +
      '<div class="row g-3 mb-1" id="stat-row"></div>' +
      '<div class="row g-3 mt-1">' +
      '<div class="col-xl-4 anim-in" style="--d:250ms"><div class="pf-card hoverable h-100"><div class="pf-card-title"><span class="dot" style="background:#6366f1"></span>وضعیت مطالعهٔ کتابخانه</div><div id="ch-status"></div></div></div>' +
      '<div class="col-xl-5 anim-in" style="--d:330ms"><div class="pf-card hoverable h-100"><div class="pf-card-title"><span class="dot" style="background:#0ea5e9"></span>فعالیت شما در ۱۴ روز اخیر</div><div id="ch-activity"></div></div></div>' +
      '<div class="col-xl-3 anim-in" style="--d:410ms"><div class="pf-card hoverable h-100 d-flex flex-column"><div class="pf-card-title"><span class="dot" style="background:#22c55e"></span>نرخ تکمیل مطالعه</div><div id="ch-ring" class="my-auto"></div>' +
      '<div class="row g-2 mt-2" id="mini-row"></div></div></div>' +
      '</div>' +
      (st.continueReading.length ?
        '<h5 class="mt-4 mb-3 anim-in" style="--d:460ms">' + U.icon('bookOpen', 18) + ' ادامهٔ مطالعه</h5><div class="row g-3" id="continue-row"></div>' : '') +
      '<div class="row g-3 mt-1">' +
      '<div class="col-lg-7 anim-in" style="--d:520ms"><div class="pf-card h-100"><div class="pf-card-title"><span class="dot" style="background:#8b5cf6"></span>مقالات اخیرِ قابل دسترسی<a class="btn btn-soft btn-sm ms-auto" href="/Articles">همه ' + U.icon('chevL', 13) + '</a></div><div id="recent-list"></div></div></div>' +
      '<div class="col-lg-5 anim-in" style="--d:590ms"><div class="pf-card h-100"><div class="pf-card-title"><span class="dot" style="background:#ec4899"></span>فعالیت‌های اخیر شما</div><div class="pf-feed" id="feed"></div>' +
      (st.commentsOnMine.length ? '<div class="pf-divider"></div><div class="pf-card-title mb-2"><span class="dot" style="background:#14b8a6"></span>نظرات تازه روی مقالات شما</div><div id="mine-comments"></div>' : '') +
      '</div></div>' +
      '</div>';

    /* stat cards */
    var cards = [
      { label: 'کتابخانهٔ من', value: st.library.total, icon: 'book', grad: 'grad-indigo', href: '/Library' },
      { label: 'در حال مطالعه', value: st.library.reading, icon: 'bookOpen', grad: 'grad-sky', href: '/Library?status=1' },
      { label: 'تکمیل‌شده', value: st.library.completed, icon: 'checkCircle', grad: 'grad-green', href: '/Library?status=2' },
      { label: 'مقالات ثبت‌شدهٔ من', value: st.myArticles, icon: 'file', grad: 'grad-pink', href: '/Articles/Mine' },
    ];
    document.getElementById('stat-row').innerHTML = cards.map(function (c, i) {
      return '<div class="col-6 col-xl-3 anim-in" style="--d:' + (i * 90) + 'ms">' +
        '<a href="' + c.href + '" class="pf-card stat-card ' + c.grad + ' d-block h-100">' +
        '<div class="d-flex justify-content-between align-items-start"><div>' +
        '<div class="stat-value" data-count="' + c.value + '">۰</div><div class="stat-label">' + c.label + '</div></div>' +
        '<span class="stat-icon">' + U.icon(c.icon, 22) + '</span></div>' +
        '</a></div>';
    }).join('');
    el.querySelectorAll('[data-count]').forEach(function (v) { U.countUp(v, +v.dataset.count); });

    /* donut — rounded spaced style */
    C.donut(document.getElementById('ch-status'), {
      series: [st.library.toRead, st.library.reading, st.library.completed],
      labels: ['در صف مطالعه', 'در حال مطالعه', 'تکمیل‌شده'],
      colors: ['#F59E0B', '#0EA5E9', '#22C55E'],
      
      centerSub: 'مجموع',
      onSliceClick: function (idx) { location.href = '/Library?status=' + idx; },
    });

    /* activity area */
    C.line(document.getElementById('ch-activity'), {
      labels: st.activitySeries.map(function (d) { return d.label; }),
      series: [{ name: 'رخدادها', values: st.activitySeries.map(function (d) { return d.value; }), color: '#6366F1' }],
      height: 252,
    });

    C.donut(document.getElementById('ch-ring'), {
      series:[st.library.completed,st.library.total-st.library.completed],
      labels:['تکمیل‌شده','باقی‌مانده'],colors:['#22c55e','#6366f1'],
      centerTitle:U.fa((completion*100).toFixed(1))+'٪',centerSub:'نرخ تکمیل'
    });
    document.getElementById('mini-row').innerHTML = [
      { v: st.received, l: 'اشتراکی با من', href: '/SharedArticles', c: '#ec4899' },
      { v: st.notes, l: 'یادداشت‌ها', href: '/Study', c: '#f59e0b' },
      { v: st.summaries, l: 'خلاصه‌ها', href: '/Study', c: '#8b5cf6' },
      { v: st.trash, l: 'سطل بازیافت', href: '/Articles/Mine?tab=trash', c: '#ef4444' },
    ].map(function (m) {
      return '<div class="col-6"><a class="mini-stat d-block" href="' + m.href + '"><div class="v" style="color:' + m.c + '">' + U.fa(m.v) + '</div><div class="l">' + m.l + '</div></a></div>';
    }).join('');

    /* continue reading */
    var cont = document.getElementById('continue-row');
    if (cont) cont.innerHTML = st.continueReading.map(function (x, i) {
      var a = x.article;
      return '<div class="col-md-6 col-xl-3 anim-in" style="--d:' + (480 + i * 70) + 'ms">' +
        '<div class="pf-card hoverable article-card h-100" style="--ac:' + U.catColor(a.categoryId) + '">' +
        U.catChip(a.categoryId) +
        '<a class="title-link mt-2" href="/Articles/Details?id=' + a.id + '">' + U.esc(a.title) + '</a>' +
        '<div class="article-meta mt-2">' + U.icon('clock', 13) + ' شروع: ' + J.format(x.entry.startedAt, 'full') + '</div>' +
        '<div class="d-flex gap-2 mt-3">' +
        '<a class="btn btn-sky btn-sm flex-fill" href="/Study?article=' + a.id + '">' + U.icon('note', 14) + ' فضای مطالعه</a>' +
        '<a class="btn btn-soft btn-sm" href="/Articles/Details?id=' + a.id + '">' + U.icon('eye', 14) + '</a>' +
        '</div></div></div>';
    }).join('');

    /* recent articles */
    document.getElementById('recent-list').innerHTML = st.recent.length ? st.recent.map(function (a) {
      var entry = S.getEntry(user.id, a.id);
      return '<div class="pf-feed-item">' +
        '<span class="pf-feed-icon" style="background:' + U.catColor(a.categoryId) + '">' + U.icon('file', 17) + '</span>' +
        '<div class="flex-grow-1"><a class="fw-bold d-block" style="font-size:.88rem;color:var(--pf-text)" href="/Articles/Details?id=' + a.id + '">' + U.esc(a.title) + '</a>' +
        '<div class="article-meta mt-1"><span>' + U.esc(a.authors.slice(0, 2).join('، ')) + '</span><span>' + U.fa(a.publicationYear) + '</span>' +
        (a.ownerId === user.id ? '<span class="chip">مالک: شما</span>' : '<span class="chip">اشتراکی</span>') +
        (entry ? U.statusBadge(entry.readingStatus) : '') + '</div></div>' +
        '<span class="pf-feed-time text-nowrap">' + J.timeAgo(a.createdAt) + '</span></div>';
    }).join('') : '<div class="empty-state"><h6>مقاله‌ای قابل دسترسی نیست</h6><a class="btn btn-pf btn-sm mt-2" href="/Articles/Mine?new=1">اولین مقاله را ثبت کنید</a></div>';

    /* activity feed */
    document.getElementById('feed').innerHTML = st.myLogs.length ? st.myLogs.map(function (l) {
      var m = actionMeta(l.action);
      return '<div class="pf-feed-item"><span class="pf-feed-icon" style="background:' + m[2] + '">' + U.icon(m[1], 16) + '</span>' +
        '<div class="flex-grow-1"><div class="pf-feed-text">' + m[0] + '</div>' +
        '<div class="pf-feed-time">' + J.format(l.occurredAt, 'datetime') + ' · ' + J.timeAgo(l.occurredAt) + '</div></div></div>';
    }).join('') : '<div class="empty-state"><h6>هنوز فعالیتی ثبت نشده</h6></div>';

    var mc = document.getElementById('mine-comments');
    if (mc) mc.innerHTML = st.commentsOnMine.map(function (c) {
      var author = S.byId('users', c.userId);
      var a = S.byId('articles', c.articleId);
      return '<div class="pf-feed-item">' + U.avatar(author) +
        '<div class="flex-grow-1"><div class="pf-feed-text"><b>' + U.esc(S.userFullName(author)) + '</b> روی <a href="/Articles/Details?id=' + a.id + '">' + U.esc(a.title.slice(0, 42)) + '…</a><br>' + U.esc(c.content.slice(0, 90)) + '…</div>' +
        '<div class="pf-feed-time">' + J.timeAgo(c.createdAt) + '</div></div></div>';
    }).join('');
  });
})();