/* PaperFlow — مقالات اشتراکی با من */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;
  U.page('shared', function (user) {
    var el = document.getElementById('content'), q = '';
    function render() {
      var rows = S.receivedShares(user.id).filter(function (x) {
        var hay = [x.article.title, x.owner && S.userFullName(x.owner), x.article.authors.join(' ')].join(' ').toLowerCase();
        return !q || hay.indexOf(q.toLowerCase()) !== -1;
      }).sort(function (a, b) { return b.share.createdAt.localeCompare(a.share.createdAt); });
      el.innerHTML = U.pageHead({ title: 'مقالات اشتراکی با من', sub: 'مقالاتی که کاربران دیگر با سطح دسترسی مشخص در اختیار شما قرار داده‌اند', crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'اشتراکی با من' }] }) +
        '<div class="pf-card mb-3"><div class="row g-2 align-items-center"><div class="col-md-8"><input class="form-control" id="share-search" placeholder="جست‌وجو در عنوان، نویسنده یا مالک…" value="' + U.esc(q) + '"></div><div class="col-md-4 text-muted-2 small-2">' + U.fa(rows.length) + ' اشتراک فعال</div></div></div>' +
        '<div class="row g-3" id="shared-list">' + (rows.length ? rows.map(function (x, i) {
          var a = x.article, owner = x.owner;
          return '<div class="col-lg-6 anim-in" style="--d:' + Math.min(i * 45, 300) + 'ms"><article class="pf-card hoverable article-card h-100" style="--ac:' + U.catColor(a.categoryId) + '"><div class="d-flex flex-wrap gap-2 mb-2">' + U.catChip(a.categoryId) + U.permBadge(x.share.permission) + '</div>' +
            '<a class="title-link" href="/Articles/Details?id=' + a.id + '">' + U.esc(a.title) + '</a><div class="article-meta mt-2">' + U.avatar(owner) + '<span>مالک: <b>' + U.esc(S.userFullName(owner)) + '</b></span><span>' + U.fa(a.publicationYear) + '</span></div>' +
            '<p class="abstract mt-2">' + U.esc(a.abstract.slice(0, 190)) + (a.abstract.length > 190 ? '…' : '') + '</p>' +
            '<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3"><span class="small-2 text-muted-2">اشتراک: ' + J.format(x.share.createdAt, 'full') + '</span><div class="d-flex gap-2"><a class="btn btn-pf btn-sm" href="/Articles/Details?id=' + a.id + '">' + U.icon('eye', 14) + ' مشاهده</a>' +
            '<button class="btn btn-soft-danger btn-sm" data-leave="' + x.share.id + '">ترک اشتراک</button></div></div></article></div>';
        }).join('') : '<div class="col-12"><div class="pf-card empty-state"><h6>اشتراک فعالی ندارید</h6><p class="small-2">مقالاتی که با شما به اشتراک گذاشته شوند در این بخش نمایش داده می‌شوند.</p></div></div>') + '</div>';
      el.querySelector('#share-search').addEventListener('input', function () { q = this.value; var pos = this.selectionStart; render(); var inp = el.querySelector('#share-search'); inp.focus(); inp.setSelectionRange(pos, pos); });
      el.querySelectorAll('[data-leave]').forEach(function (b) { b.addEventListener('click', function () {
        U.confirm({ title: 'ترک اشتراک', type: 'danger', confirmText: 'ترک اشتراک', message: 'دسترسی شما به مقاله و نظرات آن قطع می‌شود. خلاصه‌ها و یادداشت‌های شخصی شما حفظ خواهند شد.' }).then(function (yes) {
          if (yes && U.toastResult(S.leaveShare(user.id, b.dataset.leave), 'اشتراک ترک شد.')) render();
        });
      }); });
    }
    render();
  });
})();
