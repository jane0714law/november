{
const {$,$$,esc,open,observe}=window.UI;
const W=window.JOURNAL.weeks;
const n=+document.body.dataset.week, wk=W[n-1];
const pad=x=>String(x).padStart(2,'0');
const cap=id=>wk.caps[id]||`nov · week ${pad(n)}`;
const rnd=(a,b)=>a+Math.random()*(b-a);

/* gallery items (video slotted in after 4th photo) */
const items=wk.photos.map(id=>({src:id,cap:cap(id)}));
if(wk.video)items.splice(4,0,{src:wk.video.poster,video:wk.video.src,cap:wk.video.cap});

/* ---------- hero ---------- */
document.title=`week ${pad(n)} — ${wk.title}`;
$('#hero').innerHTML=`
  <div class="reveal">
    <span class="kicker">week ${pad(n)} · ${esc(wk.dates)}</span>
    <div class="num">week ${n}</div>
    <h1>${esc(wk.title)}</h1>
    <div class="pills">mood: ${wk.mood.map(m=>`<b>${esc(m)}</b>`).join('')}<b>${items.length} moments</b></div>
    <p>${esc(wk.blurb)}</p>
  </div>
  <div class="hero-stack reveal" data-label="look closer">
    ${wk.peek.map(id=>`<div class="polaroid" data-open="${id}"><div class="tape"></div><img src="img/${id}.jpg" alt="${esc(cap(id))}"><div class="cap">${esc(cap(id))}</div></div>`).join('')}
  </div>`;
$$('#hero [data-open]').forEach(p=>p.onclick=()=>open(items,Math.max(0,items.findIndex(i=>i.src===p.dataset.open))));

/* ---------- gallery ---------- */
const g=$('#galleryBody');
let mode='grid';
function polaroid(it,i){
  return `<figure class="polaroid" data-i="${i}" data-label="${it.video?'play':'open'}" style="--r:${rnd(-4,4).toFixed(1)}deg">
    <div class="tape"></div><img src="img/${esc(it.src)}.jpg" alt="${esc(it.cap)}" loading="lazy" draggable="false">
    ${it.video?'<div class="play">▶</div>':''}<figcaption class="cap">${esc(it.cap)}</figcaption></figure>`;
}
function renderGrid(){
  g.className='grid';g.innerHTML=items.map(polaroid).join('');
  $$('.polaroid',g).forEach(p=>p.onclick=()=>open(items,+p.dataset.i));
}
function renderTable(){
  g.className='table';g.innerHTML=`<div class="table-hint">drag them around ✦ tap to open</div>`+items.map(polaroid).join('');
  const box=g.getBoundingClientRect();
  let z=10;
  $$('.polaroid',g).forEach(p=>{
    const w=p.offsetWidth||200;
    p.style.left=rnd(2,Math.max(3,(box.width-w)/box.width*100-2))+'%';
    p.style.top=rnd(60,g.offsetHeight-w*1.6)+'px';
    p.style.transform=`rotate(${rnd(-14,14).toFixed(1)}deg)`;
    p.style.zIndex=z++;
    let sx,sy,ox,oy,moved=false;
    p.addEventListener('pointerdown',e=>{
      p.setPointerCapture(e.pointerId);moved=false;sx=e.clientX;sy=e.clientY;ox=p.offsetLeft;oy=p.offsetTop;
      p.style.zIndex=++z;p.classList.add('lift');
    });
    p.addEventListener('pointermove',e=>{
      if(!p.hasPointerCapture(e.pointerId))return;
      const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
      p.style.left=(ox+dx)+'px';p.style.top=(oy+dy)+'px';
      p.style.transform=`rotate(${Math.max(-18,Math.min(18,dx/12))}deg) scale(1.06)`;
    });
    p.addEventListener('pointerup',()=>{
      p.classList.remove('lift');p.style.transform=`rotate(${rnd(-8,8).toFixed(1)}deg)`;
      if(!moved)open(items,+p.dataset.i);
    });
  });
}
const setMode=m=>{mode=m;$$('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));m==='grid'?renderGrid():renderTable()};
$$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$('#shuffle').onclick=()=>{for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}setMode(mode)};
renderGrid();

/* ---------- mood ---------- */
const lv=['','low','meh','okay','good','glowing'];
$('#moodBody').innerHTML=`
  <article class="diary reveal"><div class="holes"></div>
    <div class="date">${esc(wk.diary.date)}</div>
    <div>${esc(wk.diary.text)}</div>
    <div class="sig">— me</div>
  </article>
  <div class="reveal">
    <div class="week-strip">${wk.days.map((d,i)=>`<button class="day l${d[2]}" data-d="${i}" data-label="${esc(d[1])}">
      <div class="bead">${['☾','~','✦','♡','★'][d[2]-1]}</div><div class="dn">${esc(d[0])}</div><span class="dw">${esc(d[1])}</span></button>`).join('')}</div>
    <div class="day-note" id="dayNote"></div>
    <div class="legend">${[1,2,3,4,5].map(l=>`<span class="l${l}"><i></i>${lv[l]}</span>`).join('')}</div>
    <div class="meters">
      <div class="meter"><span><b style="font-weight:400">happiness</b><b style="font-weight:400" class="pct" data-v="${wk.happy}">0%</b></span><div class="bar"><i data-w="${wk.happy}"></i></div></div>
      <div class="meter alt"><span><b style="font-weight:400">energy</b><b style="font-weight:400" class="pct" data-v="${wk.energy}">0%</b></span><div class="bar"><i data-w="${wk.energy}"></i></div></div>
    </div>
  </div>`;
const note=$('#dayNote');
function pick(i){
  const d=wk.days[i];$$('.day').forEach(b=>b.classList.toggle('sel',+b.dataset.d===i));
  note.innerHTML=`<small>${esc(d[0])} · feeling ${esc(d[1])}</small>${esc(d[3])}`;
  note.classList.remove('pop');void note.offsetWidth;note.classList.add('pop');
}
$$('.day').forEach(b=>{b.onclick=()=>pick(+b.dataset.d);b.onmouseenter=()=>pick(+b.dataset.d)});
pick(wk.days.reduce((m,d,i)=>d[2]>wk.days[m][2]?i:m,0));
const mio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
  $$('.bar i',e.target).forEach(i=>i.style.width=i.dataset.w+'%');
  $$('.pct',e.target).forEach(p=>{const v=+p.dataset.v,t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1600);p.textContent=Math.round(v*(1-Math.pow(1-k,3)))+'%';if(k<1)requestAnimationFrame(f)})(t0)});
  mio.disconnect()}),{threshold:.4});
