/* PaperFlow — آرشیو شخصی مشتق‌شده از اطلاعات حفظ‌شده */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;
  U.page('archive', function (user) {
    var el = document.getElementById('content'), q = '';
    function render() {
      var rows = S.archiveOf(user.id).filter(function (x) {
        return !q || x.article.title.toLowerCase().indexOf(q.toLowerCase()) !== -1;
      });
      el.innerHTML = U.pageHead({ title: 'آرشیو شخصی', sub: 'اطلاعات شخصی مقالاتی که دیگر به آن‌ها دسترسی فعال ندارید', crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'آرشیو شخصی' }] }) +
        '<div class="pf-card mb-3"><div class="row g-2 align-items-center"><div class="col-md-8"><input id="archive-search" class="form-control" placeholder="جست‌وجوی عنوان…" value="' + U.esc(q) + '"></div><div class="col-md-4 small-2 text-muted-2">' + U.fa(rows.length) + ' مقاله در آرشیو</div></div></div>' +
        '<div class="row g-3">' + (rows.length ? rows.map(function (x, i) {
          var a = x.article, p = x.personal;
          return '<div class="col-lg-6 anim-in" style="--d:' + Math.min(i * 40, 280) + 'ms"><div class="pf-card h-100"><div class="d-flex gap-2 align-items-center mb-2"><span class="badge text-bg-secondary">بدون دسترسی فعال</span></div>' +
            '<h5 class="mb-2" style="line-height:1.8">' + U.esc(a.title) + '</h5>' + (p.entry ? U.statusBadge(p.entry.readingStatus) : '') + '' +
            '<div class="d-flex flex-wrap gap-2 mt-3"><span class="chip">' + U.icon('fileText', 13) + ' ' + U.fa(p.summaries) + ' خلاصه</span><span class="chip">' + U.icon('note', 13) + ' ' + U.fa(p.notes) + ' یادداشت</span><span class="chip">' + U.icon('paperclip', 13) + ' ' + U.fa(S.attachmentsOf(user.id, (S.getSummary(user.id, a.id) || {}).id || '').length) + ' ضمیمه</span></div>' +
            '<div class="d-flex justify-content-end mt-3"><a class="btn btn-amber btn-sm" href="/Study?article=' + a.id + '">' + U.icon('note', 14) + ' مدیریت اطلاعات شخصی</a></div></div></div>';
        }).join('') : '<div class="col-12"><div class="pf-card empty-state"><h6>آرشیو شما خالی است</h6><p class="small-2">در صورت قطع دسترسی به مقاله‌ای که برای آن خلاصه یا یادداشت دارید، اطلاعات شخصی آن در این بخش باقی می‌ماند.</p></div></div>') + '</div>';
      el.querySelector('#archive-search').addEventListener('input', function () { q = this.value; var pos = this.selectionStart; render(); var inp = el.querySelector('#archive-search'); inp.focus(); inp.setSelectionRange(pos, pos); });
    }
    render();
  });
})();
