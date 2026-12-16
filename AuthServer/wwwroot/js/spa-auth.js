(()=>{ 
  'use strict';
  const routes={'/login.html':'/login.html','/register.html':'/register.html','/account.html':'/account.html'};
  function ensureShell(){let s=document.getElementById('auth-spa-shell');if(!s){s=document.createElement('main');s.id='auth-spa-shell';s.setAttribute('aria-live','polite');document.body.appendChild(s)}return s}
  async function openView(path){
    const shell=ensureShell();shell.style.visibility='hidden';shell.style.background='#05060a';
    let html;try{const r=await fetch(routes[path]||path,{headers:{'X-FV-SPA':'1'}});if(!r.ok)throw Error();html=await r.text()}catch(e){location.href=path;return}
    const doc=new DOMParser().parseFromString(html,'text/html');const body=doc.querySelector('body');
    shell.innerHTML='';if(body){for(const c of body.children){if(c.matches('script,style'))continue;shell.appendChild(c.cloneNode(true))}};
    for(const l of doc.querySelectorAll('link[rel="stylesheet"]')){if(!document.querySelector(`link[href="${l.getAttribute('href')}"]`)){const c=document.createElement('link');c.rel='stylesheet';c.href=l.getAttribute('href');document.head.appendChild(c)}}
    for(const s of doc.querySelectorAll('script:not([src])')){const c=document.createElement('script');c.textContent=s.textContent;shell.appendChild(c)}
    requestAnimationFrame(()=>requestAnimationFrame(()=>{shell.style.visibility='visible';shell.animate([{opacity:0,transform:'translateY(8px) scale(.992)',filter:'blur(5px)'},{opacity:1,transform:'translateY(0) scale(1)',filter:'blur(0)'}],{duration:360,easing:'cubic-bezier(.16,.84,.24,1)'})}))
  }
  function closeView(){const s=document.getElementById('auth-spa-shell');if(s)s.remove();document.querySelectorAll('body > *[hidden]').forEach(e=>e.hidden=false)}
  window.openAuthView=openView;window.fvCloseView=closeView;window.fvGo=p=>p==='/'||p==='home'?closeView():openView('/'+p+'.html');
  document.addEventListener('click',e=>{const a=e.target?.closest?.('a[href]');if(!a)return;const h=a.getAttribute('href');if(!Object.hasOwn(routes,h))return;e.preventDefault();e.stopImmediatePropagation();openView(h)},true);
})();
