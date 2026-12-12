/* PaperFlow — پنل مدیریت کاربران، دسته‌بندی‌ها و گزارش‌ها */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;
  U.page('admin', function (user) {
    var el = document.getElementById('content'), tab = 'overview', userQ = '', categoryQ = '';
    var renderReports = window.PFAdminReports(el);
    function tableEmpty(text, cols) { return '<tr><td colspan="' + cols + '" class="text-center text-muted-2 py-4">' + text + '</td></tr>'; }
    function render() {
      var users = S.raw().users, cats = S.raw().categories, activeUsers = users.filter(function (x) { return x.isActive; }).length;
      el.innerHTML = U.pageHead({ title: 'پنل مدیریت', sub: 'مدیریت کاربران، دسته‌بندی‌ها و گزارش‌های آماری سامانه', crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'پنل مدیریت' }] }) +
        '<div class="row g-3 mb-3"><div class="col-6 col-xl-3"><div class="mini-stat"><div class="l">کل کاربران</div><div class="v">' + U.fa(users.length) + '</div></div></div><div class="col-6 col-xl-3"><div class="mini-stat"><div class="l">کاربران فعال</div><div class="v" style="color:#16a34a">' + U.fa(activeUsers) + '</div></div></div><div class="col-6 col-xl-3"><div class="mini-stat"><div class="l">مقالات فعال</div><div class="v">' + U.fa(S.raw().articles.filter(function (a) { return !a.isDeleted; }).length) + '</div></div></div><div class="col-6 col-xl-3"><div class="mini-stat"><div class="l">دسته‌بندی‌ها</div><div class="v">' + U.fa(cats.length) + '</div></div></div></div>' +
        '<div class="pf-tabs mb-3"><button class="pf-tab' + (tab === 'overview' ? ' active' : '') + '" data-tab="overview">نمای کلی</button><button class="pf-tab' + (tab === 'users' ? ' active' : '') + '" data-tab="users">مدیریت کاربران</button><button class="pf-tab' + (tab === 'categories' ? ' active' : '') + '" data-tab="categories">دسته‌بندی‌ها</button><button class="pf-tab' + (tab === 'reports' ? ' active' : '') + '" data-tab="reports">گزارش‌ها</button></div><div id="admin-panel-body"></div>';
      el.querySelectorAll('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.tab; render(); }); });
      if (tab === 'overview') renderOverview();
      if (tab === 'users') renderUsers();
      if (tab === 'categories') renderCategories();
      if (tab === 'reports') renderReports();
    }
    function renderOverview() {
      var body = el.querySelector('#admin-panel-body');
      var logs = S.logsPage({ page: 1, pageSize: 10 }).data.items;
      var links = [
        ['users','users','مدیریت کاربران','نقش‌ها و وضعیت حساب‌ها','#6366f1'],
        ['categories','layers','دسته‌بندی‌ها','ایجاد و ویرایش دسته‌بندی‌ها','#0d9488'],
        ['reports','chart','گزارش‌های مدیریتی','آمار و روند فعالیت‌ها','#db6b28']
      ];
      var actions = {
        'Article.Create':'ثبت مقاله','Article.Update':'ویرایش مقاله','Article.Delete':'حذف مقاله','Article.Restore':'بازیابی مقاله',
        'Reading.StatusChange':'تغییر وضعیت مطالعه','Library.Add':'افزودن به کتابخانه','Library.Remove':'حذف از کتابخانه',
        'Share.Create':'اشتراک‌گذاری مقاله','Share.Revoke':'لغو اشتراک','Share.Leave':'ترک اشتراک',
        'User.Login':'ورود به حساب','User.Logout':'خروج از حساب','User.Register':'ثبت‌نام','User.ProfileUpdate':'ویرایش پروفایل',
        'User.PasswordChange':'تغییر رمز عبور','User.PasswordResetRequest':'درخواست بازیابی رمز',
        'Admin.UserStatusChange':'تغییر وضعیت حساب','Admin.UserRoleChange':'تغییر نقش کاربر',
        'Admin.CategoryCreate':'ایجاد دسته‌بندی','Admin.CategoryUpdate':'ویرایش دسته‌بندی','Admin.CategoryDelete':'حذف دسته‌بندی',
        'Attachment.Upload':'افزودن ضمیمه','Attachment.Delete':'حذف ضمیمه'
      };
      [['Note','یادداشت'],['Summary','خلاصه'],['Comment','نظر']].forEach(function(pair){
        actions[pair[0]+'.Create']='ثبت '+pair[1];
        actions[pair[0]+'.Update']='ویرایش '+pair[1];
        actions[pair[0]+'.Delete']='حذف '+pair[1];
      });
      body.innerHTML='<section class="pf-card mb-3"><h2 class="pf-card-title">'+U.icon('zap',18)+' دسترسی سریع</h2><div class="admin-links">'+
        links.map(function(x){
          return '<button class="admin-link" style="--accent:'+x[4]+'" data-goto="'+x[0]+'"><span>'+U.icon(x[1],22)+'</span><span><b>'+x[2]+'</b><small>'+x[3]+'</small></span>'+U.icon('chevL',17)+'</button>';
        }).join('')+'</div></section><section class="pf-card"><h2 class="pf-card-title">'+U.icon('activity',18)+' آخرین رخدادها</h2>'+
        (logs.length ? logs.map(function(x){
          return '<div class="pf-feed-item">'+U.avatar(x.user)+'<div class="event-label"><b>'+U.esc(S.userFullName(x.user))+'</b><span>'+U.esc(actions[x.log.action]||x.log.action)+'</span></div><span class="pf-feed-time">'+J.timeAgo(x.log.occurredAt)+'</span></div>';
        }).join('') : '<div class="empty-state">رخدادی ثبت نشده است.</div>')+'</section>';
      body.querySelectorAll('[data-goto]').forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.goto; render(); }); });
    }
    function renderUsers() {
      var body = el.querySelector('#admin-panel-body');
      var rows = S.raw().users.filter(function (u) { return !userQ || (S.userFullName(u) + ' ' + u.email).toLowerCase().indexOf(userQ.toLowerCase()) !== -1; });
      body.innerHTML = '<section class="pf-card"><div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3"><div class="pf-card-title mb-0"><span class="dot" style="background:#0ea5e9"></span>فهرست کاربران (' + U.fa(rows.length) + ')</div><input id="user-search" class="form-control" style="max-width:320px" placeholder="جست‌وجوی نام یا ایمیل…" value="' + U.esc(userQ) + '"></div><div class="table-responsive"><table class="table align-middle"><thead><tr><th>کاربر</th><th>نقش</th><th>وضعیت</th><th>تاریخ عضویت</th><th>عملیات</th></tr></thead><tbody>' + (rows.length ? rows.map(function (u) { var self = u.id === user.id; return '<tr><td><div class="d-flex align-items-center gap-2">' + U.avatar(u) + '<div><b>' + U.esc(S.userFullName(u)) + '</b><div class="small-2 text-muted-2 ltr">' + U.esc(u.email) + '</div></div></div></td><td><select class="form-select form-select-sm" style="min-width:105px" data-role="' + u.id + '" ' + (self ? 'disabled' : '') + '><option value="User"' + (u.role === 'User' ? ' selected' : '') + '>User</option><option value="Admin"' + (u.role === 'Admin' ? ' selected' : '') + '>Admin</option></select></td><td>' + (u.isActive ? '<span class="badge text-bg-success">فعال</span>' : '<span class="badge text-bg-secondary">غیرفعال</span>') + '</td><td class="small-2">' + J.format(u.createdAt, 'full') + '</td><td><button class="btn btn-sm ' + (u.isActive ? 'btn-soft-danger' : 'btn-soft') + '" data-active="' + u.id + '" ' + (self ? 'disabled' : '') + '>' + (u.isActive ? 'غیرفعال‌سازی' : 'فعال‌سازی') + '</button></td></tr>'; }).join('') : tableEmpty('کاربری یافت نشد.', 5)) + '</tbody></table></div><p class="form-text mb-0">حساب مدیر جاری از تغییر نقش یا غیرفعال‌سازی محافظت شده است.</p></section>';
      body.querySelector('#user-search').addEventListener('input', function () { userQ = this.value; var pos = this.selectionStart; renderUsers(); var i = body.querySelector('#user-search'); i.focus(); i.setSelectionRange(pos, pos); });
      body.querySelectorAll('[data-role]').forEach(function (s) { s.addEventListener('change', function () { var r = S.setUserRole(user.id, s.dataset.role, s.value); if (U.toastResult(r, 'نقش کاربر تغییر کرد.')) render(); else renderUsers(); }); });
      body.querySelectorAll('[data-active]').forEach(function (b) { b.addEventListener('click', function () { var target = S.byId('users', b.dataset.active), next = !target.isActive; U.confirm({ title: next ? 'فعال‌سازی حساب' : 'غیرفعال‌سازی حساب', type: next ? 'info' : 'danger', confirmText: next ? 'فعال‌سازی' : 'غیرفعال‌سازی', message: next ? 'حساب این کاربر فعال می‌شود.' : 'کاربر دیگر قادر به ورود نخواهد بود؛ اطلاعات و مقالات او حذف نمی‌شوند.' }).then(function (yes) { if (yes && U.toastResult(S.setUserActive(user.id, target.id, next), next ? 'حساب فعال شد.' : 'حساب غیرفعال شد.')) render(); }); }); });
    }
    function categoryModal(category) {
      var md = U.modal({ title: category ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید', body: '<form id="category-form"><div class="mb-3"><label class="form-label">نام دسته‌بندی</label><input class="form-control" name="name" required maxlength="80" value="' + U.esc(category ? category.name : '') + '"></div><div><label class="form-label">توضیحات</label><textarea class="form-control" name="description" rows="3">' + U.esc(category ? category.description || '' : '') + '</textarea></div></form>', footer: '<button class="btn btn-soft" data-bs-dismiss="modal">انصراف</button><button class="btn btn-pf" id="save-category">ذخیره</button>', onShown: function (wrap) { var form = wrap.querySelector('#category-form'); wrap.querySelector('#save-category').addEventListener('click', function () { var r = S.saveCategory(user.id, category ? category.id : null, U.readForm(form)); if (U.showFormResult(form, r, 'دسته‌بندی ذخیره شد.')) { md.close(); render(); } }); } });
    }
    function renderCategories() {
      var body = el.querySelector('#admin-panel-body');
      var rows = S.raw().categories.filter(function (c) { return !categoryQ || (c.name + ' ' + (c.description || '')).toLowerCase().indexOf(categoryQ.toLowerCase()) !== -1; });
      body.innerHTML = '<section class="pf-card"><div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3"><div class="pf-card-title mb-0"><span class="dot" style="background:#8b5cf6"></span>دسته‌بندی‌ها</div><button class="btn btn-pf btn-sm" id="new-category">' + U.icon('plus', 14) + ' دسته‌بندی جدید</button></div><input id="category-search" class="form-control mb-3" style="max-width:360px" placeholder="جست‌وجوی دسته‌بندی…" value="' + U.esc(categoryQ) + '"><div class="table-responsive"><table class="table align-middle"><thead><tr><th>نام</th><th>توضیحات</th><th>مقالات</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>' + (rows.length ? rows.map(function (c) { var count = S.categoryCounts()[c.id] || 0; return '<tr><td><b>' + '<span class="category-swatch" aria-hidden="true" style="background:'+U.catColor(c.id)+'"></span>'+ U.esc(c.name) + '</b></td><td class="small-2 text-muted-2">' + U.esc(c.description || '—') + '</td><td>' + U.fa(count) + '</td><td>' + (c.isActive ? '<span class="badge text-bg-success">فعال</span>' : '<span class="badge text-bg-secondary">غیرفعال</span>') + '</td><td><div class="d-flex gap-1 flex-wrap"><button class="btn btn-soft btn-sm" data-edit-cat="' + c.id + '">ویرایش</button><button class="btn btn-soft btn-sm" data-toggle-cat="' + c.id + '">' + (c.isActive ? 'غیرفعال‌سازی' : 'فعال‌سازی') + '</button><button class="btn btn-soft-danger btn-sm" data-del-cat="' + c.id + '" ' + (count ? 'disabled title="دارای مقاله وابسته"' : '') + '>حذف</button></div></td></tr>'; }).join('') : tableEmpty('دسته‌بندی‌ای یافت نشد.', 5)) + '</tbody></table></div><p class="form-text mb-0">دسته‌بندی غیرفعال برای مقاله جدید قابل انتخاب نیست؛ حذف دسته‌بندی دارای مقاله وابسته مجاز نیست.</p></section>';
      body.querySelector('#new-category').addEventListener('click', function () { categoryModal(null); });
      body.querySelector('#category-search').addEventListener('input', function () { categoryQ = this.value; var pos = this.selectionStart; renderCategories(); var i = body.querySelector('#category-search'); i.focus(); i.setSelectionRange(pos, pos); });
      body.querySelectorAll('[data-edit-cat]').forEach(function (b) { b.addEventListener('click', function () { categoryModal(S.byId('categories', b.dataset.editCat)); }); });
      body.querySelectorAll('[data-toggle-cat]').forEach(function (b) { b.addEventListener('click', function () { var c = S.byId('categories', b.dataset.toggleCat); var r = S.setCategoryActive(user.id, c.id, !c.isActive); if (U.toastResult(r, 'وضعیت دسته‌بندی تغییر کرد.')) render(); }); });
      body.querySelectorAll('[data-del-cat]').forEach(function (b) { b.addEventListener('click', function () { U.confirm({ title: 'حذف دسته‌بندی', type: 'danger', confirmText: 'حذف', message: 'دسته‌بندی انتخاب‌شده حذف می‌شود.' }).then(function (yes) { if (yes && U.toastResult(S.deleteCategory(user.id, b.dataset.delCat), 'دسته‌بندی حذف شد.')) render(); }); }); });
    }
    render();
  });
})();
