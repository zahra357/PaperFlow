(function (global) {
  'use strict';
  const key = id => 'paperflow:portrait:' + id;
  function read(id) {
    try {
      const url = localStorage.getItem(key(id));
      return url && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(url) ? url : '';
    } catch (e) { return ''; }
  }
  function refresh(id) {
    const url = read(id);
    document.querySelectorAll('[data-portrait]').forEach(node => {
      if (node.dataset.portrait !== id) return;
      const old = node.querySelector('img');
      if (old) old.remove();
      if (url) {
        const photo = document.createElement('img');
        photo.alt = '';
        photo.onerror = () => photo.remove();
        photo.src = url;
        node.appendChild(photo);
      }
    });
  }
  async function thumbnail(file) {
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw Error('تصویر JPG، PNG یا WebP انتخاب کنید.');
    const image = new Image();
    const src = URL.createObjectURL(file);
    try {
      image.src = src;
      await image.decode();
      const w = image.naturalWidth, h = image.naturalHeight, edge = Math.min(w,h);
      if (!edge) throw Error();
      const canvas = document.createElement('canvas');
      const size = canvas.width = canvas.height = Math.min(edge,256);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,size,size);
      ctx.drawImage(image,(w-edge)/2,(h-edge)/2,edge,edge,0,0,size,size);
      const result = canvas.toDataURL('image/jpeg',.86);
      if (!result.startsWith('data:image/jpeg;base64,')) throw Error();
      return result;
    } catch(e) { throw Error('خواندن تصویر ممکن نیست. فایل دیگری انتخاب کنید.'); }
    finally { URL.revokeObjectURL(src); }
  }
  function mount(holder,user) {
    const U = global.PFUI;
    holder.innerHTML = '<div class="pf-card-title">تصویر پروفایل</div><div class="d-flex align-items-center flex-wrap gap-3">' +
      U.avatar(user,'portrait-large') + '<div><input hidden type="file" accept="image/jpeg,image/png,image/webp">' +
      '<div class="d-flex flex-wrap gap-2"><button type="button" class="btn btn-soft btn-sm" data-pick></button>' +
      '<button type="button" class="btn btn-soft-danger btn-sm" data-clear>حذف تصویر</button></div>' +
      '<div class="form-text">JPG، PNG یا WebP · تصویر در همین مرورگر ذخیره می‌شود.</div></div></div>';
    const input=holder.querySelector('input'), pick=holder.querySelector('[data-pick]'), clear=holder.querySelector('[data-clear]');
    function update(){
      const exists = !!read(user.id);
      clear.hidden=!exists;
      pick.textContent=exists?'تغییر تصویر':'بارگذاری تصویر';
    }
    function commit(value) {
      if (global.PFStore.currentUser()?.id !== user.id) return;
      try {
        if (value) localStorage.setItem(key(user.id),value);
        else localStorage.removeItem(key(user.id));
      } catch(e) { U.toast('error','ذخیرهٔ تغییرات ممکن نیست. فضای مرورگر را بررسی کنید.'); return; }
      refresh(user.id);
      update();
      U.toast('success',value?'تصویر پروفایل ذخیره شد.':'تصویر پروفایل حذف شد.');
    }
    pick.onclick=()=>input.click();
    clear.onclick=()=>commit('');
    input.onchange=async()=>{
      const file=input.files[0];
      if (!file) return;
      pick.disabled=clear.disabled=true;
      try { commit(await thumbnail(file)); }
      catch(e) { U.toast('error',U.esc(e.message)); }
      finally { input.value=''; pick.disabled=clear.disabled=false; }
    };
    update();
  }
  global.PFPortrait={read,mount};
})(window);
