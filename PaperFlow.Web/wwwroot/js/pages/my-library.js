/* PaperFlow — کتابخانهٔ شخصی و وضعیت مطالعه */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali, C = window.PFCharts;

  U.page('my-library', function (user) {
    var el = document.getElementById('content');
    var params = new URLSearchParams(location.search);
    var status = params.get('status') !== null && params.get('status') !== '' ? params.get('status') : 'all';

    function render() {
      var lib = S.libraryOf(user.id).filter(function (x) { return !x.article.isDeleted && S.hasAccess(user.id, x.article); });
      var counts = [0, 0, 0];
      lib.forEach(function (x) { counts[x.entry.readingStatus]++; });
      var filtered = status === 'all' ? lib : lib.filter(function (x) { return x.entry.readingStatus === +status; });
      filtered.sort(function (a, b) { return a.entry.updatedAt < b.entry.updatedAt ? 1 : -1; });

      el.innerHTML =
        U.pageHead({
          title: 'کتابخانهٔ من',
          sub: 'مدیریت مقالات انتخاب‌شده برای مطالعه و تغییر وضعیت در سه حالت',
          crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'کتابخانهٔ من' }],
          actions: '<a class="btn btn-pf" href="/Articles">' + U.icon('plus', 16) + ' افزودن مقاله از فهرست</a>',
        }) +
        '<div class="row g-3 mb-3">' +
        '<div class="col-lg-8"><div class="row g-3">' +
        [
          { l: 'کل کتابخانه', v: lib.length, c: '#6366f1', i: 'book', s: 'all' },
          { l: 'در صف مطالعه', v: counts[0], c: '#f59e0b', i: 'clock', s: '0' },
          { l: 'در حال مطالعه', v: counts[1], c: '#0ea5e9', i: 'bookOpen', s: '1' },
          { l: 'تکمیل‌شده', v: counts[2], c: '#22c55e', i: 'checkCircle', s: '2' },
        ].map(function (m, i) {
          return '<div class="col-6 col-md-3 anim-in" style="--d:' + i * 80 + 'ms"><a class="mini-stat d-block' + (status === m.s ? ' border-primary' : '') + '" href="/Library?status=' + (m.s === 'all' ? '' : m.s) + '" style="' + (status === m.s ? 'border-color:' + m.c + ';box-shadow:0 0 0 3px ' + m.c + '22' : '') + '">' +
            '<div style="color:' + m.c + '">' + U.icon(m.i, 20) + '</div><div class="v" style="color:' + m.c + '" data-count="' + m.v + '">۰</div><div class="l">' + m.l + '</div></a></div>';
        }).join('') +
        '<div class="col-12 anim-in" style="--d:340ms"><div class="pf-card"><div class="pf-card-title"><span class="dot" style="background:#22c55e"></span>پیشرفت کلی مطالعه</div>' +
        '<div class="pf-progress" style="height:14px"><div class="pf-progress-bar" id="lib-progress" style="width:0%"></div></div>' +
        '<div class="d-flex justify-content-between mt-2 small-2 text-muted-2"><span>' + U.fa(counts[2]) + ' تکمیل‌شده از ' + U.fa(lib.length) + '</span><span id="lib-pct"></span></div></div></div>' +
        '</div></div>' +
        '<div class="col-lg-4 anim-in" style="--d:200ms"><div class="pf-card h-100"><div class="pf-card-title"><span class="dot" style="background:#f59e0b"></span>ترکیب وضعیت‌ها</div><div id="lib-donut"></div></div></div>' +
        '</div>' +
        '<div class="pf-tabs anim-in" style="--d:380ms">' +
        [['all', 'همه', lib.length], ['0', 'در صف مطالعه', counts[0]], ['1', 'در حال مطالعه', counts[1]], ['2', 'تکمیل‌شده', counts[2]]].map(function (t) {
          return '<button class="pf-tab' + (status === t[0] ? ' active' : '') + '" data-st="' + t[0] + '">' + t[1] + ' <span class="count">' + U.fa(t[2]) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="row g-3" id="lib-list"></div>';

      el.querySelectorAll('[data-count]').forEach(function (v) { U.countUp(v, +v.dataset.count, 800); });
      var pct = lib.length ? Math.round(counts[2] / lib.length * 100) : 0;
      setTimeout(function () {
        var p = document.getElementById('lib-progress');
        if (p) p.style.width = pct + '%';
      }, 150);
      document.getElementById('lib-pct').textContent = U.fa(pct) + '٪ تکمیل';
      C.donut(document.getElementById('lib-donut'), {
        series: counts, labels: ['در صف مطالعه', 'در حال مطالعه', 'تکمیل‌شده'],
        colors: ['#F59E0B', '#0EA5E9', '#22C55E'], 
        centerSub: 'مجموع', onSliceClick: function (i) { status = String(i); render(); },
      });
      el.querySelectorAll('[data-st]').forEach(function (b) {
        b.addEventListener('click', function () { status = b.dataset.st; render(); });
      });

      var holder = document.getElementById('lib-list');
      if (!filtered.length) {
        holder.innerHTML = '<div class="col-12"><div class="pf-card empty-state anim-pop"><h6>' +
          (lib.length ? 'مقاله‌ای با این وضعیت نیست' : 'کتابخانهٔ شما خالی است') + '</h6>' +
          '<p class="small-2">مقالات قابل دسترسی را از فهرست مقالات به کتابخانه اضافه کنید.</p>' +
          '<a class="btn btn-pf btn-sm mt-1" href="/Articles">رفتن به فهرست مقالات</a></div></div>';
        return;
      }
      holder.innerHTML = filtered.map(function (x, i) {
        var a = x.article, e = x.entry;
        return '<div class="col-lg-6 anim-in" style="--d:' + Math.min(i * 60, 360) + 'ms">' +
          '<div class="pf-card hoverable article-card h-100" style="--ac:' + U.catColor(a.categoryId) + '">' +
          '<div class="d-flex flex-wrap gap-2 align-items-center mb-2">' + U.catChip(a.categoryId) + U.statusBadge(e.readingStatus) +
          (a.ownerId === user.id ? '<span class="chip">مالک: شما</span>' : '<span class="chip" style="color:#ec4899">اشتراکی</span>') + '</div>' +
          '<a class="title-link" href="/Articles/Details?id=' + a.id + '">' + U.esc(a.title) + '</a>' +
          '<div class="article-meta mt-2">' + U.esc(a.authors.slice(0, 2).join('، ')) + ' · ' + U.fa(a.publicationYear) + '</div>' +
          '<div class="row g-2 mt-2 small-2 text-muted-2">' +
          '<div class="col-6">' + U.icon('plus', 12) + ' افزودن: ' + J.format(e.createdAt, 'full') + '</div>' +
          '<div class="col-6">' + U.icon('bookOpen', 12) + ' شروع: ' + (e.startedAt ? J.format(e.startedAt, 'full') : '—') + '</div>' +
          '<div class="col-6">' + U.icon('checkCircle', 12) + ' تکمیل: ' + (e.completedAt ? J.format(e.completedAt, 'full') : '—') + '</div>' +
          '<div class="col-6">' + U.icon('clock', 12) + ' آخرین تغییر: ' + J.timeAgo(e.updatedAt) + '</div></div>' +
          '<div class="d-flex flex-wrap gap-2 mt-3 align-items-center">' +
          '<select class="form-select form-select-sm" style="max-width:170px" data-status="' + a.id + '">' +
          [0, 1, 2].map(function (s) { return '<option value="' + s + '"' + (e.readingStatus === s ? ' selected' : '') + '>' + U.STATUS_LABEL[s] + '</option>'; }).join('') + '</select>' +
          '<a class="btn btn-amber btn-sm" href="/Study?article=' + a.id + '">' + U.icon('note', 13) + ' فضای مطالعه</a>' +
          '<a class="btn btn-soft btn-sm" href="/Articles/Details?id=' + a.id + '">' + U.icon('eye', 13) + '</a>' +
          '<button class="btn btn-soft-danger btn-sm ms-auto" data-remove="' + a.id + '">' + U.icon('trash', 13) + ' حذف</button>' +
          '</div></div></div>';
      }).join('');

      holder.querySelectorAll('[data-status]').forEach(function (sel) {
        sel.addEventListener('change', function () {
          var r = S.setReadingStatus(user.id, sel.dataset.status, sel.value);
          if (U.toastResult(r, r.ok && r.data.changed ? 'وضعیت به «' + U.STATUS_LABEL[+sel.value] + '» تغییر کرد (زمان‌ها مطابق جدول ۶ ثبت شد).' : 'وضعیت فعلی حفظ شد.')) render();
        });
      });
      holder.querySelectorAll('[data-remove]').forEach(function (b) {
        b.addEventListener('click', function () {
          U.confirm({
            title: 'حذف از کتابخانه', type: 'danger', confirmText: 'حذف از کتابخانه',
            message: 'با حذف از کتابخانه، <b>وضعیت مطالعه و تاریخ‌های شروع/تکمیل از بین می‌روند</b>.',
            hint: 'خلاصه، یادداشت‌ها و ضمیمه‌های شخصی شما حفظ می‌شوند. افزودن مجدد، وضعیت را به «در صف مطالعه» بازمی‌گرداند.',
          }).then(function (yes) {
            if (!yes) return;
            if (U.toastResult(S.removeFromLibrary(user.id, b.dataset.remove), 'مقاله از کتابخانه حذف شد؛ اطلاعات شخصی حفظ شد.')) render();
          });
        });
      });
    }
    render();
  });
})();