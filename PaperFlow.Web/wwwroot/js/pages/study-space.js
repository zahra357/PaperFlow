/* PaperFlow — فضای مطالعه: خلاصه، یادداشت و ضمیمه‌های شخصی */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;
  U.page('study-space', function (user) {
    var el = document.getElementById('content');
    var selectedId = new URLSearchParams(location.search).get('article') || '';
    var activeTab='read', dispose=null;
    function release(){ if(dispose) dispose(); dispose=null; }
    window.addEventListener('pagehide',release);
    window.addEventListener('pageshow',function(e){if(e.persisted) render();});
    function articleChoices() {
      var map = {};
      S.accessibleArticles(user.id).forEach(function (a) { map[a.id] = a; });
      S.raw().summaries.filter(function (x) { return x.userId === user.id; }).forEach(function (x) { var a = S.byId('articles', x.articleId); if (a) map[a.id] = a; });
      S.raw().notes.filter(function (x) { return x.userId === user.id; }).forEach(function (x) { var a = S.byId('articles', x.articleId); if (a) map[a.id] = a; });
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return Date.parse(a.createdAt)-Date.parse(b.createdAt); });
    }
    function render() {
      release();
      var choices = articleChoices();
      if (!choices.some(function (a) { return a.id === selectedId; })) selectedId = choices[0] ? choices[0].id : '';
      var article = selectedId ? S.byId('articles', selectedId) : null;
      var canCreate = article && S.hasAccess(user.id, article);
      el.innerHTML = U.pageHead({ title: 'فضای مطالعه', sub: 'مطالعهٔ مقاله، یادداشت‌های شخصی و خلاصه', crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'فضای مطالعه' }] }) +
        '<section class="pf-card mb-3"><div class="d-flex align-items-center gap-2 flex-wrap mb-2"><strong class="flex-grow-1" id="book-title" dir="auto">' +
        U.esc(article ? article.title : 'قفسهٔ مقالات') + '</strong>' +
        (canCreate ? '<a class="btn btn-soft btn-sm" href="/Articles/Details?id=' + article.id + '">' + U.icon('external',14) + ' مشاهده مقاله</a>' : '') +
        '</div><div class="shelf" role="group" aria-label="قفسهٔ مقالات">' +
        choices.map(function(a,i) {
          var title = U.esc(a.title + (a.isDeleted ? ' — حذف‌شده' : ''));
          return '<button class="spine" type="button" style="--cover:'+U.catColor(a.categoryId)+'" data-book="'+a.id+'" aria-pressed="'+(a.id===selectedId)+'" aria-label="'+title+'" title="'+title+'"><span>'+U.fa(i+1)+'</span></button>';
        }).join('') + '</div></section>' +

        '<div class="study-tabs" role="tablist" aria-label="فضای مطالعه">'+
        '<button id="tab-read" role="tab" aria-controls="panel-read">'+U.icon('bookOpen',20)+' مطالعه</button>'+
        '<button id="tab-summary" role="tab" aria-controls="panel-summary">'+U.icon('file',20)+' خلاصه</button></div>'+
        '<div class="study-grid" id="panel-read" role="tabpanel" aria-labelledby="tab-read">'+
        '<section class="pf-card reader-card">'+
        (canCreate && /^https?:\/\//i.test(article.sourceUrl||'') ? '<a class="btn btn-soft btn-sm mb-2" href="'+U.esc(article.sourceUrl)+'" target="_blank" rel="noopener noreferrer">'+U.icon('external',15)+' باز کردن لینک منبع</a>' : '')+
        '<div id="reading-file"></div></section>'+
        '<section class="pf-card study-notes"><h2 class="pf-card-title">'+U.icon('note',18)+' یادداشت‌های من <span id="note-count" class="count-pill"></span></h2>'+
        (!article ? '' : (canCreate ? '<form id="note-form" class="mb-3"><textarea class="form-control" name="content" rows="3" placeholder="یادداشت جدید…" required></textarea><div class="d-flex justify-content-end mt-2"><button class="btn btn-pf btn-sm" type="submit">' + U.icon('plus', 14) + ' افزودن یادداشت</button></div></form>' : '<div class="alert alert-warning small-2">دسترسی مقاله قطع شده است؛ یادداشت‌های قبلی قابل مدیریت هستند.</div>') )+
        '<div id="note-list"></div></section></div>'+
        '<div class="study-grid" id="panel-summary" role="tabpanel" aria-labelledby="tab-summary" hidden></div>';

      var reading=el.querySelector('#panel-read'), writing=el.querySelector('#panel-summary');
      var tabs=el.querySelectorAll('[role="tab"]');
      function selectTab(name){
        activeTab=name;
        tabs.forEach(function(btn){
          var on=btn.id==='tab-'+name;
          btn.classList.toggle('active',on);
          btn.setAttribute('aria-selected',String(on));
          btn.tabIndex=on?0:-1;
        });
        reading.hidden=name!=='read';
        writing.hidden=!reading.hidden;
        if(!reading.hidden && !dispose) dispose=window.PFReader.mount(el.querySelector('#reading-file'),article);
      }
      tabs.forEach(function(btn,i){
        btn.onclick=function(){selectTab(i?'summary':'read');};
        btn.onkeydown=function(e){
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
          e.preventDefault();
          var next=tabs[e.key==='Home'?0:e.key==='End'?1:1-i];next.focus();next.click();
        };
      });
      selectTab(activeTab);
      var shelf = el.querySelector('.shelf'), caption = el.querySelector('#book-title');
      var current = shelf.querySelector('[aria-pressed="true"]');
      if (current) {
        caption.textContent = current.title;
        shelf.scrollLeft = current.offsetLeft - (shelf.clientWidth-current.offsetWidth)/2;
        shelf.querySelectorAll('button').forEach(function(book) {
          book.onmouseenter = book.onfocus = function(){ caption.textContent = book.title; };
          book.onmouseleave = book.onblur = function(){ caption.textContent = current.title; };
          book.onclick = function(){
            if (selectedId === book.dataset.book) return;
            selectedId = book.dataset.book;
            history.replaceState(null, '', '/Study?article='+encodeURIComponent(selectedId));
            render();
            el.querySelector('.spine[aria-pressed="true"]').focus({preventScroll:true});
          };
        });
      }

      if(!article){
        writing.innerHTML='<div class="pf-card empty-state">ابتدا یک مقاله انتخاب کنید.</div>';
        return;
      }
      var nf=el.querySelector('#note-form');
      if(nf)nf.onsubmit=function(e){
        e.preventDefault();
        var result=S.addNote(user.id,article.id,nf.elements.content.value);
        if(U.showFormResult(nf,result,'یادداشت ثبت شد.')){nf.reset();renderNotes();}
      };
      function renderNotes(){
        var notes=S.notesOf(user.id,article.id);
        el.querySelector('#note-count').textContent=U.fa(notes.length);
        var list=el.querySelector('#note-list');
        list.innerHTML=notes.length ? notes.map(function(n){
          return '<article class="note-item"><time datetime="'+U.esc(n.createdAt)+'">'+U.icon('calendar',14)+' '+J.format(n.createdAt,'datetime')+'</time>'+
            '<p dir="auto">'+U.esc(n.content)+'</p><div class="note-actions">'+
            '<button class="btn btn-soft btn-sm" data-edit-note="'+n.id+'">ویرایش</button>'+
            '<button class="btn btn-soft-danger btn-sm" data-delete-note="'+n.id+'">حذف</button></div></article>';
        }).join(''):'<p class="empty-state small-2 py-4">هنوز یادداشتی ثبت نکرده‌اید.</p>';
      el.querySelectorAll('[data-edit-note]').forEach(function (b) { b.addEventListener('click', function () { var n = S.byId('notes', b.dataset.editNote); if (!n) return; var md = U.modal({ title: 'ویرایش یادداشت', body: '<form id="edit-note-form"><textarea class="form-control" name="content" rows="5" required>' + U.esc(n.content) + '</textarea></form>', footer: '<button class="btn btn-soft" data-bs-dismiss="modal">انصراف</button><button class="btn btn-pf" id="save-note">ذخیره</button>', onShown: function (wrap) { wrap.querySelector('#save-note').addEventListener('click', function () { var form = wrap.querySelector('#edit-note-form'); var r = S.updateNote(user.id, n.id, U.readForm(form).content); if (U.toastResult(r, 'یادداشت ویرایش شد.')) { md.close(); renderNotes(); } }); } }); }); });
      el.querySelectorAll('[data-delete-note]').forEach(function (b) { b.addEventListener('click', function () { U.confirm({ title: 'حذف یادداشت', type: 'danger', confirmText: 'حذف', message: 'این یادداشت برای همیشه حذف می‌شود.' }).then(function (yes) { if (yes && U.toastResult(S.deleteNote(user.id, b.dataset.deleteNote), 'یادداشت حذف شد.')) renderNotes(); }); }); });

      }
      function renderSummary(){
        var summary=S.getSummary(user.id,article.id);
        writing.innerHTML='<section class="pf-card"><h2 class="pf-card-title">'+U.icon('file',18)+' خلاصهٔ شخصی</h2>'+
        (canCreate ? '' : '<div class="alert alert-warning small-2">دسترسی به مقاله قطع شده است. خلاصه قبلی قابل ویرایش یا حذف است، اما ایجاد خلاصه جدید امکان‌پذیر نیست.</div>') +
        '<form id="summary-form"><textarea class="form-control" name="content" rows="16" dir="auto" aria-label="خلاصهٔ شخصی" placeholder="برداشت‌ها و نکات اصلی مقاله را بنویسید…" ' + (!summary && !canCreate ? 'disabled' : '') + '>' + U.esc(summary ? summary.content : '') + '</textarea><div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3"><span class="form-text">' + (summary ? 'آخرین ویرایش: ' + J.format(summary.updatedAt,'datetime') : 'برای هر مقاله یک خلاصه شخصی نگهداری می‌شود.') + '</span><div class="d-flex gap-2">' + (summary ? '<button class="btn btn-soft-danger btn-sm" type="button" id="delete-summary">حذف خلاصه</button>' : '') + '<button class="btn btn-pf btn-sm" type="submit" ' + (!summary && !canCreate ? 'disabled' : '') + '>' + U.icon('save', 14) + ' ' + (summary ? 'ذخیره تغییرات' : 'ثبت خلاصه') + '</button></div></div></form></section><section class="pf-card" id="study-files"></section>';
      var sf = el.querySelector('#summary-form');
      if (sf) sf.addEventListener('submit', function (ev) { ev.preventDefault(); var r = S.saveSummary(user.id, article.id, U.readForm(sf).content); if (U.showFormResult(sf, r, 'خلاصه ذخیره شد.')) renderSummary(); });
      var ds = el.querySelector('#delete-summary');
      if (ds) ds.addEventListener('click', function () { U.confirm({ title: 'حذف خلاصه', type: 'danger', confirmText: 'حذف', message: 'با حذف خلاصه، ضمیمه‌های متصل به آن نیز حذف می‌شوند. یادداشت‌های مستقل باقی می‌مانند.' }).then(function (yes) { if (yes && U.toastResult(S.deleteSummary(user.id, article.id), 'خلاصه و ضمیمه‌های آن حذف شدند.')) renderSummary(); }); });

        function renderFiles(){
          var attachments=summary ? S.attachmentsOf(user.id,summary.id) : [];
          var holder=el.querySelector('#study-files');
          holder.innerHTML='<h2 class="pf-card-title">'+U.icon('clip',18)+' فایل‌های ضمیمه <span class="count-pill">'+U.fa(attachments.length)+'</span></h2>'+
        (summary ? '<form id="attachment-form" class="upload-box"><div class="flex-grow-1"><label class="form-label">افزودن فایل PDF</label><input class="form-control" type="file" name="file" accept="application/pdf,.pdf" required></div><button class="btn btn-sky" type="submit">' + U.icon('plus', 14) + ' بارگذاری</button></form>' : '<p class="text-muted-2 small-2">برای افزودن ضمیمه، ابتدا خلاصه مقاله را ثبت کنید.</p>') +
        (attachments.length ? '<div class="d-flex flex-column gap-2">' + attachments.map(function (x) { return '<div class="study-attachment"><span class="pf-feed-icon" style="background:#fff1f2;color:#e11d48">' + U.icon('file', 18) + '</span><div class="flex-grow-1"><b>' + U.esc(x.file ? x.file.originalName : 'فایل ناموجود') + '</b><div class="small-2 text-muted-2">' + (x.file ? U.fmtBytes(x.file.sizeBytes) : '') + ' · ' + J.format(x.attachment.createdAt,'datetime') + '</div></div><div class="d-flex gap-1"><button class="btn btn-soft btn-sm" data-download-attachment="' + x.attachment.id + '">دریافت</button><button class="btn btn-soft-danger btn-sm" data-delete-attachment="' + x.attachment.id + '">حذف</button></div></div>'; }).join('') + '</div>' : '<div class="empty-state py-3"><p class="small-2 mb-0">ضمیمه‌ای ثبت نشده است.</p></div>') +
        '<p class="form-text mt-3 mb-0">PDF تا ۲۰ مگابایت · فقط مشخصات ضمیمه ذخیره می‌شود.</p>';
      var af = el.querySelector('#attachment-form');
      if (af) af.addEventListener('submit', function (ev) { ev.preventDefault(); var f = af.elements.file.files[0]; if (!f) return; var r = S.addAttachment(user.id, summary.id, { name: f.name, type: f.type, size: f.size }); if (U.toastResult(r, 'اطلاعات ضمیمه ثبت شد.')) renderFiles(); });
      el.querySelectorAll('[data-download-attachment]').forEach(function (b) { b.addEventListener('click', function () { var x = attachments.find(function (z) { return z.attachment.id === b.dataset.downloadAttachment; }); if (x && x.file) U.mockPdfDownload(x.file.originalName, ['PaperFlow — Attachment', 'Article: ' + article.title, 'File: ' + x.file.originalName]); }); });
      el.querySelectorAll('[data-delete-attachment]').forEach(function (b) { b.addEventListener('click', function () { U.confirm({ title: 'حذف ضمیمه', type: 'danger', confirmText: 'حذف', message: 'ضمیمه انتخاب‌شده حذف می‌شود.' }).then(function (yes) { if (yes && U.toastResult(S.deleteAttachment(user.id, b.dataset.deleteAttachment), 'ضمیمه حذف شد.')) renderFiles(); }); }); });

        }
        renderFiles();
      }
      renderNotes();
      renderSummary();
    }
    render();
  });
})();
