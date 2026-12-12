(function(global){
  'use strict';
  const U=global.PFUI, files=global.PFArticlePDF;
  const assets=new URL('../../vendor/pdfjs/',document.currentScript.src).href;

  function mount(root,article) {
    let closed=false, task, painting, observer, doc, file, nativeUrl;
    let page=1, zoom=100, revision=0, width=0;
    const find=selector=>root.querySelector(selector);
    const message=text=>{root.innerHTML='<div class="empty-state" role="status">'+U.icon('file',34)+'<p class="mt-3 mb-0">'+U.esc(text)+'</p></div>';};
    function download(){files.download(article,file);}
    function fallback(){
      if(closed || nativeUrl) return;
      revision++;
      observer?.disconnect();
      root.innerHTML='<button class="btn btn-soft btn-sm mb-2">'+U.icon('download',15)+' دریافت PDF</button>';
      find('button').onclick=download;
      if(navigator.pdfViewerEnabled===false){
        root.insertAdjacentHTML('beforeend','<p>نمایش فایل ممکن نشد. برای مطالعه آن را دریافت کنید.</p>');
        return;
      }
      const frame=document.createElement('iframe');
      frame.title=article.title;
      frame.className='study-pdf';
      nativeUrl=URL.createObjectURL(file);
      frame.src=nativeUrl+'#toolbar=1&view=FitH';
      root.appendChild(frame);
    }
    function controls(){
      root.innerHTML='<div class="reader-tools">'+
        '<div class="reader-group"><button aria-label="صفحه قبل" data-prev>'+U.icon('chevR',17)+'</button>'+
        '<input aria-label="شماره صفحه" inputmode="numeric" dir="ltr"><span>از '+U.fa(doc.numPages)+'</span>'+
        '<button aria-label="صفحه بعد" data-next>'+U.icon('chevL',17)+'</button></div>'+
        '<div class="reader-group" dir="ltr"><button aria-label="کوچک‌نمایی" data-out>−</button><output></output><button aria-label="بزرگ‌نمایی" data-in>+</button></div>'+
        '<button data-get aria-label="دریافت PDF" title="دریافت PDF">'+U.icon('download',18)+'</button></div>'+
        '<div class="reader-sheet" tabindex="0" aria-label="صفحهٔ مقاله"></div>';
      find('[data-get]').onclick=download;
      find('[data-next]').onclick=()=>go(page+1);
      find('[data-prev]').onclick=()=>go(page-1);
      find('[data-in]').onclick=()=>{zoom=Math.min(300,zoom+25); draw();};
      find('[data-out]').onclick=()=>{zoom=Math.max(50,zoom-25); draw();};
      const field=find('input');
      field.onfocus=()=>field.select();
      field.onchange=()=>go(Number(global.PFJalali.enDigits(field.value)));
      field.onkeydown=e=>{if(e.key==='Enter')field.blur();};
      if(global.ResizeObserver){
        observer=new ResizeObserver(()=>{const w=find('.reader-sheet')?.clientWidth;if(w && w!==width)draw();});
        observer.observe(find('.reader-sheet'));
      }
      draw();
    }
    function go(n){
      if(!Number.isInteger(n)||n<1||n>doc.numPages||n===page){find('input').value=U.fa(page);return;}
      page=n;
      draw(true);
    }
    async function draw(reset=false){
      const sheet=find('.reader-sheet');
      if(!sheet || !sheet.clientWidth || closed)return;
      width=sheet.clientWidth;
      const run=++revision;
      painting?.cancel();
      find('input').value=U.fa(page);
      find('output').textContent=U.fa(zoom)+'٪';
      find('[data-prev]').disabled=page===1;
      find('[data-next]').disabled=page===doc.numPages;
      find('[data-out]').disabled=zoom===50;
      find('[data-in]').disabled=zoom===300;
      sheet.setAttribute('aria-busy','true');
      try{
        const pdfPage=await doc.getPage(page);
        if(run!==revision)return;
        const unit=pdfPage.getViewport({scale:1});
        const cssWidth=Math.max(1,width-24)*zoom/100;
        const ratio=unit.height/unit.width;
        const pixels=Math.min(cssWidth*Math.min(global.devicePixelRatio||1,2),Math.sqrt(12000000/ratio),8192,8192/ratio);
        const viewport=pdfPage.getViewport({scale:pixels/unit.width});
        const canvas=document.createElement('canvas');
        canvas.width=Math.ceil(viewport.width);
        canvas.height=Math.ceil(viewport.height);
        canvas.style.width=cssWidth+'px';
        canvas.setAttribute('aria-label','صفحهٔ '+U.fa(page)+' از '+U.fa(doc.numPages));
        painting=pdfPage.render({canvasContext:canvas.getContext('2d'),viewport});
        await painting.promise;
        if(run!==revision)return;
        painting=null;
        sheet.replaceChildren(canvas);
        if(reset){sheet.scrollTop=0;sheet.scrollLeft=0;}
        sheet.setAttribute('aria-busy','false');
      }catch(e){if(run===revision)fallback();}
    }
    async function start(){
      if(!article)return message('مقاله‌ای برای مطالعه انتخاب نشده است.');
      message('در حال باز کردن فایل…');
      try{file=await files.read(article);}
      catch(e){if(!closed)message(e.message);return;}
      if(closed)return;
      try{
        const pdfjs=await import(assets+'pdf.min.mjs');
        const data=await file.arrayBuffer();
        if(closed)return;
        pdfjs.GlobalWorkerOptions.workerSrc=assets+'pdf.worker.min.mjs';
        task=pdfjs.getDocument({data,cMapUrl:assets+'cmaps/',cMapPacked:true,standardFontDataUrl:assets+'standard_fonts/',wasmUrl:assets+'wasm/',iccUrl:assets+'iccs/',isEvalSupported:false});
        doc=await task.promise;
        if(!closed)controls();
      }catch(e){fallback();}
    }
    start();
    return function dispose(){
      closed=true; revision++;
      observer?.disconnect(); painting?.cancel();
      if(task)task.destroy().catch(()=>{});
      if(nativeUrl)URL.revokeObjectURL(nativeUrl);
    };
  }
  global.PFReader={mount};
})(window);