mio.observe($('.meters'));

/* ---------- food ---------- */
const f=wk.food;
$('#foodBody').innerHTML=`
  <div class="food-wrap">
    <div class="menu reveal" data-label="look closer" data-open="${f.hero}"><div class="tape"></div><img src="img/${f.hero}.jpg" alt="${esc(f.name)}"></div>
    <div class="menu-txt reveal">
      <div class="label">★ food of the week</div>
      <h3>${esc(f.name)}</h3>
      <div class="where">from ${esc(f.where)}</div>
      <p>${esc(f.note)}</p>
      <div class="stars" id="stars" aria-label="Rating">${[1,2,3,4,5].map(s=>`<button data-s="${s}" data-label="${s}/5" aria-label="${s} stars">★</button>`).join('')}</div>
    </div>
  </div>
  <div class="also"><h3>also on the menu</h3>
    <div class="flips">${f.more.map(([id,nm,nt])=>`<button class="flip reveal" data-label="flip"><div class="flip-in">
      <div class="face front"><img src="img/${id}.jpg" alt="${esc(nm)}" loading="lazy"><div class="cap">${esc(nm)}</div></div>
      <div class="face back"><strong>${esc(nm)}</strong><span>${esc(nt)}</span></div></div></button>`).join('')}</div></div>`;
$('#foodBody .menu').onclick=()=>open([{src:f.hero,cap:f.name}],0);
$$('.flip').forEach(b=>b.onclick=()=>b.classList.toggle('turned'));
const stars=$$('#stars button');
const paint=v=>stars.forEach(s=>s.classList.toggle('on',+s.dataset.s<=v));
let rating=f.stars;try{rating=+localStorage.getItem('rate-'+n)||f.stars}catch(e){}
paint(rating);
stars.forEach(s=>{
  s.onmouseenter=()=>paint(+s.dataset.s);
  s.onclick=()=>{rating=+s.dataset.s;try{localStorage.setItem('rate-'+n,rating)}catch(e){}paint(rating)};
});
$('#stars').onmouseleave=()=>paint(rating);

/* ---------- top ten ---------- */
const fl=$('#floater'),flImg=$('img',fl);
$('#topBody').innerHTML=wk.top.map(([t,id],i)=>`<li class="reveal" data-open="${id}" data-label="open photo">
  <span class="rn" style="--r:${rnd(-7,7).toFixed(1)}deg">${pad(i+1)}</span><span class="tt">${esc(t)}</span><span class="see">see it →</span></li>`).join('');
$$('#topBody li').forEach(li=>{
  li.onmouseenter=()=>{flImg.src=`img/${li.dataset.open}.jpg`;fl.classList.add('on')};
  li.onmouseleave=()=>fl.classList.remove('on');
  li.onmousemove=e=>{fl.style.left=e.clientX+'px';fl.style.top=e.clientY+'px'};
  li.onclick=()=>open(wk.top.map(([t,id])=>({src:id,cap:t})),wk.top.findIndex(x=>x[1]===li.dataset.open));
});

/* ---------- prev / next ---------- */
const styles={v1:['#e7d6b4','#1c0f0b'],v2:['#a3242a','#f2e6cf'],v3:['#6f533c','#f2e6cf'],v4:['#2e1813','#f2e6cf']};
const mini=(w,lbl)=>`<a class="mini" href="week-${w.n}.html" data-go="week ${w.n}" style="--c1:${styles[w.v][0]};--txt:${styles[w.v][1]}" data-label="${lbl}">
  <small>${lbl} · week ${pad(w.n)}</small><strong>${esc(w.title)}</strong><span>${esc(w.dates)} →</span></a>`;
$('#nextRow').innerHTML=[n>1?mini(W[n-2],'previous'):'',n<4?mini(W[n],'next'):'',
  `<a class="mini" href="desk.html" data-go="the desk" style="--c1:#24465c;--txt:#f2e6cf" data-label="reflect"><small>the desk</small><strong>reflection & december</strong><span>look back, plan ahead →</span></a>`,
  `<a class="mini" href="index.html" data-go="november" style="--c1:#efe3cf" data-label="home"><small>home</small><strong>all the folders</strong><span>back to the cover →</span></a>`].join('');

/* ---------- active tab ---------- */
const tabs=$$('.tabbar a');
const secs=tabs.map(a=>$(a.getAttribute('href')));
addEventListener('scroll',()=>{
  let cur=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)cur=i});
  tabs.forEach((a,i)=>a.classList.toggle('active',i===cur));
},{passive:true});
observe(document);
if(location.hash){const t=$(location.hash);if(t)setTimeout(()=>t.scrollIntoView(),400)}
}
