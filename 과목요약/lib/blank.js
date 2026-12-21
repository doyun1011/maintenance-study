/* 백지 노트 (증상 카드). 2026-12-12
   흐름: ① 개념 읽기 → ② 문제 풀기 → ③ 백지 노트로 완성. 기존 문제는 그대로 두고 뒤에 이어 붙인다.
   BLANK.init({key, data, kw, list, showCard(i), showQuiz(i), quizProg(i)->{k,n,g}})
   data[i] = {h, see, ask:[..], why:[[원인, 이유], ..], ord:'A → B', say}
   kw[i]   = {ask:[[동의어..], ..], why:[[..], ..], ord:[[..], ..]}  (타자 모드 자동 표시용)
   list    = 목록을 그릴 요소 id. 카드 안 [data-blank=i] 버튼도 연결한다. */
(function(){
const css=`
#blk{position:fixed;inset:0;z-index:999;background:#f4f6fa;overflow:auto;-webkit-overflow-scrolling:touch}
#blk .bw{max-width:640px;margin:0 auto;padding:12px 14px 40px}
#blk .bt{display:flex;align-items:center;gap:8px;position:sticky;top:0;background:#f4f6fa;padding:6px 0 8px;z-index:2}
#blk .bt b{flex:1;font-size:15px;color:#5b6475}
#blk .x{min-height:44px;min-width:44px;border:0;border-radius:12px;background:#e3e7ef;font-size:20px}
#blk .tm{font:800 20px/1 ui-monospace,monospace;color:#1d2330;background:#fff;border-radius:10px;padding:10px 12px}
#blk .bc{background:#fff;border-radius:16px;padding:14px;margin:10px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}
#blk h2{font-size:21px;margin:2px 0 6px}#blk h3{font-size:17px;margin:14px 0 6px;color:#2563eb}
#blk p{font-size:16px;line-height:1.6;margin:4px 0}
#blk .gl{list-style:none;padding:0;margin:6px 0}#blk .gl li{font-size:17px;padding:9px 12px;margin:6px 0;background:#f1f5ff;border-radius:10px}
#blk .gl li span{float:right;color:#5b6475;font-size:15px}
#blk .bb{display:block;width:100%;min-height:52px;margin:8px 0;border:0;border-radius:14px;font-size:17px;font-weight:700;background:#2563eb;color:#fff}
#blk .bb.s{background:#fff;color:#1d2330;border:2px solid #d5dbe5}
#blk textarea{width:100%;box-sizing:border-box;min-height:96px;font-size:16px;line-height:1.5;padding:10px;border:2px solid #d5dbe5;border-radius:12px;resize:vertical}
#blk .mine{white-space:pre-wrap;font-size:15px;background:#fffbe8;border-radius:10px;padding:8px 10px;margin:6px 0;color:#394255}
#blk .it{display:flex;gap:10px;align-items:flex-start;padding:9px 4px;border-bottom:1px solid #eef0f4;cursor:pointer}
#blk .it i{flex:none;width:30px;height:30px;border-radius:9px;border:2px solid #b9c0cc;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;color:#fff;margin-top:1px}
#blk .it.on i{background:#1f9d55;border-color:#1f9d55}#blk .it.on i::after{content:'✓'}
#blk .it div{font-size:16px;line-height:1.5}#blk .it small{display:block;color:#5b6475;font-size:14px}
#blk .it .rs{margin-left:40px}
#blk .auto{font-size:13px;color:#2563eb;font-weight:700}
#blk .sc{font-size:40px;font-weight:900;text-align:center;margin:6px 0}
#blk .ok{color:#1f9d55}#blk .no{color:#d64545}
#blk .miss li{font-size:16px;line-height:1.5;margin:6px 0}
.blist{display:grid;gap:10px;margin-top:8px}
.brow{border:2px solid #d5dbe5;border-radius:14px;background:#fff;padding:6px 8px 8px}.brow.done{border-color:#1f9d55}
.brow .bh{display:block;width:100%;text-align:left;border:0;background:none;font-size:16px;font-weight:700;padding:6px 4px;min-height:40px;color:#1d2330}
.brow .st{display:flex;gap:6px}
.brow .st button{flex:1 1 0;min-height:48px;border:1px solid #d5dbe5;border-radius:10px;background:#f7f8fb;font-size:14px;padding:4px 4px;line-height:1.3;color:#1d2330}
.brow .st button b{display:block;font-size:12px;color:#5b6475;font-weight:600}
.brow .st button.ok{background:#e8f6ee;border-color:#1f9d55}
.bflow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:14px;color:#394255;margin:6px 0}.bflow span{background:#f1f5ff;border-radius:8px;padding:4px 8px}
.qblank{margin-top:14px;padding:12px;border-radius:12px;background:#fffbe8}.qblank p{margin:0 0 6px;font-size:15px}
.qblank button{display:block;width:100%;min-height:48px;margin:6px 0;border:2px solid #d5dbe5;border-radius:12px;background:#fff;font-size:15px;font-weight:700;text-align:left;padding:6px 12px}
#blk .stp{display:flex;gap:6px;margin:8px 0}#blk .stp span{flex:1;text-align:center;font-size:14px;background:#f1f5ff;border-radius:10px;padding:8px 4px}#blk .stp span.ok{background:#e8f6ee;color:#1f7a44;font-weight:700}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=s=>String(s).replace(/<span class="ab">.*?<\/span>/g,'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const norm=s=>String(s).toLowerCase().replace(/\s+/g,'');
const has=(txt,syn)=>syn.some(k=>txt.includes(norm(k)));
const mmss=sec=>`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;
let C={},cur=null,timer=null;
const qp=i=>C.quizProg?C.quizProg(i):null;

function load(){try{return JSON.parse(localStorage.getItem(C.key))||{}}catch(e){return{}}}
function save(o){try{localStorage.setItem(C.key,JSON.stringify(o))}catch(e){}}

function items(i){
  const d=C.data[i],L=[];
  d.ask.forEach((a,j)=>L.push({sec:'ask',j,t:plain(a)}));
  d.why.forEach((w,j)=>{L.push({sec:'why',j,t:plain(w[0])});L.push({sec:'rsn',j,t:plain(w[1]),of:plain(w[0])})});
  L.push({sec:'ord',t:plain(d.ord)});L.push({sec:'say',t:plain(d.say)});
  return L;
}
function shell(inner,timerOn){
  let el=document.getElementById('blk');
  if(!el){el=document.createElement('div');el.id='blk';document.body.appendChild(el)}
  el.innerHTML=`<div class="bw"><div class="bt"><b>✍️ 백지 노트</b>${timerOn?`<span class="tm" id="blkT">${mmss(cur.sec||0)}</span>`:''}<button class="x" aria-label="닫기">✕</button></div>${inner}</div>`;
  el.querySelector('.x').onclick=close;el.scrollTop=0;document.body.style.overflow='hidden';
  return el;
}
function close(){stop();const el=document.getElementById('blk');if(el)el.remove();document.body.style.overflow='';drawList()}
function stop(){if(timer){clearInterval(timer);timer=null}}
function start(){stop();cur.t0=Date.now()-(cur.sec||0)*1000;timer=setInterval(()=>{cur.sec=Math.floor((Date.now()-cur.t0)/1000);const t=document.getElementById('blkT');if(t)t.textContent=mmss(cur.sec)},500)}

function open(i){
  const d=C.data[i];cur={i,sec:0};
  const goal=`<ul class="gl"><li>① 물어볼 것<span>${d.ask.length}개</span></li><li>② 원인과 그 이유<span>${d.why.length}개</span></li><li>③ 보는 순서</li><li>④ 고객에게 할 말</li></ul>`;
  const r=load()[i]||{},q=qp(i),qok=q&&q.k===q.n;
  const steps=`<div class="stp"><span class="${r.read?'ok':''}">개념 ${r.read?'✓':'아직'}</span>${q?`<span class="${qok?'ok':''}">문제 ${q.k}/${q.n}</span>`:''}<span class="${r.done?'ok':''}">백지 ${r.last?r.last.s+'/'+r.last.n:'처음'}</span></div>`;
  const nudge=(!r.read||(q&&!qok))?`<p style="font-size:14px;color:#5b6475">개념을 읽고 문제를 풀고 오면 더 잘 써져요. 그래도 지금 써 봐도 돼요. 빠진 걸 아는 것도 공부예요.</p>`:'';
  const el=shell(`<div class="bc"><p style="color:#5b6475">고객이 이렇게 말해요</p><h2>"${esc(d.h)}"</h2><p>${plain(d.see)}</p>${steps}${nudge}</div>
   <div class="bc"><h3 style="margin-top:0">자료를 보지 말고 써 보세요</h3>${goal}<p style="color:#5b6475">시작하면 시간을 재요.</p>
   <button class="bb" data-m="hand">✍️ 종이·아이패드에 쓰기</button><button class="bb s" data-m="type">⌨️ 여기에 타자로 쓰기</button></div>`);
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{cur.mode=b.dataset.m;cur.mode==='hand'?hand():type()});
}
function hand(){
  const d=C.data[cur.i];
  shell(`<div class="bc"><h2>"${esc(d.h)}"</h2><p>종이나 아이패드에 쓰세요. 다 쓰면 아래 버튼을 눌러요.</p>
   <ul class="gl"><li>① 물어볼 것<span>${d.ask.length}개</span></li><li>② 원인과 그 이유<span>${d.why.length}개</span></li><li>③ 보는 순서</li><li>④ 고객에게 할 말</li></ul>
   <button class="bb" id="blkDone">다 썼어요 → 맞춰 보기</button></div>`,true);
  start();document.getElementById('blkDone').onclick=()=>{stop();check({})};
}
function type(){
  const d=C.data[cur.i],f=(k,n,ph)=>`<h3>${n}</h3><textarea data-k="${k}" placeholder="${ph}"></textarea>`;
  const el=shell(`<div class="bc"><h2>"${esc(d.h)}"</h2><p>칸마다 생각나는 대로 쓰세요. 한 줄에 하나씩 쓰면 보기 좋아요.</p>
   ${f('ask',`① 물어볼 것 (${d.ask.length}개)`,'예: 언제부터 그래요?')}
   ${f('why',`② 원인과 그 이유 (${d.why.length}개)`,'예: ○○ 때문 → 왜냐하면 …')}
   ${f('ord','③ 보는 순서','예: ○○ → ○○ → ○○')}
   ${f('say','④ 고객에게 할 말','예: "먼저 ○○부터 확인할게요."')}
   <button class="bb" id="blkDone">다 썼어요 → 맞춰 보기</button></div>`,true);
  start();
  el.querySelector('#blkDone').onclick=()=>{stop();const v={};el.querySelectorAll('textarea').forEach(t=>v[t.dataset.k]=t.value);check(v)};
}
function auto(i,v){
  const kw=C.kw[i]||{},on={};if(!Object.keys(v).length)return on;
  const A=norm(v.ask||''),W=norm(v.why||''),O=norm(v.ord||'');
  (kw.ask||[]).forEach((s,j)=>{if(has(A,s))on['ask'+j]=1});
  (kw.why||[]).forEach((s,j)=>{if(has(W,s))on['why'+j]=1});
  if(kw.ord){let p=-1,n=0;for(const s of kw.ord){let best=-1;s.forEach(k=>{const q=O.indexOf(norm(k),p+1);if(q>=0&&(best<0||q<best))best=q});if(best<0)break;p=best;n++}
    cur.ordN=n;cur.ordT=kw.ord.length;if(n===kw.ord.length)on.ord=1}
  return on;
}
function check(v){
  const i=cur.i,d=C.data[i],L=items(i),on=auto(i,v),typed=Object.keys(v).length;cur.v=v;cur.on=on;
  const mine=k=>typed&&v[k]&&v[k].trim()?`<div class="mine">내가 쓴 것: ${esc(v[k].trim())}</div>`:'';
  const row=(it,k)=>`<div class="it${on[k]?' on':''}" data-k="${k}"><i></i><div>${it.sec==='rsn'?`<small>이유</small>`:''}${esc(it.t)}${on[k]&&typed&&it.sec!=='rsn'&&it.sec!=='say'?' <span class="auto">자동</span>':''}</div></div>`;
  let h=`<div class="bc"><h2>맞춰 보기</h2><p>내가 <b>쓴 것만</b> 눌러서 ✓ 하세요.${typed?' 파란 \'자동\' 표시는 단어로 찾은 거라 틀릴 수 있어요. 눌러서 바꿔요.':''}</p></div>`;
  h+=`<div class="bc"><h3 style="margin-top:0">① 물어볼 것</h3>${mine('ask')}${L.filter(x=>x.sec==='ask').map(x=>row(x,'ask'+x.j)).join('')}</div>`;
  h+=`<div class="bc"><h3 style="margin-top:0">② 원인과 그 이유</h3><p style="color:#5b6475;font-size:14px">원인과 이유를 따로 체크해요. 이유는 뜻이 맞으면 ✓</p>${mine('why')}`+
     d.why.map((w,j)=>row(L.find(x=>x.sec==='why'&&x.j===j),'why'+j)+`<div class="rs">${row(L.find(x=>x.sec==='rsn'&&x.j===j),'rsn'+j)}</div>`).join('')+`</div>`;
  h+=`<div class="bc"><h3 style="margin-top:0">③ 보는 순서</h3>${mine('ord')}${typed&&cur.ordT?`<p style="font-size:14px;color:#5b6475">순서대로 찾은 단계: ${cur.ordN} / ${cur.ordT}</p>`:''}${row(L.find(x=>x.sec==='ord'),'ord')}</div>`;
  h+=`<div class="bc"><h3 style="margin-top:0">④ 고객에게 할 말</h3>${mine('say')}<p style="font-size:14px;color:#5b6475">말이 달라도 뜻이 같으면 ✓</p>${row(L.find(x=>x.sec==='say'),'say')}</div>`;
  h+=`<button class="bb" id="blkFin">채점 끝</button>`;
  const el=shell(h,true);
  el.querySelectorAll('.it').forEach(r=>r.onclick=()=>{const k=r.dataset.k;on[k]=on[k]?0:1;r.classList.toggle('on',!!on[k])});
  el.querySelector('#blkFin').onclick=result;
}
function result(){
  const i=cur.i,d=C.data[i],L=items(i),on=cur.on;
  const key=x=>x.sec==='ord'||x.sec==='say'?x.sec:x.sec+x.j;
  const got=L.filter(x=>on[key(x)]).length,n=L.length,full=got===n;
  const o=load(),r=o[i]||{},prev=r.last;r.last={s:got,n,sec:cur.sec,d:new Date().toISOString().slice(0,10)};
  if(!r.best||got>r.best.s||(got===r.best.s&&cur.sec<r.best.sec))r.best=r.last;if(full)r.done=1;o[i]=r;save(o);
  const miss=L.filter(x=>!on[key(x)]);
  const nm={ask:'물어볼 것',why:'원인',rsn:'이유',ord:'보는 순서',say:'할 말'};
  const el=shell(`<div class="bc"><h2>"${esc(d.h)}"</h2><div class="sc ${full?'ok':''}">${got} / ${n}</div>
   <p style="text-align:center">걸린 시간 ${mmss(cur.sec)}</p>
   ${prev?`<p style="text-align:center">지난번 ${prev.s}/${prev.n} → 이번 <b>${got}/${n}</b>${got>prev.s?` <b class="ok">(+${got-prev.s})</b>`:''}</p>`:''}
   <p style="text-align:center">${full?'<b class="ok">✅ 자료 없이 처음부터 끝까지 다 썼어요! 이 노트는 완성이에요.</b>':'빠진 것을 카드에서 <b>다시 읽고</b> 또 써 봐요. 다 쓰면 ✅ 완성이에요.'}</p></div>
   ${miss.length?`<div class="bc"><h3 style="margin-top:0">빠진 것 ${miss.length}개</h3><ul class="miss">${miss.map(x=>`<li><b>${nm[x.sec]}</b>${x.of?` (${esc(x.of)})`:''}: ${esc(x.t)}</li>`).join('')}</ul></div>`:''}
   <button class="bb" id="blkRe">다시 쓰기</button><button class="bb s" id="blkCard">카드 내용 다시 읽기</button>${C.showQuiz?'<button class="bb s" id="blkQz">② 이 증상 문제 다시 풀기</button>':''}<button class="bb s" id="blkList">목록으로</button>`);
  const qz=el.querySelector('#blkQz');if(qz)qz.onclick=()=>{close();C.showQuiz(i)};
  el.querySelector('#blkRe').onclick=()=>open(i);
  el.querySelector('#blkList').onclick=close;
  el.querySelector('#blkCard').onclick=()=>{close();if(C.showCard)C.showCard(i)};
}
function drawList(){
  const box=C.list&&document.getElementById(C.list);if(!box)return;const o=load();
  const done=C.data.filter((_,i)=>o[i]&&o[i].done).length;
  box.innerHTML=`<h2>✍️ 백지 노트 <small>증상 카드</small></h2>
   <p>개념과 점검 문제로 익힌 걸, <b>자료 없이 써 보며</b> 완성하는 곳이에요.</p>
   <p>고객 말만 보고 <b>물어볼 것·원인과 이유·보는 순서·할 말</b>을 써요. 종이·아이패드에 써도 되고 여기에 타자로 써도 돼요.</p>
   <p><b>${done} / ${C.data.length}</b> 노트 완성</p>
   <div class="blist">${C.data.map((d,i)=>{const r=o[i]||{},q=qp(i),qok=q&&q.k===q.n;return `<div class="brow${r.done?' done':''}"><button class="bh" data-blank="${i}">${r.done?'✅ ':''}"${esc(d.h)}"</button><div class="st">
     <button data-s="card" data-i="${i}" class="${r.read?'ok':''}"><b>개념</b>${r.read?'읽음 ✓':'읽기'}</button>
     ${q?`<button data-s="quiz" data-i="${i}" class="${qok?'ok':''}"><b>② 문제</b>${q.k}/${q.n}${qok?' ✓':''}</button>`:''}
     <button data-s="blank" data-i="${i}" class="${r.done?'ok':''}"><b>백지 노트</b>${r.last?`최근 ${r.last.s}/${r.last.n}`:'쓰기'}</button></div></div>`}).join('')}</div>`;
  box.querySelectorAll('[data-blank]').forEach(b=>b.onclick=()=>open(+b.dataset.blank));
  box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,s=b.dataset.s;
    if(s==='blank')open(i);else if(s==='card'&&C.showCard)C.showCard(i);else if(s==='quiz'&&C.showQuiz)C.showQuiz(i)});
}
function read(i){const o=load();if((o[i]||{}).read)return;(o[i]=o[i]||{}).read=1;save(o);drawList()}
window.BLANK={init(c){C=c;drawList();document.querySelectorAll('[data-blank]').forEach(b=>{if(!b.onclick)b.onclick=()=>open(+b.dataset.blank)})},open,read,refresh:drawList};
})();
