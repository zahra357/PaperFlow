/* PaperFlow — مدیریت مقالات شخصی + سطل بازیافت */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;

  U.page('my-articles', function (user) {
    var el = document.getElementById('content');
    var params = new URLSearchParams(location.search);
    var tab = params.get('tab') === 'trash' ? 'trash' : 'active';
    var q = '';

    function counts() {
      var all = S.raw().articles.filter(function (a) { return a.ownerId === user.id; });
      return { active: all.filter(function (a) { return !a.isDeleted; }).length, trash: all.filter(function (a) { return a.isDeleted; }).length };
    }

    function render() {
      var c = counts();
      el.innerHTML =
        U.pageHead({
          title: 'مقالات من',
          sub: 'ثبت، ویرایش، حذف و بازیابی مقالات متعلق به شما',
          crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'مقالات من' }],
          actions: '<button class="btn btn-pf" id="new-article">' + U.icon('plus', 16) + ' ثبت مقالهٔ جدید</button>',
        }) +
        '<div class="pf-tabs anim-in" style="--d:80ms">' +
        '<button class="pf-tab' + (tab === 'active' ? ' active' : '') + '" data-tab="active">' + U.icon('file', 14) + ' مقالات فعال <span class="count">' + U.fa(c.active) + '</span></button>' +
        '<button class="pf-tab' + (tab === 'trash' ? ' active' : '') + '" data-tab="trash">' + U.icon('trash', 14) + ' سطل بازیافت <span class="count">' + U.fa(c.trash) + '</span></button>' +
        '</div>' +
        (tab === 'trash' ? '<div class="alert alert-warning anim-in small-2" style="border-radius:14px;--d:120ms">' + U.icon('info', 15) +
          ' مقالات حذف‌شده اینجا نگهداری می‌شوند. با حذف، اشتراک‌های فعال لغو شده‌اند و با بازیابی فعال نمی‌شوند. در صورت تعارض DOI، بازیابی رد می‌شود.</div>' : '') +
        '<div class="pf-card anim-in mb-3" style="--d:150ms"><div class="input-group"><span class="input-group-text">' + U.icon('search', 16) + '</span>' +
        '<input class="form-control" id="my-q" placeholder="جست‌وجو در مقالات من…" value="' + U.esc(q) + '"></div></div>' +
        '<div class="pf-card anim-in" style="--d:200ms;padding:0" id="table-card"></div>';

      document.getElementById('new-article').addEventListener('click', function () {
        window.PFArticleForm.open(user, null, function (a) {
          U.toast('info', 'برای مشاهدهٔ کامل، به صفحهٔ جزئیات بروید.');
          render();
        });
      });
      el.querySelectorAll('[data-tab]').forEach(function (b) {
        b.addEventListener('click', function () { tab = b.dataset.tab; render(); });
      });
      var qi = document.getElementById('my-q');
      var deb;
      qi.addEventListener('input', function () { clearTimeout(deb); deb = setTimeout(function () { q = qi.value; renderTable(); }, 220); });
      renderTable();
    }

    function renderTable() {
      var list = S.raw().articles.filter(function (a) {
        return a.ownerId === user.id && (tab === 'trash' ? a.isDeleted : !a.isDeleted);
      });
      if (q) {
        var qq = q.toLowerCase();
        list = list.filter(function (a) { return (a.title + ' ' + a.authors.join(' ') + ' ' + (a.doi || '')).toLowerCase().indexOf(qq) !== -1; });
      }
      list.sort(function (a, b) {
        var ka = tab === 'trash' ? a.deletedAt : a.createdAt, kb = tab === 'trash' ? b.deletedAt : b.createdAt;
        return ka < kb ? 1 : -1;
      });
      var holder = document.getElementById('table-card');
      if (!list.length) {
        holder.innerHTML = '<div class="empty-state">' +
          '<h6>' + (tab === 'trash' ? 'سطل بازیافت خالی است' : q ? 'موردی مطابق جست‌وجو نیست' : 'هنوز مقاله‌ای ثبت نکرده‌اید') + '</h6>' +
          (tab === 'active' && !q ? '<button class="btn btn-pf btn-sm mt-2" onclick="document.getElementById(\'new-article\').click()">ثبت اولین مقاله</button>' : '') + '</div>';
        return;
      }
      holder.innerHTML = '<div class="pf-table-wrap" style="border:none"><table class="pf-table"><thead><tr>' +
        '<th>عنوان</th><th>دسته‌بندی</th><th>سال</th><th>منبع</th>' +
        (tab === 'trash' ? '<th>تاریخ حذف (شمسی)</th>' : '<th>تاریخ ثبت (شمسی)</th><th>اشتراک فعال</th>') +
        '<th>عملیات</th></tr></thead><tbody>' +
        list.map(function (a) {
          var activeShares = S.sharesOfArticle(a.id).filter(function (x) { return !x.share.revokedAt; }).length;
          return '<tr>' +
            '<td style="max-width:340px"><a class="fw-bold" style="color:var(--pf-text)" href="/Articles/Details?id=' + a.id + '">' + U.esc(a.title) + '</a>' +
            '<div class="text-muted-2 small-2 mt-1">' + U.esc(a.authors.slice(0, 2).join('، ')) + (a.doi ? ' · <span class="ltr">' + U.esc(a.doi) + '</span>' : '') + '</div></td>' +
            '<td>' + U.catChip(a.categoryId) + '</td>' +
            '<td class="num">' + U.fa(a.publicationYear) + '</td>' +
            '<td><span class="chip">' + U.sourceKindLabel(a) + '</span></td>' +
            (tab === 'trash'
              ? '<td class="num">' + J.format(a.deletedAt, 'full') + '</td>'
              : '<td class="num">' + J.format(a.createdAt, 'full') + '</td>' +
              '<td class="num">' + (activeShares ? '<span class="badge rounded-pill" style="background:#ec4899">' + U.fa(activeShares) + '</span>' : '<span class="text-muted-2">—</span>') + '</td>') +
            '<td><div class="d-flex gap-1 flex-wrap">' +
            (tab === 'trash'
              ? (a.doi ? '' : '<input type="text" required class="form-control form-control-sm" dir="ltr" aria-label="DOI" placeholder="DOI">') + '<button class="btn btn-green btn-sm" data-restore="' + a.id + '">' + U.icon('restore', 13) + ' بازیابی</button>'
              : '<a class="btn btn-soft btn-sm" href="/Articles/Details?id=' + a.id + '">' + U.icon('eye', 13) + '</a>' +
              '<button class="btn btn-sky btn-sm" data-edit="' + a.id + '">' + U.icon('edit', 13) + ' ویرایش</button>' +
              '<button class="btn btn-soft-danger btn-sm" data-del="' + a.id + '">' + U.icon('trash', 13) + '</button>') +
            '</div></td></tr>';
        }).join('') + '</tbody></table></div>';

      holder.querySelectorAll('[data-edit]').forEach(function (b) {
        b.addEventListener('click', function () { window.PFArticleForm.open(user, S.byId('articles', b.dataset.edit), render); });
      });
      holder.querySelectorAll('[data-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var a = S.byId('articles', b.dataset.del);
          var n = S.sharesOfArticle(a.id).filter(function (x) { return !x.share.revokedAt; }).length;
          U.confirm({
            title: 'حذف مقاله', type: 'danger', confirmText: 'حذف',
            message: '«' + U.esc(a.title.slice(0, 60)) + '…» به سطل بازیافت منتقل شود؟' + (n ? '<br><b>' + U.fa(n) + ' اشتراک فعال لغو می‌شود.</b>' : ''),
          }).then(function (yes) {
            if (!yes) return;
            if (U.toastResult(S.softDeleteArticle(user.id, a.id), 'مقاله به سطل بازیافت منتقل شد.')) render();
          });
        });
      });
      holder.querySelectorAll('[data-restore]').forEach(function (b) {
        b.addEventListener('click', function () {
          var r = S.restoreArticle(user.id, b.dataset.restore, b.parentElement.querySelector('input')?.value);
          if (U.toastResult(r, 'مقاله بازیابی شد. اشتراک‌های قبلی فعال نشده‌اند — در صورت نیاز اشتراک جدید بسازید.')) render();
        });
      });
    }

    render();
    if (params.get('new') === '1') {
      window.PFArticleForm.open(user, null, function () { render(); });
    }
  });
})();