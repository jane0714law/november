{
const {$,$$,esc,open,observe}=window.UI;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- drawers (tabs) with hash ---------- */
const tabs=$$('.drawers button'),panels=$$('.panel');
function show(id,push){
  tabs.forEach(t=>t.setAttribute('aria-selected',t.dataset.p===id));
  panels.forEach(p=>p.classList.toggle('on',p.id===id));
  $('.panel-wrap').style.background=getComputedStyle($('#'+id)).backgroundColor;
  if(push)history.replaceState(null,'','#'+id);
  observe($('#'+id));
}
tabs.forEach(t=>t.onclick=()=>show(t.dataset.p,true));
const start=()=>{const h=location.hash.slice(1);show(panels.some(p=>p.id===h)?h:'reflection')};
addEventListener('hashchange',start);

/* ---------- reflection ---------- */
const refPhotos=['w2-07','w4-12'];
$('#refPhotos').innerHTML=refPhotos.map(id=>`<div class="polaroid" data-label="look closer" data-id="${id}"><div class="tape"></div><img src="img/${id}.jpg" alt=""><div class="cap">${id==='w2-07'?'5pm pink':'everybody came'}</div></div>`).join('');
$$('#refPhotos .polaroid').forEach(p=>p.onclick=()=>open(refPhotos.map(id=>({src:id,cap:''})),refPhotos.indexOf(p.dataset.id)));

/* ---------- goals ---------- */
const GOALS=[
  ['health','run 10k/cardio everyweek','keep your heart healthy!!1'],
  ['health','more water','4 bottles at least a day'],
  ['study','finish a book','although only half left'],
  ['body','20 workouts','that\'s almost everyday omg'],
  ['heart','journal everyweek','live in your life'],
  ['joy','one new café a week','and draw something there'],
  ['joy','finished my film roll','wrapping up my 2026'],
  ['heart','say yes to plans','allow new people and new experience'],
  ['study','80% above in finals','try your best! and wish you luck'],
  ['heart','write down a thing that made your day','even nothing'],
];
let gDone=store.get('goals',[]);
function renderGoals(){
  $('#goalList').innerHTML=GOALS.map(([c,t,s],i)=>`<button class="goal ${gDone.includes(i)?'done':''}" data-i="${i}" style="--r:${((i*37)%7-3)*.6}deg" data-label="${gDone.includes(i)?'undo':'did it!'}">
    <span class="tick">${gDone.includes(i)?'✓':''}</span><small>${esc(c)}</small><strong>${esc(t)}</strong><span>${esc(s)}</span></button>`).join('');
  $$('.goal').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;gDone=gDone.includes(i)?gDone.filter(x=>x!==i):[...gDone,i];store.set('goals',gDone);renderGoals()});
  $('#gBar').style.width=(gDone.length/GOALS.length*100)+'%';
  $('#gTxt').textContent=`${gDone.length} of ${GOALS.length} done`;
}
renderGoals();

/* ---------- calendar: December 2026 ---------- */
const Y=2026,M=11; // December (0-indexed)
const EVENTS={
  2:'astr exam 2', 9:'learning objective submission', 13:'houseplant experiment showcase',
  14:'paper 1', 19:'last paper!', 24:'christmas eve',25:'christmas',31:'new year’s eve'};
let mine=store.get('cal',{}),sel=null;
const first=new Date(Y,M,1).getDay(),days=new Date(Y,M+1,0).getDate();
const today=new Date();
function renderCal(){
  const dow=['sun','mon','tue','wed','thu','fri','sat'].map(d=>`<div class="dow">${d}</div>`).join('');
  let cells='';for(let i=0;i<first;i++)cells+='<div class="cell blank"></div>';
  for(let d=1;d<=days;d++){
    const ev=EVENTS[d],me=mine[d];
    const isToday=today.getFullYear()===Y&&today.getMonth()===M&&today.getDate()===d;
    cells+=`<button class="cell ${ev||me?'has':''} ${sel===d?'sel':''} ${isToday?'today':''}" data-d="${d}" data-label="dec ${d}">
      <span class="d">${d}</span>${ev?`<span class="ev">${esc(ev)}</span>`:''}${me?`<span class="ev mine">${esc(me)}</span>`:''}</button>`;
  }
  $('#calGrid').innerHTML=dow+cells;
  $$('.cell[data-d]').forEach(c=>c.onclick=()=>{sel=+c.dataset.d;renderCal();renderSide()});
}
function renderSide(){
  const info=$('#calInfo'),inp=$('#calInput');
  if(!sel){info.innerHTML='<small>pick a day</small>tap any date to see it or add a plan';inp.value='';return}
  const wd=new Date(Y,M,sel).toLocaleDateString('en-US',{weekday:'long'}).toLowerCase();
  const bits=[EVENTS[sel],mine[sel]].filter(Boolean);
  info.innerHTML=`<small>${wd}, dec ${sel}</small>${bits.length?esc(bits.join(' + ')):'nothing yet, a free day ✦'}`;
  inp.value=mine[sel]||'';inp.focus({preventScroll:true});
}
$('#calForm').onsubmit=e=>{e.preventDefault();if(!sel)return;const v=$('#calInput').value.trim();if(v)mine[sel]=v.slice(0,28);else delete mine[sel];store.set('cal',mine);renderCal();renderSide()};
renderCal();renderSide();

/* ---------- to-do ---------- */
const DEFAULT=[
  {t:'read 1-2 books',tag:'growth',d:false},
  {t:'13k run',tag:'health',d:false},
  {t:'monthly recap(website based)',tag:'growth',d:false},
  {t:'intern application',tag:'studio',d:false},
  {t:'finish film roll of the year',tag:'joy',d:false},
  {t:'christmas gifts for loves',tag:'love',d:false},
  {t:'more time with family',tag:'home',d:false},
  {t:'family dinner',tag:'home',d:false},
  {t:'weekly log',tag:'errand',d:false},
];
let todos=store.get('todos',DEFAULT),filter='all';
function renderTodos(){
  const list=todos.map((x,i)=>({...x,i})).filter(x=>filter==='all'||(filter==='open'?!x.d:x.d));
  $('#todoList').innerHTML=list.length?list.map(x=>`<li class="${x.d?'done':''}">
    <button class="box" data-i="${x.i}" data-label="${x.d?'undo':'tick!'}" aria-label="Toggle">${x.d?'✓':''}</button>
    <span class="txt">${esc(x.t)}</span><span class="tag">${esc(x.tag)}</span>
    <button class="del" data-x="${x.i}" data-label="remove" aria-label="Remove">×</button></li>`).join('')
    :`<li class="empty">${filter==='done'?'nothing ticked yet, you got this':'all clear! go outside ✦'}</li>`;
  const left=todos.filter(x=>!x.d).length;
  $('#todoLeft').textContent=`${left} left · ${todos.length-left} done`;
  $$('#todoList .box').forEach(b=>b.onclick=()=>{todos[+b.dataset.i].d=!todos[+b.dataset.i].d;store.set('todos',todos);renderTodos()});
  $$('#todoList .del').forEach(b=>b.onclick=()=>{todos.splice(+b.dataset.x,1);store.set('todos',todos);renderTodos()});
}
$('#todoForm').onsubmit=e=>{e.preventDefault();const v=$('#todoInput').value.trim();if(!v)return;
  todos.unshift({t:v.slice(0,60),tag:$('#todoTag').value,d:false});store.set('todos',todos);$('#todoInput').value='';renderTodos()};
$$('.filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;$$('.filters button').forEach(x=>x.classList.toggle('on',x===b));renderTodos()});
renderTodos();

start();
}
