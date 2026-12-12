/* PaperFlow — صفحهٔ ثبت‌نام / ورود / بازیابی رمز */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI, J = window.PFJalali;

  U.page('auth', function () {
    var root = document.getElementById('auth-root');
    root.innerHTML =
      '<div class="auth-body">' +
      '<section class="auth-hero">' +
      '<span class="auth-blob" style="width:340px;height:340px;background:#fff;top:-90px;left:-70px"></span>' +
      '<span class="auth-blob" style="width:200px;height:200px;background:#22d3ee;bottom:60px;left:40%;animation-delay:1.2s"></span>' +
      '<span class="auth-blob" style="width:130px;height:130px;background:#f472b6;top:24%;left:12%;animation-delay:2s"></span>' +
      '<div class="anim-in" style="--d:80ms"><span class="pf-brand-logo mb-4" style="width:56px;height:56px;font-size:1.5rem">' + U.icon('layers', 28) + '</span>' +
      '<h1>جریانِ کاغذها،<br>در مسیرِ پژوهش شما</h1>' +
      '<p class="mt-3">PaperFlow بستری یکپارچه برای ثبت و سازمان‌دهی مقالات علمی، پیگیری وضعیت مطالعه، ثبت خلاصه و یادداشت خصوصی و همکاری کنترل‌شده با دیگر پژوهشگران است.</p></div>' +
      '<div class="mt-4">' +
      [
        ['book', 'کتابخانهٔ شخصی', 'وضعیت مطالعه در سه حالت: در صف، در حال مطالعه و تکمیل‌شده'],
        ['note', 'فضای مطالعهٔ خصوصی', 'خلاصه، یادداشت و ضمیمه — فقط برای چشمان شما'],
        ['share', 'اشتراک‌گذاری کنترل‌شده', 'دو سطح دسترسی View و Comment با امکان لغو'],
        ['pie', 'گزارش‌های مدیریتی', 'چهار گزارش آماری با نمودارهای تعاملی و تقویم شمسی'],
      ].map(function (f, i) {
        return '<div class="auth-feature anim-in" style="--d:' + (200 + i * 110) + 'ms"><span class="fi">' + U.icon(f[0], 26) + '</span><div><b>' + f[1] + '</b><div class="small-2" style="opacity:.85">' + f[2] + '</div></div></div>';
      }).join('') + '</div>' +
      '</section>' +
      '<section class="auth-panel">' +
      '<button class="pf-icon-btn" id="auth-theme" style="position:absolute;top:18px;left:18px" title="تغییر تم">' + U.icon(U.currentTheme() === 'dark' ? 'sun' : 'moon', 18) + '</button>' +
      '<div class="auth-card anim-pop">' +
      '<div class="text-center mb-4"><a class="pf-brand justify-content-center" href="/"><span class="pf-brand-logo">' + U.icon('layers', 20) + '</span><span>Paper<b>Flow</b></span></a>' +
      '<div class="text-muted-2 small-2 mt-2">' + J.format(new Date(), 'long') + '</div></div>' +
      '<div class="pf-card" style="padding:26px">' +
      '<div class="auth-tabs" role="tablist">' +
      '<button class="active" data-tab="login">ورود</button>' +
      '<button data-tab="register">ثبت‌نام</button>' +
      '<button data-tab="recover">بازیابی رمز</button>' +
      '</div>' +
      '<div id="auth-forms"></div>' +
      '</div>' +
      '</div></section></div>';

    document.getElementById('auth-theme').addEventListener('click', function () { U.toggleTheme(this); });

    var forms = document.getElementById('auth-forms');
    var V = 'class="form-control"';
    var templates = {
      login:
        '<form id="f-login" novalidate>' +
        '<div class="mb-3"><label class="form-label">ایمیل</label><div class="input-group"><span class="input-group-text">' + U.icon('mail', 16) + '</span>' +
        '<input ' + V + ' name="email" type="email" placeholder="you@example.com" dir="ltr" required></div></div>' +
        '<div class="mb-3"><label class="form-label">رمز عبور</label><div class="input-group"><span class="input-group-text">' + U.icon('lock', 16) + '</span>' +
        '<input ' + V + ' name="password" type="password" placeholder="رمز عبور" dir="ltr" required></div>' +
        '</div>' +
        '<button class="btn btn-pf w-100 py-2 mt-2" type="submit">' + U.icon('logout', 16) + ' ورود به سامانه</button>' +
        '</form>',
      register:
        '<form id="f-register" novalidate>' +
        '<div class="row g-2"><div class="col-6 mb-3"><label class="form-label">نام</label><input ' + V + ' name="firstName" required></div>' +
        '<div class="col-6 mb-3"><label class="form-label">نام خانوادگی</label><input ' + V + ' name="lastName" required></div></div>' +
        '<div class="mb-3"><label class="form-label">ایمیل</label><input ' + V + ' name="email" type="email" dir="ltr" placeholder="you@example.com" required></div>' +
        '<div class="mb-3"><label class="form-label">رمز عبور</label><input ' + V + ' name="password" type="password" dir="ltr" required>' +
        '<div class="form-text">رمز عبور دلخواه خود را وارد کنید.</div></div>' +
        '<div class="mb-3"><label class="form-label">تکرار رمز عبور</label><input ' + V + ' name="confirmPassword" type="password" dir="ltr" required></div>' +
        '<button class="btn btn-green w-100 py-2" type="submit">' + U.icon('plus', 16) + ' ایجاد حساب کاربری</button>' +
        '</form>',
      recover:
        '<form id="f-recover" novalidate>' +
        '<p class="small-2 text-muted-2" style="line-height:2">ایمیل تأییدشدهٔ حساب خود را وارد کنید تا درخواست بازیابی رمز ثبت شود.</p>' +
        '<div class="mb-3"><label class="form-label">ایمیل</label><input ' + V + ' name="email" type="email" dir="ltr" required></div>' +
        '<button class="btn btn-amber w-100 py-2" type="submit">' + U.icon('key', 16) + ' ارسال درخواست بازیابی</button>' +
        '<div id="recover-result" class="mt-3"></div>' +
        '</form>',
    };

    function show(tab) {
      forms.innerHTML = templates[tab];
      root.querySelectorAll('.auth-tabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === tab); });
      var form = forms.querySelector('form');
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var data = U.readForm(form);
        var res;
        if (tab === 'login') {
          res = S.login(data.email, data.password);
          if (U.showFormResult(form, res)) {
            U.toast('success', 'خوش آمدید، ' + U.esc(res.data.firstName) + '! در حال انتقال به داشبورد…');
            setTimeout(function () { location.href = '/Dashboard'; }, 650);
          }
        } else if (tab === 'register') {
          res = S.register(data);
          if (U.showFormResult(form, res)) {
            S.login(data.email, data.password);
            U.toast('success', 'حساب شما با نقش پژوهشگر ایجاد شد. خوش آمدید!');
            setTimeout(function () { location.href = '/Dashboard'; }, 750);
          }
        } else {
          res = S.requestPasswordReset(data.email);
          if (U.showFormResult(form, res)) {
            document.getElementById('recover-result').innerHTML =
              '<div class="alert alert-success small-2" style="border-radius:14px">' + U.icon('checkCircle', 16) +
              ' درخواست بازیابی برای <b class="ltr">' + U.esc(res.data.email) + '</b> ثبت شد. </div>';
          }
        }
      });
    }
    root.querySelectorAll('.auth-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { show(b.dataset.tab); });
    });
    show('login');
  });
})();