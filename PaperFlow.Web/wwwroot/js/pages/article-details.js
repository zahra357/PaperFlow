/* PaperFlow — جزئیات مقاله: اطلاعات، PDF، نظرات و مدیریت اشتراک */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;

  U.page('article-details', function (user) {
    var el = document.getElementById('content');
    var id = new URLSearchParams(location.search).get('id');
    var article = id ? S.byId('articles', id) : null;

    if (!article || !S.hasAccess(user.id, article)) {
      var personal = article && (S.getSummary(user.id, article.id) || S.notesOf(user.id, article.id).length);
      el.innerHTML = U.pageHead({ title: 'دسترسی به مقاله', crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'جزئیات مقاله' }] }) +
        '<div class="pf-card empty-state anim-pop">' +
        '<h6>' + (!article ? 'مقاله یافت نشد' : article.isDeleted ? 'این مقاله توسط مالک حذف شده است' : 'دسترسی معتبر به این مقاله ندارید') + '</h6>' +
        '<p class="small-2">' + (!article ? 'شناسهٔ مقاله نامعتبر است.' : 'فقط مالک و دریافت‌کنندهٔ اشتراک فعال به مقاله دسترسی دارند.') + '</p>' +
        '<div class="d-flex gap-2 justify-content-center flex-wrap">' +
        '<a class="btn btn-pf btn-sm" href="/Articles">بازگشت به فهرست مقالات</a>' +
        (personal ? '<a class="btn btn-amber btn-sm" href="/Archive">اطلاعات شخصی شما در آرشیو محفوظ است</a>' : '') +
        '</div></div>';
      return;
    }

    function render() {
      article = S.byId('articles', id);
      var mine = article.ownerId === user.id;
      var lvl = S.accessLevel(user.id, article);
      var entry = S.getEntry(user.id, article.id);
      var owner = S.byId('users', article.ownerId);
      var commentsRes = S.commentsOf(user.id, article.id);
      var comments = commentsRes.ok ? commentsRes.data : [];
      var summary = S.getSummary(user.id, article.id);
      var notes = S.notesOf(user.id, article.id);

      el.innerHTML =
        U.pageHead({
          title: 'جزئیات مقاله',
          crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'مقالات', href: '/Articles' },
          ...(mine ? [{ label: 'مقالات من', href: '/Articles/Mine' }] : [{ label: 'اشتراکی با من', href: '/SharedArticles' }]),
          { label: article.title.slice(0, 40) + '…' }],
          actions: '<a class="btn btn-soft" href="' + (mine ? '/Articles/Mine' : '/SharedArticles') + '">' + U.icon('chevR', 15) + ' بازگشت</a>',
        }) +
        '<div class="row g-3">' +
        '<div class="col-xl-8">' +
        /* main info card */
        '<div class="pf-card anim-in article-card" style="--ac:' + U.catColor(article.categoryId) + '">' +
        '<div class="d-flex flex-wrap gap-2 mb-3">' + U.catChip(article.categoryId) +
        '<span class="chip">' + U.SOURCE_LABEL[article.sourceType] + '</span>' +
        (mine ? '<span class="chip" style="color:#8b5cf6">' + U.icon('star', 12) + ' مالک: شما</span>' : U.permBadge(lvl)) +
        (entry ? U.statusBadge(entry.readingStatus) : '') + '</div>' +
        '<h2 style="font-size:1.35rem;line-height:1.8">' + U.esc(article.title) + '</h2>' +
        '<div class="article-meta my-3">' + U.avatar(owner) + ' <span>مالک: <b>' + U.esc(S.userFullName(owner)) + '</b></span>' +
        '<span>' + U.icon('users', 14) + ' ' + U.esc(article.authors.join('، ')) + '</span>' +
        '<span>' + U.icon('calendar', 14) + ' انتشار: ' + U.fa(article.publicationYear) + '</span></div>' +
        (article.doi ? '<div class="mb-3 d-flex align-items-center gap-2 flex-wrap"><span class="doi-code" id="doi-val">' + U.esc(article.doi) + '</span>' +
          '<button class="btn btn-soft btn-sm" id="copy-doi">' + U.icon('clip', 13) + ' کپی DOI</button>' +
          '<a class="btn btn-soft btn-sm ltr" target="_blank" rel="noopener" href="https://doi.org/' + U.esc(article.doi) + '">' + U.icon('external', 13) + ' doi.org</a></div>' : '') +
        '<h6 class="mt-3 mb-2">' + U.icon('file', 16) + ' چکیده</h6>' +
        '<p style="line-height:2.2;font-size:.92rem" class="text-muted-2">' + U.esc(article.abstract) + '</p>' +
        '<div class="d-flex flex-wrap gap-1 my-3">' + article.keywords.map(function (k) { return '<span class="chip">#' + U.esc(k) + '</span>'; }).join('') + '</div>' +
        '<div class="pf-divider"></div>' +
        '<div class="d-flex flex-wrap gap-2">' +
        (article.pdfFileId ? '<button class="btn btn-pink" id="dl-pdf">' + U.icon('download', 16) + ' دریافت PDF (' + U.fmtBytes(S.fileOf(article.pdfFileId).sizeBytes) + ')</button>' : '') +
        (article.sourceUrl ? '<a class="btn btn-sky" target="_blank" rel="noopener" href="' + U.esc(article.sourceUrl) + '">' + U.icon('external', 16) + ' لینک منبع</a>' : '') +
        (!entry
          ? '<button class="btn btn-green" id="add-lib">' + U.icon('plus', 16) + ' افزودن به کتابخانه</button>'
          : '<a class="btn btn-soft" href="/Library">' + U.icon('book', 16) + ' در کتابخانهٔ شما</a>') +
        '<a class="btn btn-amber" href="/Study?article=' + article.id + '">' + U.icon('note', 16) + ' فضای مطالعه' +
        (summary || notes.length ? ' <span class="badge text-bg-light">' + U.fa((summary ? 1 : 0) + notes.length) + '</span>' : '') + '</a>' +
        (mine ? '<button class="btn btn-sky" id="edit-art">' + U.icon('edit', 16) + ' ویرایش</button>' +
          '<button class="btn btn-soft-danger" id="del-art">' + U.icon('trash', 16) + ' حذف</button>' : '') +
        '</div></div>' +
        /* comments */
        '<div class="pf-card anim-in mt-3" style="--d:120ms" id="comments-card">' +
        '<div class="pf-card-title"><span class="dot" style="background:#14b8a6"></span>نظرات (' + U.fa(comments.length) + ')' +
        (S.canComment(user.id, article) ? '' : '<span class="form-text ms-auto mb-0">' + U.icon('info', 13) + ' سطح View اجازهٔ ثبت نظر ندارد</span>') + '</div>' +
        (S.canComment(user.id, article) ?
          '<form id="comment-form" class="mb-3"><div class="mb-2"><textarea class="form-control" name="content" rows="2" placeholder="نظر خود را بنویسید…"></textarea></div>' +
          '<button class="btn btn-pf btn-sm" type="submit">' + U.icon('comment', 14) + ' ثبت نظر</button></form>' : '') +
        '<div id="comment-list" class="d-flex flex-column gap-2"></div>' +
        '</div></div>' +
        /* side column */
        '<div class="col-xl-4">' +
        '<div class="pf-card anim-in" style="--d:180ms"><div class="pf-card-title"><span class="dot" style="background:#0ea5e9"></span>شناسنامهٔ مقاله</div>' +
        '<div class="kv"><span class="k">تاریخ ثبت</span><span class="v">' + J.format(article.createdAt, 'datetime') + '</span></div>' +
        '<div class="kv"><span class="k">آخرین ویرایش</span><span class="v">' + J.format(article.updatedAt, 'datetime') + '</span></div>' +
        '<div class="kv"><span class="k">نوع منبع</span><span class="v">' + U.sourceKindLabel(article) + '</span></div>' +
        (article.pdfFileId ? '<div class="kv"><span class="k">نام فایل</span><span class="v ltr small-2">' + U.esc(S.fileName(article.pdfFileId)) + '</span></div>' : '') +
        '<div class="kv"><span class="k">دسته‌بندی</span><span class="v">' + U.esc(S.byId('categories', article.categoryId).name) + '</span></div>' +
        '<div class="kv"><span class="k">وضعیت شما</span><span class="v">' + (entry ? U.STATUS_LABEL[entry.readingStatus] : 'خارج از کتابخانه') + '</span></div>' +
        (entry ? '<div class="mt-3"><label class="form-label small-2">تغییر وضعیت مطالعه</label><select class="form-select" id="status-sel">' +
          [0, 1, 2].map(function (s) { return '<option value="' + s + '"' + (entry.readingStatus === s ? ' selected' : '') + '>' + U.STATUS_LABEL[s] + '</option>'; }).join('') + '</select></div>' : '') +
        '</div>' +
        (mine ? '<div class="pf-card anim-in mt-3" style="--d:260ms" id="share-card"></div>' : '') +
        '</div></div>';

      wire();
      if (mine) renderShares();

      function wire() {
        var cp = document.getElementById('copy-doi');
        if (cp) cp.addEventListener('click', function () {
          navigator.clipboard && navigator.clipboard.writeText(article.doi);
          U.toast('info', 'DOI در کلیپ‌بورد کپی شد.');
        });
        var dl = document.getElementById('dl-pdf');
        if (dl) dl.addEventListener('click', async function () {
          try { window.PFArticlePDF.download(article,await window.PFArticlePDF.read(article)); }
          catch(e){ U.toast('error',U.esc(e.message)); }
        });
        var al = document.getElementById('add-lib');
        if (al) al.addEventListener('click', function () {
          if (U.toastResult(S.addToLibrary(user.id, article.id), 'به کتابخانه اضافه شد (در صف مطالعه).')) render();
        });
        var ss = document.getElementById('status-sel');
        if (ss) ss.addEventListener('change', function () {
          var r = S.setReadingStatus(user.id, article.id, this.value);
          if (U.toastResult(r, r.ok && r.data.changed ? 'وضعیت مطالعه به «' + U.STATUS_LABEL[+this.value] + '» تغییر کرد.' : 'وضعیت فعلی حفظ شد (تغییری ثبت نشد).')) render();
        });
        var ed = document.getElementById('edit-art');
        if (ed) ed.addEventListener('click', function () { window.PFArticleForm.open(user, article, render); });
        var del = document.getElementById('del-art');
        if (del) del.addEventListener('click', function () {
          var activeShares = S.sharesOfArticle(article.id).filter(function (x) { return !x.share.revokedAt; }).length;
          U.confirm({
            title: 'حذف مقاله', type: 'danger', confirmText: 'حذف مقاله',
            message: 'مقاله به سطل بازیافت منتقل می‌شود.' + (activeShares ? ' <b>' + U.fa(activeShares) + ' اشتراک فعال نیز لغو خواهد شد.</b>' : ''),
            hint: 'خلاصه‌ها و یادداشت‌های شخصی کاربران حذف نمی‌شوند؛ بازیابی از «مقالات من ← سطل بازیافت» ممکن است.',
          }).then(function (yes) {
            if (!yes) return;
            var r = S.softDeleteArticle(user.id, article.id);
            if (U.toastResult(r, 'مقاله حذف شد' + (r.ok && r.data.revokedShares ? ' و ' + U.fa(r.data.revokedShares) + ' اشتراک لغو شد' : '') + '.')) {
              location.href = '/Articles/Mine?tab=trash';
            }
          });
        });
        var cf = document.getElementById('comment-form');
        if (cf) cf.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var data = U.readForm(cf);
          var r = S.addComment(user.id, article.id, data.content);
          if (U.showFormResult(cf, r, 'نظر شما ثبت شد.')) render();
        });
        renderComments();
      }

      function renderComments() {
        var holder = document.getElementById('comment-list');
        if (!comments.length) {
          holder.innerHTML = '<div class="empty-state py-4"><h6>هنوز نظری ثبت نشده</h6></div>';
          return;
        }
        holder.innerHTML = comments.map(function (x) {
          var c = x.comment, a = x.author;
          var canEdit = c.userId === user.id;
          var canDelete = c.userId === user.id || mine;
          return '<div class="comment-card">' + U.avatar(a) +
            '<div class="flex-grow-1"><div class="d-flex flex-wrap gap-2 align-items-center">' +
            '<b style="font-size:.86rem">' + U.esc(S.userFullName(a)) + '</b>' +
            (a.id === article.ownerId ? '<span class="chip" style="color:#8b5cf6">مالک مقاله</span>' : '') +
            (a.id === user.id ? '<span class="chip" style="color:#0ea5e9">شما</span>' : '') +
            '<span class="pf-feed-time ms-auto">' + J.timeAgo(c.createdAt) + (c.updatedAt !== c.createdAt ? ' · ویرایش‌شده' : '') + '</span></div>' +
            '<div class="mt-1" style="font-size:.86rem;line-height:2">' + U.esc(c.content) + '</div>' +
            (canEdit || canDelete ? '<div class="d-flex gap-2 mt-2">' +
              (canEdit ? '<button class="btn btn-soft btn-sm" data-edit-c="' + c.id + '">' + U.icon('edit', 13) + ' ویرایش</button>' : '') +
              (canDelete ? '<button class="btn btn-soft-danger btn-sm" data-del-c="' + c.id + '">' + U.icon('trash', 13) + ' حذف</button>' : '') +
              '</div>' : '') +
            '</div></div>';
        }).join('');
        holder.querySelectorAll('[data-edit-c]').forEach(function (b) {
          b.addEventListener('click', function () {
            var c = S.byId('comments', b.dataset.editC);
            var md = U.modal({
              title: U.icon('edit', 16) + ' ویرایش نظر',
              body: '<form id="ec-form"><textarea class="form-control" name="content" rows="3">' + U.esc(c.content) + '</textarea></form>',
              footer: '<button class="btn btn-soft" data-bs-dismiss="modal">انصراف</button><button class="btn btn-sky" id="ec-save">ذخیره</button>',
            });
            md.el.querySelector('#ec-save').addEventListener('click', function () {
              var f = md.el.querySelector('#ec-form');
              var r = S.updateComment(user.id, c.id, U.readForm(f).content);
              if (U.showFormResult(f, r, 'نظر ویرایش شد.')) { md.close(); render(); }
            });
          });
        });
        holder.querySelectorAll('[data-del-c]').forEach(function (b) {
          b.addEventListener('click', function () {
            U.confirm({ title: 'حذف نظر', type: 'danger', confirmText: 'حذف', message: 'این نظر حذف شود؟' + (mine && S.byId('comments', b.dataset.delC).userId !== user.id ? ' (شما مالک مقاله هستید)' : '') })
              .then(function (yes) {
                if (!yes) return;
                if (U.toastResult(S.deleteComment(user.id, b.dataset.delC), 'نظر حذف شد.')) render();
              });
          });
        });
      }

      function renderShares() {
        var holder = document.getElementById('share-card');
        var shares = S.sharesOfArticle(article.id);
        var active = shares.filter(function (x) { return !x.share.revokedAt; });
        var history = shares.filter(function (x) { return x.share.revokedAt; });
        var REASON = { ByOwner: 'لغو توسط مالک', LeftByRecipient: 'ترک دریافت‌کننده', ArticleDeleted: 'حذف مقاله' };
        holder.innerHTML =
          '<div class="pf-card-title"><span class="dot" style="background:#ec4899"></span>اشتراک‌گذاری</div>' +
          '<form id="share-form">' +
          '<div class="mb-2"><label class="form-label small-2">ایمیل دریافت‌کننده</label>' +
          '<input class="form-control" name="recipientEmail" dir="ltr" type="email" required autocomplete="off" placeholder="name@example.com"></div>' +
          '<div class="mb-2"><label class="form-label small-2">سطح دسترسی</label>' +
          '<div class="d-flex gap-3"><div class="form-check"><input class="form-check-input" type="radio" name="permission" id="p-view" value="View" checked><label class="form-check-label small-2" for="p-view">' + U.icon('eye', 13) + ' View — مشاهده</label></div>' +
          '<div class="form-check"><input class="form-check-input" type="radio" name="permission" id="p-comment" value="Comment"><label class="form-check-label small-2" for="p-comment">' + U.icon('comment', 13) + ' Comment — نظردهی</label></div></div></div>' +
          '<button class="btn btn-pink btn-sm w-100" type="submit">' + U.icon('share', 14) + ' ایجاد اشتراک</button>' +
          '<div class="form-text mt-2">تغییر سطح دسترسی = لغو اشتراک قبلی + اشتراک جدید.</div>' +
          '</form>' +
          '<div class="pf-divider"></div>' +
          '<div class="small-2 fw-bold mb-2">اشتراک‌های فعال (' + U.fa(active.length) + ')</div>' +
          (active.length ? active.map(function (x) {
            return '<div class="pf-feed-item">' + U.avatar(x.recipient) +
              '<div class="flex-grow-1"><div class="small-2 fw-bold">' + U.esc(S.userFullName(x.recipient)) + '</div>' +
              '<div class="d-flex gap-1 mt-1">' + U.permBadge(x.share.permission) + '</div>' +
              '<div class="pf-feed-time">' + J.format(x.share.createdAt, 'full') + '</div></div>' +
              '<button class="btn btn-soft-danger btn-sm" data-revoke="' + x.share.id + '">لغو</button></div>';
          }).join('') : '<div class="text-muted-2 small-2">اشتراک فعالی وجود ندارد.</div>') +
          (history.length ? '<div class="pf-divider"></div><div class="small-2 fw-bold mb-2 text-muted-2">تاریخچه (' + U.fa(history.length) + ')</div>' +
            history.slice(0, 5).map(function (x) {
              return '<div class="pf-feed-item" style="opacity:.65"><div class="flex-grow-1 small-2">' + U.avatar(x.recipient) + ' ' + U.esc(S.userFullName(x.recipient)) +
                ' · ' + REASON[x.share.revokeReason] + '<div class="pf-feed-time">' + J.format(x.share.revokedAt, 'full') + '</div></div></div>';
            }).join('') : '');
        holder.querySelector('#share-form').addEventListener('submit', function (ev) {
          ev.preventDefault();
          var f = this;
          var data = U.readForm(f);
          var permission = f.querySelector('[name="permission"]:checked').value;
          var r = S.shareByEmail(user.id, article.id, data.recipientEmail, permission);
          if (U.showFormResult(f, r, 'اشتراک با سطح ' + permission + ' ایجاد شد.')) renderShares();
        });
        holder.querySelectorAll('[data-revoke]').forEach(function (b) {
          b.addEventListener('click', function () {
            U.confirm({
              title: 'لغو اشتراک', type: 'danger', confirmText: 'لغو اشتراک',
              message: 'دسترسی دریافت‌کننده فوراً قطع می‌شود؛ اطلاعات شخصی او (خلاصه/یادداشت) حفظ می‌شود.',
            }).then(function (yes) {
              if (!yes) return;
              if (U.toastResult(S.revokeShare(user.id, b.dataset.revoke), 'اشتراک لغو شد.')) renderShares();
            });
          });
        });
      }
    }
    render();
  });
})();