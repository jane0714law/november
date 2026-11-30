/* shared behaviour: cursor, page-turn transitions, lightbox, reveal, nav */
(function(){
  const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------- inject shared chrome ---------- */
  document.body.insertAdjacentHTML('afterbegin',`
    <div class="cursor" id="cursor"><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.5 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.7z"/></svg></div>
    <div class="cursor-label" id="cursorLabel"></div>
    <div class="curtain on" id="curtain"><i></i><i></i><i></i><i></i><i></i>
      <div class="msg"><div><div id="cMsg">${esc(document.body.dataset.enter||'november')}</div><p id="cSub">opening the folder ✦</p></div></div></div>
    <div class="lbx" id="lbx" aria-hidden="true" role="dialog" aria-modal="true">
      <button class="lbx-close" data-label="close" aria-label="Close">×</button>
      <button class="lbx-nav prev" data-label="previous" aria-label="Previous photo">←</button>
      <figure class="lbx-card polaroid"><div class="lbx-media"></div><figcaption class="cap"></figcaption></figure>
      <button class="lbx-nav next" data-label="next" aria-label="Next photo">→</button>
      <div class="lbx-count"></div>
    </div>`);

  /* ---------- page enter ---------- */
  const cur=$('#curtain');
  const reveal=()=>setTimeout(()=>cur.classList.remove('on'),350);
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(reveal);
  addEventListener('pageshow',e=>{if(e.persisted)cur.classList.remove('on')});

  /* ---------- page leave ---------- */
  function go(href,label){
    $('#cMsg').textContent=label||'turning the page…';
    $('#cSub').textContent='one sec ✦';
    cur.classList.add('on');
    setTimeout(()=>location.href=href,720);
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||e.metaKey||e.ctrlKey||a.target==='_blank')return;
    const h=a.getAttribute('href');
    if(!h||h.startsWith('#')||/^(https?:|mailto:|tel:)/.test(h))return;
    e.preventDefault();go(h,a.dataset.go||a.textContent.trim().slice(0,28));
  });

  /* ---------- cursor ---------- */
  const c=$('#cursor'),cl=$('#cursorLabel');
  let cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;
  addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY;cl.style.left=tx+'px';cl.style.top=ty+'px'});
  (function loop(){cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;c.style.left=cx+'px';c.style.top=cy+'px';requestAnimationFrame(loop)})();
  document.addEventListener('mouseover',e=>{
    const el=e.target.closest('a,button,label,input,[data-label],.folder,.sticker');
    if(!el){c.classList.remove('big');cl.classList.remove('on');return}
    c.classList.add('big');
    const l=el.dataset.label;
    if(l){cl.textContent=l;cl.classList.add('on')}else cl.classList.remove('on');
  });

  /* ---------- nav + reveal ---------- */
  const nav=$('#nav');
  if(nav)addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>40),{passive:true});
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.12});
  const observe=root=>$$('.reveal:not(.in)',root).forEach(el=>io.observe(el));
  observe(document);

  /* ---------- lightbox with prev/next ---------- */
  const lb=$('#lbx'),media=$('.lbx-media',lb),cap=$('.cap',lb),count=$('.lbx-count',lb),card=$('.lbx-card',lb);
  let list=[],idx=0;
  function show(dir){
    const it=list[idx];
    card.style.setProperty('--from',dir>0?'60px':dir<0?'-60px':'0px');
    card.classList.remove('swap');void card.offsetWidth;card.classList.add('swap');
    media.innerHTML=it.video
      ?`<video src="img/${esc(it.video)}" poster="img/${esc(it.src)}.jpg" controls autoplay muted loop playsinline></video>`
      :`<img src="img/${esc(it.src)}.jpg" alt="${esc(it.cap||'')}">`;
    cap.textContent=it.cap||'';
    count.textContent=list.length>1?`${idx+1} / ${list.length}`:'';
    $$('.lbx-nav',lb).forEach(b=>b.hidden=list.length<2);
  }
  function open(l,i){list=l;idx=i||0;show(0);lb.classList.add('on');lb.setAttribute('aria-hidden','false')}
  function close(){lb.classList.remove('on');lb.setAttribute('aria-hidden','true');media.innerHTML=''}
  const step=d=>{idx=(idx+d+list.length)%list.length;show(d)};
  $('.prev',lb).onclick=e=>{e.stopPropagation();step(-1)};
  $('.next',lb).onclick=e=>{e.stopPropagation();step(1)};
  $('.lbx-close',lb).onclick=close;
  lb.addEventListener('click',e=>{if(e.target===lb)close()});
  addEventListener('keydown',e=>{
    if(!lb.classList.contains('on'))return;
    if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);
  });
  let sx=null;
  lb.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
  lb.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)step(dx<0?1:-1);sx=null});

  window.UI={$,$$,esc,go,open,close,observe};
})();
