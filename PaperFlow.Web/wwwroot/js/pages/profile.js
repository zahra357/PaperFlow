/* PaperFlow — پروفایل و مدیریت حساب */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;

  U.page('profile', function (user) {
    var el = document.getElementById('content');
    function render() {
      var fresh = S.byId('users', user.id) || user;
      el.innerHTML = U.pageHead({
        title: 'پروفایل من', sub: 'مشاهده و مدیریت اطلاعات حساب کاربری',
        crumb: [{ label: 'داشبورد', href: '/Dashboard' }, { label: 'پروفایل' }]
      }) +
      '<section id="portrait-editor" class="pf-card mb-3"></section>' +
      '<div class="row g-3">' +
      '<div class="col-lg-5"><section class="pf-card h-100 anim-in"><div class="d-flex align-items-center gap-3 mb-4">' +
      U.avatar(fresh) + '<div><h5 class="mb-1">' + U.esc(S.userFullName(fresh)) + '</h5><div class="d-flex gap-2 profile-badges align-items-center">' + U.roleBadge(fresh.role) + (fresh.isActive ? '<span class="badge text-bg-success">فعال</span>' : '<span class="badge text-bg-secondary">غیرفعال</span>') + '</div></div></div>' +
      '<div class="kv"><span class="k">ایمیل</span><span class="v ltr">' + U.esc(fresh.email) + '</span></div>' +
      '<div class="kv"><span class="k">تاریخ عضویت</span><span class="v">' + J.format(fresh.createdAt, 'datetime') + '</span></div>' +
      '<div class="kv"><span class="k">آخرین ورود</span><span class="v">' + (fresh.lastLoginAt ? J.format(fresh.lastLoginAt, 'datetime') : 'ثبت نشده') + '</span></div>' +
      '</section></div>' +
      '<div class="col-lg-7"><section class="pf-card anim-in" style="--d:100ms"><div class="pf-card-title"><span class="dot" style="background:#6366f1"></span>اطلاعات شخصی</div>' +
      '<form id="profile-form" novalidate><div class="row g-3">' +
      '<div class="col-md-6"><label class="form-label">نام</label><input class="form-control" name="firstName" value="' + U.esc(fresh.firstName) + '" required></div>' +
      '<div class="col-md-6"><label class="form-label">نام خانوادگی</label><input class="form-control" name="lastName" value="' + U.esc(fresh.lastName) + '" required></div>' +
      '<div class="col-12"><label class="form-label">ایمیل</label><input class="form-control ltr" type="email" name="email" value="' + U.esc(fresh.email) + '" required></div>' +
      '</div><div class="d-flex justify-content-end mt-3"><button class="btn btn-pf" type="submit">' + U.icon('save', 15) + ' ذخیره تغییرات</button></div></form></section>' +
      '<section class="pf-card mt-3 anim-in" style="--d:180ms"><div class="pf-card-title"><span class="dot" style="background:#f59e0b"></span>تغییر رمز عبور</div>' +
      '<form id="password-form" novalidate><div class="row g-3">' +
      '<div class="col-12"><label class="form-label">رمز عبور فعلی</label><input class="form-control" type="password" name="current" autocomplete="current-password" required></div>' +
      '<div class="col-md-6"><label class="form-label">رمز عبور جدید</label><input class="form-control" type="password" name="next" autocomplete="new-password" required><div class="form-text">رمز عبور جدید را وارد و تکرار آن را تأیید کنید.</div></div>' +
      '<div class="col-md-6"><label class="form-label">تکرار رمز جدید</label><input class="form-control" type="password" name="confirm" autocomplete="new-password" required></div>' +
      '</div><div class="d-flex justify-content-end mt-3"><button class="btn btn-amber" type="submit">' + U.icon('lock', 15) + ' تغییر رمز عبور</button></div></form>' +
      '</section></div></div>';
      window.PFPortrait.mount(document.getElementById('portrait-editor'),fresh);

      el.querySelector('#profile-form').addEventListener('submit', function (ev) {
        ev.preventDefault(); var form = ev.currentTarget;
        var r = S.updateProfile(user.id, U.readForm(form));
        if (U.showFormResult(form, r, 'اطلاعات حساب به‌روزرسانی شد.')) { user = S.byId('users', user.id); render(); }
      });
      el.querySelector('#password-form').addEventListener('submit', function (ev) {
        ev.preventDefault(); var form = ev.currentTarget, d = U.readForm(form);
        var r = S.changePassword(user.id, d.current, d.next, d.confirm);
        if (U.showFormResult(form, r, 'درخواست تغییر رمز عبور ثبت شد.')) { form.reset(); }
      });
    }
    render();
  });
})();
