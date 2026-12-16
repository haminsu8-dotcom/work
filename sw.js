const V='jd-1.8.0';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('jd-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  // 폰 공유 메뉴(Gmail 첨부파일 → 공유 → 정도지표)로 받은 엑셀: 잠깐 보관하고 설정 화면을 열어요
  if(req.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/share-target')){
    e.respondWith((async()=>{
      try{const fd=await req.formData(),f=fd.getAll('file').find(x=>x&&typeof x!=='string');
        if(f){const c=await caches.open('share-inbox');await c.put('shared-file',new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-name':encodeURIComponent(f.name||'')}}))}}
      catch(err){}
      return Response.redirect(new URL('./?shared=1#set',self.registration.scope).href,303);
    })());
    return;
  }
  if(req.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/data/'))return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(new Request(req.url,{cache:'no-cache'})).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put('index.html',cp))}return r}).catch(()=>caches.match('index.html').then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(req,cp))}return r})));
});
