/* PaperFlow — فرم مشترک ثبت/ویرایش مقاله */
(function () {
  'use strict';
  var S = window.PFStore, U = window.PFUI;

  function open(user, article, onSaved) {
    var isEdit = !!article;
    var cats = S.raw().categories.filter(function (c) { return c.isActive || (isEdit && c.id === article.categoryId); });
    var maxYear = new Date().getFullYear();
    var body = document.getElementById('article-template').innerHTML;
    var md = U.modal({
      title: U.icon(isEdit ? 'edit' : 'plus', 18) + ' ' + (isEdit ? 'ویرایش مقاله' : 'ثبت مقالهٔ جدید'),
      size: 'modal-lg',
      body: body,
      footer: '<button class="btn btn-soft" data-bs-dismiss="modal">انصراف</button>' +
        '<button class="btn ' + (isEdit ? 'btn-sky' : 'btn-pf') + '" id="af-save">' + U.icon('check', 16) + ' ' + (isEdit ? 'ذخیرهٔ تغییرات' : 'ثبت مقاله') + '</button>',
    });
    var fields = md.el.querySelector('#article-form').elements;
    cats.forEach(function (c) {
      fields.categoryId.add(new Option(c.name + (c.isActive ? '' : ' (غیرفعال)'), c.id));
    });
    S.SOURCE_TYPES.forEach(function (type) {
      fields.sourceType.add(new Option(U.SOURCE_LABEL[type], type));
    });
    fields.publicationYear.max = maxYear;
    fields.publicationYear.value = isEdit ? article.publicationYear : maxYear;
    if (isEdit) {
      ['title', 'doi', 'categoryId', 'sourceType', 'sourceUrl', 'abstract'].forEach(function (key) {
        fields[key].value = article[key] || '';
      });
      fields.authors.value = (article.authors || []).join(', ');
      fields.keywords.value = (article.keywords || []).join(', ');
      md.el.querySelector('[data-file-new]').remove();
      var existing = md.el.querySelector('[data-file-existing]');
      existing.hidden = false;
      existing.querySelector('span').textContent = article.pdfFileId ? S.fileName(article.pdfFileId) : 'فایلی ندارد';
    }
    U.categoryMarker(fields.categoryId);
    md.el.querySelector('#af-save').addEventListener('click', async function () {
      var form = md.el.querySelector('#article-form');
      var data = U.readForm(form);
      var input = {
        title: data.title,
        authors: (data.authors || '').split(/[,،]/),
        categoryId: data.categoryId,
        publicationYear: data.publicationYear,
        sourceType: data.sourceType,
        doi: data.doi,
        sourceUrl: data.sourceUrl,
        keywords: (data.keywords || '').split(/[,،]/),
        abstract: data.abstract,
      };
      if (!isEdit) {
        var f = form.querySelector('[name="pdf"]');
        if (f && f.files.length) input.pdfMeta = { name: f.files[0].name, size: f.files[0].size, type: f.files[0].type };
      }
      var res;
      this.disabled = true;
      try {
        res = isEdit ? S.updateArticle(user.id,article.id,input) :
          input.pdfMeta ? await S.createWithPdf(user.id,input,f.files[0]) : S.createArticle(user.id,input);
      } finally { this.disabled = false; }
      if (U.showFormResult(form, res, isEdit ? 'تغییرات مقاله ذخیره شد.' : 'مقاله با موفقیت ثبت شد.')) {
        md.close();
        if (onSaved) onSaved(res.data);
      }
    });
  }

  window.PFArticleForm = { open: open };
})(window);