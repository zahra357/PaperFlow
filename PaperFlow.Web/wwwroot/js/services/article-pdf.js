(function(global){
  'use strict';
  const S=global.PFStore;
  function transaction(action,id,blob){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('paperflow-articles',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('pdf');
      open.onerror=()=>reject(open.error);
      open.onsuccess=()=>{
        const db=open.result;
        try {
          const tx=db.transaction('pdf',action==='get'?'readonly':'readwrite');
          const store=tx.objectStore('pdf');
          const request=action==='add'?store.add(blob,id):store[action](id);
          tx.oncomplete=()=>resolve(request.result);
          tx.onabort=()=>reject(tx.error);
        } catch(e){reject(e);}
        finally {db.close();}
      };
    });
  }
  async function save(id,file){
    const header=await file.slice(0,1024).text();
    if(!header.includes('%PDF-')) throw Error('Invalid PDF');
    await transaction('add',id,file.slice(0,file.size,'application/pdf'));
  }
  function allowed(article){
    const user=S.currentUser();
    return !!user && S.hasAccess(user.id,article);
  }
  async function read(article){
    if(!allowed(article)) throw Error('دسترسی به فایل این مقاله ندارید.');
    if(!article.pdfFileId) throw Error('این مقاله فایل PDF ندارد.');
    let blob;
    try {blob=await transaction('get',article.pdfFileId);}
    catch(e){throw Error('خواندن فایل از حافظهٔ مرورگر ممکن نشد.');}
    if(!allowed(article)) throw Error('دسترسی به فایل این مقاله ندارید.');
    if(!blob) throw Error('فایل اصلی PDF این مقاله در این مرورگر موجود نیست.');
    return blob;
  }
  function download(article,blob){
    if(!allowed(article)) return;
    const link=document.createElement('a');
    link.download=S.fileName(article.pdfFileId)||'article.pdf';
    const url=link.href=URL.createObjectURL(blob);
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  global.PFArticlePDF={save,read,download,remove:id=>transaction('delete',id)};
})(window);
