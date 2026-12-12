/* PaperFlow — جست‌وجو و فهرست مقالات */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;

  U.page('articles', function (user) {
    var el = document.getElementById('content');
    var params = new URLSearchParams(location.search);
    var state = {
      q: params.get('q') || '', categoryId: params.get('category') || '', readingStatus: '',
      year: '', sourceType: '', scope: params.get('scope') || 'all', sort: 'newest', page: 1, pageSize: 20,
    };
    var cats = S.raw().categories;
    var years = [...new Set(S.accessibleArticles(user.id).map(function (a) { return a.publicationYear; }))].sort(function (a, b) { return b - a; });

    el.innerHTML =
      U.pageHead({
        title: 'جست‌وجوی مقالات',
        sub: 'جست‌وجو در عنوان، نویسندگان، DOI، چکیده و کلیدواژه‌ها + فیلتر دسته‌بندی و وضعیت مطالعه',
        crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'جست‌وجوی مقالات' }],
        actions: '<a class="btn btn-pf" href="/Articles/Mine?new=1">' + U.icon('plus', 16) + ' ثبت مقاله</a>',
      }) +
      '<div class="pf-card anim-in mb-3" style="--d:80ms">' +
      '<div class="input-group input-group-lg mb-3"><span class="input-group-text">' + U.icon('search', 18) + '</span>' +
      '<input class="form-control" id="q" placeholder="عنوان، نویسنده، DOI، کلیدواژه…" value="' + U.esc(state.q) + '"></div>' +
      '<div class="row g-2">' +
      '<div class="col-6 col-md-4 col-xl-2"><label class="form-label small-2">دسته‌بندی</label><select class="form-select" id="f-cat"><option value="">همه</option>' +
      cats.map(function (c) { return '<option value="' + c.id + '">' + U.esc(c.name) + (c.isActive ? '' : ' (غیرفعال)') + '</option>'; }).join('') + '</select></div>' +
      '<div class="col-6 col-md-4 col-xl-2"><label class="form-label small-2">وضعیت مطالعه</label><select class="form-select" id="f-status"><option value="">همه</option><option value="0">در صف مطالعه</option><option value="1">در حال مطالعه</option><option value="2">تکمیل‌شده</option><option value="-1">خارج از کتابخانه</option></select></div>' +
      '<div class="col-6 col-md-4 col-xl-2"><label class="form-label small-2">سال انتشار (میلادی)</label><select class="form-select" id="f-year"><option value="">همه</option>' +
      years.map(function (y) { return '<option value="' + y + '">' + U.fa(y) + '</option>'; }).join('') + '</select></div>' +
      '<div class="col-6 col-md-4 col-xl-2"><label class="form-label small-2">نوع منبع</label><select class="form-select" id="f-type"><option value="">همه</option>' +
      S.SOURCE_TYPES.map(function (t) { return '<option value="' + t + '">' + U.SOURCE_LABEL[t] + '</option>'; }).join('') + '</select></div>' +
      '<div class="col-6 col-md-4 col-xl-2"><label class="form-label small-2">مرتب‌سازی</label><select class="form-select" id="f-sort"><option value="newest">جدیدترین ثبت</option><option value="oldest">قدیمی‌ترین ثبت</option><option value="year">سال انتشار</option><option value="title">عنوان</option></select></div>' +
      '<div class="col-6 col-md-4 col-xl-2"><label class="form-label small-2">در هر صفحه</label><select class="form-select" id="f-size"><option value="10">۱۰</option><option value="20" selected>۲۰</option><option value="50">۵۰</option></select></div>' +
      '</div>' +
      '<div class="d-flex flex-wrap gap-2 align-items-center mt-3">' +
      '<div class="pf-tabs mb-0" id="scope-tabs">' +
      '<button class="pf-tab active" data-scope="all">همهٔ قابل دسترسی‌ها</button>' +
      '<button class="pf-tab" data-scope="own">مقالات من</button>' +
      '<button class="pf-tab" data-scope="shared">اشتراکی با من</button>' +
      '</div>' +
      '<button class="btn btn-soft btn-sm ms-auto" id="f-reset">' + U.icon('refresh', 14) + ' پاک‌کردن فیلترها</button>' +
      '</div></div>' +
      '<div id="result-info" class="text-muted-2 small-2 mb-2 anim-in" style="--d:140ms"></div>' +
      '<div id="results" class="row g-3"></div>' +
      '<div id="pager"></div>';

    var qInput = document.getElementById('q');
    var debounce;
    qInput.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () { state.q = qInput.value; state.page = 1; render(); }, 260);
    });
    var paintCategory = U.categoryMarker(document.getElementById('f-cat'));
    [['f-cat', 'categoryId'], ['f-status', 'readingStatus'], ['f-year', 'year'], ['f-type', 'sourceType'], ['f-sort', 'sort'], ['f-size', 'pageSize']].forEach(function (p) {
      document.getElementById(p[0]).addEventListener('change', function () {
        state[p[1]] = this.value; state.page = 1; render();
      });
    });
    document.getElementById('scope-tabs').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-scope]');
      if (!b) return;
      state.scope = b.dataset.scope; state.page = 1;
      this.querySelectorAll('.pf-tab').forEach(function (t) { t.classList.toggle('active', t === b); });
      render();
    });
    document.getElementById('f-reset').addEventListener('click', function () {
      state = { q: '', categoryId: '', readingStatus: '', year: '', sourceType: '', scope: 'all', sort: 'newest', page: 1, pageSize: 20 };
      qInput.value = '';
      ['f-cat', 'f-status', 'f-year', 'f-type'].forEach(function (id) { document.getElementById(id).value = ''; });
      paintCategory();
      document.getElementById('f-sort').value = 'newest';
      document.getElementById('f-size').value = '20';
      document.querySelectorAll('#scope-tabs .pf-tab').forEach(function (t) { t.classList.toggle('active', t.dataset.scope === 'all'); });
      render();
    });
    if (state.scope !== 'all') {
      document.querySelectorAll('#scope-tabs .pf-tab').forEach(function (t) { t.classList.toggle('active', t.dataset.scope === state.scope); });
    }

    function render() {
      var res = S.searchArticles(user.id, state).data;
      document.getElementById('result-info').innerHTML =
        U.icon('filter', 13) + ' ' + U.fa(res.total) + ' مقاله یافت شد — فقط مقالاتی که مالک آن‌ها هستید یا اشتراک فعال دارید نمایش داده می‌شود.';
      var holder = document.getElementById('results');
      if (!res.items.length) {
        holder.innerHTML = '<div class="col-12"><div class="pf-card empty-state anim-pop"><h6>نتیجه‌ای مطابق جست‌وجوی شما نیست</h6><p class="small-2">عبارت دیگری را امتحان کنید یا فیلترها را ساده‌تر کنید.</p></div></div>';
      } else {
        holder.innerHTML = res.items.map(function (a, i) { return card(a, i); }).join('');
        holder.querySelectorAll('[data-add-lib]').forEach(function (b) {
          b.addEventListener('click', function () {
            var r = S.addToLibrary(user.id, b.dataset.addLib);
            if (U.toastResult(r, 'به کتابخانهٔ شما اضافه شد (وضعیت: در صف مطالعه).')) render();
          });
        });
      }
      U.pagination(document.getElementById('pager'), res, function (p) { state.page = p; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }

    function card(a, i) {
      var entry = S.getEntry(user.id, a.id);
      var mine = a.ownerId === user.id;
      var lvl = S.accessLevel(user.id, a);
      return '<div class="col-lg-6 anim-in" style="--d:' + Math.min(i * 55, 400) + 'ms">' +
        '<div class="pf-card hoverable article-card h-100" style="--ac:' + U.catColor(a.categoryId) + '">' +
        '<div class="d-flex flex-wrap gap-2 align-items-center mb-2">' + U.catChip(a.categoryId) +
        '<span class="chip">' + U.SOURCE_LABEL[a.sourceType] + '</span>' +
        '<span class="chip">' + U.icon(a.pdfFileId ? 'file' : 'link', 12) + ' ' + U.sourceKindLabel(a) + '</span>' +
        (mine ? '<span class="chip" style="color:#8b5cf6">مالک: شما</span>' : '<span class="chip" style="color:#ec4899">' + (lvl === 'Comment' ? 'اشتراک نظردهی' : 'اشتراک مشاهده') + '</span>') +
        (entry ? U.statusBadge(entry.readingStatus) : '') +
        '</div>' +
        '<a class="title-link" href="/Articles/Details?id=' + a.id + '">' + U.esc(a.title) + '</a>' +
        '<div class="article-meta mt-2">' + U.icon('users', 13) + ' ' + U.esc(a.authors.join('، ')) + ' · ' + U.icon('calendar', 13) + ' ' + U.fa(a.publicationYear) + '</div>' +
        (a.doi ? '<div class="mt-2"><span class="doi-code">' + U.esc(a.doi) + '</span></div>' : '') +
        '<p class="abstract mt-2 mb-2">' + U.esc(a.abstract) + '</p>' +
        '<div class="d-flex flex-wrap gap-1 mb-3">' + a.keywords.map(function (k) { return '<span class="chip">#' + U.esc(k) + '</span>'; }).join('') + '</div>' +
        '<div class="article-actions">' +
        '<a class="btn btn-pf btn-sm" href="/Articles/Details?id=' + a.id + '">' + U.icon('eye', 14) + ' جزئیات</a>' +
        (!entry ? '<button class="btn btn-green btn-sm" data-add-lib="' + a.id + '">' + U.icon('plus', 14) + ' افزودن به کتابخانه</button>' :
          '<a class="btn btn-soft btn-sm" href="/Library">' + U.icon('book', 14) + ' در کتابخانه</a>') +
        '<a class="btn btn-soft btn-sm" href="/Study?article=' + a.id + '">' + U.icon('note', 14) + ' فضای مطالعه</a>' +
        '</div></div></div>';
    }
    render();
  });
})();