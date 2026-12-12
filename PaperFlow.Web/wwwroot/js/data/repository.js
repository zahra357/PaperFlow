/* JSON seed and browser snapshot. No UI dependencies. */
(function(global){
  'use strict';
  var DB_KEY = 'paperflow_db_v1';
  var FILES = ['users', 'categories', 'articles', 'files', 'articleShares',
    'readingEntries', 'summaries', 'notes', 'attachments', 'comments', 'activityLogs'];

  function save(db){
    try { global.localStorage.setItem(DB_KEY, JSON.stringify(db)); return true; }
    catch (error) { return false; }
  }
  async function load(){
    let cache;
    try { cache=JSON.parse(global.localStorage.getItem(DB_KEY)); } catch(error) {}
    if(cache?.__v===1 && FILES.every(key=>Array.isArray(cache[key]))) return cache;
    const records=await Promise.all(FILES.map(async key=>{
      const response=await global.fetch('data/'+key+'.json');
      if(!response.ok) throw new Error('خواندن داده‌ها ممکن نشد. '+key);
      const rows=await response.json();
      if(!Array.isArray(rows)) throw new Error('ساختار داده معتبر نیست. '+key);
      return [key,rows];
    }));
    const db=Object.fromEntries(records);
    db.__v=1;
    save(db);
    return db;
  }
  function clear(){ global.localStorage.removeItem(DB_KEY); }
  global.PFRepository={load,save,clear};
})(globalThis);
