(function(global){
  'use strict';
  global.PFAdminReports = function(el){
    const S=global.PFStore, U=global.PFUI, J=global.PFJalali, C=global.PFCharts;
    var today = J.today(), from = J.fromDate(new Date(Date.now() - 29 * 86400000));
    function dateValue(j) { return J.format(J.toDate(j.jy, j.jm, j.jd), 'short'); }
    function renderReports() {
      var body = el.querySelector('#admin-panel-body');
      function dateField(id,label){
        return '<div><label class="form-label" for="'+id+'">'+label+'</label><div class="pf-date-input">'+U.icon('calendar',16)+'<input id="'+id+'" class="form-control" readonly></div></div>';
      }
      body.innerHTML='<section class="pf-card report-range mb-3">'+dateField('report-from','از تاریخ')+dateField('report-to','تا تاریخ')+
        '<button class="btn btn-pf" id="run-reports">'+U.icon('filter',15)+' اعمال بازه</button></section><div id="reports-content"></div>';
      var f = U.jalaliInput(body.querySelector('#report-from'), { value: from }), t = U.jalaliInput(body.querySelector('#report-to'), { value: today });
      body.querySelector('#run-reports').addEventListener('click', function () {
        var a = f.get(), b = t.get();
        if (!a || !b || J.diffDays(a,J.today())<0 || J.diffDays(b,J.today())<0) {
          return U.toast('error','تاریخ‌ها باید معتبر و حداکثر امروز باشند.');
        }
        if (J.diffDays(a,b)<0) return U.toast('error','تاریخ شروع نباید بعد از تاریخ پایان باشد.');
        if (!S.validReportRange(a,b)) return U.toast('error','تاریخ معتبر انتخاب کنید.');
        from = a; today = b; drawReports();
      });
      drawReports();
      function drawReports() {
        var activity = S.reportUserActivity(from,today).data;
        var articles = S.reportArticleStats(from,today).data;
        var reading = S.reportReadingProgress(from,today).data;
        var shares = S.reportCollaboration(from,today).data;
        var content = body.querySelector('#reports-content');
        function section(title, stats, details) {
          return '<section class="pf-card report mb-4"><h2>'+title+'</h2><div class="row g-2">'+
            stats.map(function(item){
              return '<div class="col-6 col-lg"><div class="mini-stat h-100 small">'+item[0]+'<b>'+U.fa(item[1])+'</b></div></div>';
            }).join('')+'</div>'+details+'</section>';
        }
        function plot(id,title,width) {
          return '<div class="col-lg-'+(width||6)+'"><h3>'+title+'</h3><div class="report-plot"><div id="'+id+'"></div></div></div>';
        }
        function columns(id,labels,values,min) {
          var node = document.getElementById(id);
          if (!labels.length) { node.textContent='داده‌ای موجود نیست.'; return; }
          node.style.minWidth = (labels.length*(min||84)+60)+'px';
          node.style.maxWidth = (labels.length*150+60)+'px';
          node.style.marginInline='auto';
          C.bars(node,{labels:labels,values:values,formatter:U.fa,dataLabels:true,compact:true,labelEvery:1,height:250});
        }
        function donut(id,labels,series,colors) {
          C.donut(document.getElementById(id),{series:series,labels:labels,colors:colors,centerSub:'مجموع'});
        }
        function rate(n,total){ return total ? (100*n).toFixed(1)+'٪' : '—'; }
        var rows = activity.rows.map(function(x){
          return '<tr><td>'+U.avatar(x.user)+' '+U.esc(S.userFullName(x.user))+'</td><td>'+(x.user.lastLoginAt ? J.format(x.user.lastLoginAt,'datetime') : '—')+'</td>'+
            [x.events,x.articles,x.comments,x.shares].map(function(v){return '<td>'+U.fa(v)+'</td>';}).join('')+'</tr>';
        }).join('');
        var totalArticles = articles.createdInRange;
        content.innerHTML = '<p class="small text-muted-2">بازهٔ گزارش از '+dateValue(from)+' تا '+dateValue(today)+'</p>'+
          section('۱. فعالیت کاربران',[['کاربران جدید',activity.newUsers],['کاربران فعال',activity.activeUsers],['رخدادها',activity.totalEvents],['ورودها',activity.logins]],
            '<div class="row">'+plot('activity-bars','فعالیت‌ها در بازه',12)+'</div><h3>فعالیت به تفکیک کاربر</h3><div class="table-responsive"><table class="table align-middle"><thead><tr><th>کاربر</th><th>آخرین ورود</th><th>رخدادها</th><th>مقالات</th><th>نظرات</th><th>اشتراک‌ها</th></tr></thead><tbody>'+rows+'</tbody></table></div>')+
          section('۲. آمار مقالات',[['فعال فعلی',articles.activeTotal],['ثبت در بازه',totalArticles],['حذف در بازه',articles.deletedInRange],['فضای مقالات فعال',U.fmtBytes(articles.storageBytes)]],
            '<div class="row g-3">'+plot('source-ring','نوع منبع مقالات فعال')+plot('years-bars','مقالات فعال بر اساس سال انتشار')+plot('category-bars','مقالات فعال به تفکیک دسته‌بندی',12)+'</div>')+
          section('۳. پیشرفت مطالعه',[['ورودی‌های فعال',reading.total],['نرخ تکمیل فعلی',rate(reading.completionRate,reading.total)],['میانگین زمان مطالعه',reading.avgDays===null?'—':reading.avgDays.toFixed(1)+' روز'],['تکمیل در بازه',reading.completedInRange]],
            '<div class="row">'+plot('reading-ring','وضعیت فعلی کتابخانه‌های فعال',12)+'</div>')+
          section('۴. اشتراک‌گذاری و همکاری',[['ایجاد در بازه',shares.created],['فعال فعلی',shares.active],['لغو در بازه',shares.revoked],['نظرات در بازه',shares.comments],['نرخ افزودن به کتابخانه',rate(shares.adoptionRate,shares.pairCount)]],
            '<div class="row g-3">'+plot('reason-bars','علت لغو در بازه')+plot('adoption-ring','افزودن مقالات اشتراکی به کتابخانه')+'</div>');
        columns('activity-bars',['ورود','ثبت مقاله','نظر','اشتراک'],[activity.logins,totalArticles,shares.comments,shares.created]);
        var kinds=articles.sourceKinds;
        donut('source-ring',['PDF','لینک','هر دو'],[kinds.pdf,kinds.link,kinds.both],['#6366f1','#0ea5e9','#14b8a6']);
        var years=Object.keys(articles.byYear).sort();
        columns('years-bars',years.map(U.fa),years.map(function(y){return articles.byYear[y];}),65);
        var ids=Object.keys(articles.byCategory).sort(function(a,b){return articles.byCategory[b]-articles.byCategory[a];});
        var labels=ids.map(function(id){var c=S.byId('categories',id);return c?c.name:'بدون دسته';});
        columns('category-bars',labels,ids.map(function(id){return articles.byCategory[id];}),Math.max(100,...labels.map(function(s){return s.length*6.5;})));
        donut('reading-ring',['در صف مطالعه','در حال مطالعه','تکمیل‌شده'],[reading.toRead,reading.reading,reading.completed],['#f59e0b','#0ea5e9','#22c55e']);
        columns('reason-bars',['لغو مالک','ترک گیرنده','حذف مقاله'],[shares.reasons.ByOwner,shares.reasons.LeftByRecipient,shares.reasons.ArticleDeleted],105);
        donut('adoption-ring',['افزوده‌شده','افزوده‌نشده'],[shares.adoptedCount,shares.pairCount-shares.adoptedCount],['#14b8a6','#818cf8']);
      }
    }
    return renderReports;
  };
})(window);
