/* 점검 문제 (과목요약 공통)
   makeQuiz({box:'quiz', key:'align', list:[...]})
   문제 = {cat:'시험'|'어드바이저'|'상식', q:'질문', o:['정답','오답',...], why:'해설'}        ← 객관식(첫 번째가 정답, 화면에서는 섞임)
        = {cat:'...', q:'질문', a:['정답','같은 뜻 답',...], why:'해설'}                       ← 주관식
   g:'묶음 이름'을 넣으면 첫 화면에 묶음별 버튼이 생기고, 묶음에서는 틀린 문제가 조금 뒤에 다시 나온다.
   맞든 틀리든 답을 내면 정답과 해설이 나온다. 틀린 문제는 이 기기에 저장돼 '틀린 문제만'으로 다시 풀 수 있다. */
/* 긴 설명을 칸으로 나누는 공통 스크립트 (lib/split.js) */
try{var _sp=document.createElement('script');_sp.src='lib/split.js?v=2612312000';document.head.appendChild(_sp)}catch(e){}
function makeQuiz({box,key,list}){
  const el=document.getElementById(box),KEY='sumquiz_'+key;
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
  const save=o=>{try{localStorage.setItem(KEY,JSON.stringify(Object.assign(load(),o)))}catch(e){}};
  // 풀이 기록: 한 시도에서 '처음 낸 답'만 기록한다(같은 문제가 뒤에 다시 나와도 1회).
  // log: [문제번호, 맞음1/틀림0, 시각] · weak: {요약 줄 이름표: {n: 틀린 횟수, t: 마지막 시각}} (요약본의 ❌ 표시가 읽는다)
  // 요약 줄 연결: lib/link_<key>.js 의 {문제글 해시: 줄 이름표}. 파일이 없으면(404) 연결 없이 그냥 풀린다.
  const KH=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(36)};
  const kOf=x=>x.k||((window['QKMAP_'+key]||{})[KH(x.q)])||'';
  try{const sc=document.createElement('script');sc.src='lib/link_'+key+'.js?v=2612311900';sc.async=true;sc.onerror=()=>{};document.head.appendChild(sc)}catch(e){}
  const rec=(x,ok)=>{const s=load(),lg=(s.log||[]).slice();lg.push([x.id,ok?1:0,Date.now()]);if(lg.length>3000)lg.splice(0,lg.length-3000);
    const o={log:lg};
    const k=kOf(x);if(k&&!ok){const w=Object.assign({},s.weak),c=w[k]||{n:0};w[k]={n:c.n+1,t:Date.now()};o.weak=w}
    save(o)};
  // '뜻이 같아요 → 맞은 걸로'로 고치면 방금 기록도 맞은 걸로 되돌린다
  const undo=x=>{const s=load(),lg=(s.log||[]).slice();
    for(let i=lg.length-1;i>=0;i--)if(lg[i][0]===x.id){lg[i]=[lg[i][0],1,lg[i][2]];break}
    const o={log:lg};
    const k=kOf(x);if(k&&s.weak&&s.weak[k]&&s.weak[k].n>0){const w=Object.assign({},s.weak);w[k]={n:s.weak[k].n-1,t:s.weak[k].t};o.weak=w}
    save(o)};
  // 띄어쓰기·괄호·기호·대소문자 차이는 같은 답으로 본다
  const norm=s=>String(s).toLowerCase().replace(/\(\+\)/g,'+').replace(/\([^)]*\)/g,'').replace(/\.(?!\d)/g,'').replace(/[\s,·\-_/'"“”‘’]/g,'').replace(/(현상|입니다|이에요|예요|요)$/,'');
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  list.forEach((x,i)=>x.id=i);
  const cats=[...new Set(list.map(x=>x.cat))];
  const gs=[...new Set(list.map(x=>x.g).filter(Boolean))];
  let run=[],at=0,miss=[],right=0,total=0,loop=false,seen=new Set(),lastOk=false,grp='';

  // 🔖 다시 볼 문제: 맞혀도 내가 표시해 두는 목록 (아직 개념이 덜 익은 문제를 모아 보려고)
  const isStar=id=>(load().star||[]).includes(id);
  const flagText=(on,short)=>on?(short?'🔖 표시됨':'🔖 표시됨 · 누르면 해제'):'🔖 다시 볼래요';
  const flagHTML=(x,short)=>`<button type="button" class="qflag${isStar(x.id)?' on':''}">${flagText(isStar(x.id),short)}</button>`;
  function wireFlag(x){el.querySelectorAll('.qflag').forEach(b=>b.onclick=()=>{
    const s=new Set(load().star||[]);s.has(x.id)?s.delete(x.id):s.add(x.id);save({star:[...s]});
    const on=s.has(x.id);el.querySelectorAll('.qflag').forEach(c=>{c.classList.toggle('on',on);c.textContent=flagText(on,!!c.closest('.qtop'))})})}

  function home(){
    const s=load(),w=(s.wrong||[]).filter(i=>list[i]),st=(s.star||[]).filter(i=>list[i]),dn=new Set(s.done||[]);
    const gcs=cats.filter(c=>list.some(x=>x.cat===c&&x.g));
    el.innerHTML=`<h2>점검 문제</h2><p class="qlead">답을 내면 <b>맞든 틀리든</b> 정답과 해설이 나와요.</p>
      ${gcs.map((gc,i)=>`<h3>${gc} · ${gc==='시험'?'주제별로':'상황별로'} 익히기</h3>${i?'':'<p class="cond">틀린 문제는 조금 뒤에 다시 나와요. 맞힐 때까지요.</p>'}
      <div class="qstart qgrp">${[...new Set(list.filter(x=>x.cat===gc&&x.g).map(x=>x.g))].map(g=>{const a=list.filter(x=>x.g===g),k=a.filter(x=>dn.has(x.id)).length;return `<button data-g="${g}">${k===a.length?'✅ ':''}${g} <small>${k} / ${a.length} 맞힘</small></button>`}).join('')}
      <button data-g="#${gc}">🎲 섞어서 10문제 <small>${gc==='시험'?'아무 주제나':'아무 상황이나'}</small></button></div>`).join('')}${gcs.length?`<h3>한꺼번에 풀기</h3>`:''}
      <div class="qstart"><button data-c="*">전체 풀기 <small>${list.length}문제</small></button>
      ${cats.map(c=>`<button data-c="${c}">${c}용만 <small>${list.filter(x=>x.cat===c).length}문제</small></button>`).join('').replace('상식용만','상식만')}
      <button data-c="!" ${w.length?'':'disabled'}>틀린 문제만 <small>${w.length}문제</small></button>
      <button data-c="@" class="qstar" ${st.length?'':'disabled'}>🔖 다시 볼 문제 <small>${st.length}문제</small></button></div>
      <p class="cond">풀다가 헷갈리면 <b>🔖 다시 볼래요</b>를 눌러 두세요. 맞혀도 여기에 모여요. 이제 알겠으면 다시 눌러 해제해요.</p>
      ${s.last?`<p class="cond">지난번 점수: ${s.last}</p>`:''}`;
    el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;
      start(c==='*'?list:c==='!'?w.map(i=>list[i]):c==='@'?st.map(i=>list[i]):list.filter(x=>x.cat===c))});
    el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>group(b.dataset.g));
  }
  function group(g){start(g[0]==='#'?shuffle(list.filter(x=>x.g&&(g==='#'||x.cat===g.slice(1)))).slice(0,10):list.filter(x=>x.g===g),g)}
  function start(a,g){grp=g||'';loop=!!g;run=loop?a.slice():shuffle(a);total=a.length;seen=new Set();at=0;miss=[];right=0;show()}
  function head(x){return `<div class="qtop"><span>${at+1} / ${run.length}</span><i><b style="width:${(at/run.length*100).toFixed(1)}%"></b></i>${flagHTML(x,true)}<button class="qout">그만하기</button></div>`}
  function show(){
    const x=run[at];
    el.innerHTML=head(x)+`<div class="qcat">${x.g||x.cat} · ${x.o?(x.o.length===2&&x.o.includes('O')?'맞으면 O, 틀리면 X':'객관식'):'주관식'}</div><div class="qq">${x.q}</div><div class="qa"></div><div class="qr" aria-live="polite"></div>`;
    el.querySelector('.qout').onclick=home;wireFlag(x);
    const qa=el.querySelector('.qa');
    if(x.o){
      const ox=x.o.length===2&&x.o.includes('O'),o0=x.o.map((t,i)=>({t,ok:i===0})),opts=ox?o0.sort((a,b)=>a.t<b.t?-1:1):shuffle(o0);
      qa.innerHTML=opts.map((o,i)=>`<button class="qopt" data-i="${i}"><b>${i+1}</b><span>${o.t}</span></button>`).join('');
      qa.querySelectorAll('.qopt').forEach(b=>b.onclick=()=>{
        const ok=opts[+b.dataset.i].ok;
        qa.querySelectorAll('.qopt').forEach((c,i)=>{c.disabled=true;if(opts[i].ok)c.classList.add('good');else if(c===b)c.classList.add('no')});
        result(x,ok,x.o[0]);
      });
    }else{
      qa.innerHTML=`<form class="qform"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="답을 써 보세요" aria-label="답"><button>확인</button></form><button class="qskip">모르겠어요</button>`;
      const inp=qa.querySelector('input');
      const done=v=>{inp.disabled=true;qa.querySelectorAll('button').forEach(b=>b.disabled=true);inp.blur();
        result(x,!!v&&x.a.some(t=>norm(t)===norm(v)),x.a[0],v)};
      qa.querySelector('form').onsubmit=e=>{e.preventDefault();if(inp.value.trim())done(inp.value.trim())};
      qa.querySelector('.qskip').onclick=()=>done('');
    }
  }
  function result(x,ok,ans,typed){
    const first=!seen.has(x.id);seen.add(x.id);lastOk=ok;
    if(first){ok?right++:miss.push(x.id);rec(x,ok)}
    const r=el.querySelector('.qr');
    const paint=k=>{r.className='qr '+(k?'good':'no');r.innerHTML=`<div class="qv">${k?'⭕ 맞았어요':'❌ 아쉬워요'}</div><div class="qans">정답: <b>${ans}</b>${typed&&!ok?`<br><small>내 답: ${esc(typed)}</small>`:''}</div><div class="qwhy">${x.why}</div>${loop&&!k?'<p class="cond">이 문제는 조금 뒤에 다시 나와요.</p>':''}
      ${!k&&typed?'<button class="qmine">뜻이 같아요 → 맞은 걸로</button>':''}<button class="qnext">${at+1<run.length||(loop&&!k)?'다음 문제 →':'결과 보기'}</button>`;
      r.querySelector('.qnext').onclick=next;wireFlag(x);
      const m=r.querySelector('.qmine');if(m)m.onclick=()=>{lastOk=true;if(first){right++;miss=miss.filter(i=>i!==x.id);undo(x)}paint(true)};
    };
    paint(ok);
    // 저장: 맞히면 틀린 목록에서 빼고, 틀리면 넣는다
    r.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function next(){
    const x=run[at],w=new Set(load().wrong||[]);miss.includes(x.id)?w.add(x.id):w.delete(x.id);
    const d=new Set(load().done||[]);if(lastOk)d.add(x.id);save({wrong:[...w],done:[...d]});
    if(loop&&!lastOk)run.splice(Math.min(run.length,at+4),0,x);
    if(++at<run.length){show();el.scrollIntoView({behavior:'smooth',block:'start'});return}
    const s=`${right} / ${total}`,ng=gs[gs.indexOf(grp)+1];save({last:s});
    el.innerHTML=`<h2>결과</h2><div class="def"><em>${s}</em> 맞았어요</div>
      ${miss.length?`<p class="qlead"><b>다시 볼 문제</b></p><ul class="qmiss">${miss.map(i=>`<li>${list[i].q}<br><b>→ ${list[i].o?list[i].o[0]:list[i].a[0]}</b></li>`).join('')}</ul><div class="qstart"><button class="qre">틀린 문제만 다시</button>${gs.includes(grp)&&ng?`<button class="qng">다음 묶음: ${ng} →</button>`:''}<button class="qexit">📖 이 과목 정리본으로</button><button class="qidx">📚 과목 모음으로</button><button class="qh">문제 목록</button></div>`
      :`<p class="qlead">모두 맞았어요!</p><div class="qstart">${gs.includes(grp)&&ng?`<button class="qng">다음 묶음: ${ng} →</button>`:''}<button class="qexit">📖 이 과목 정리본으로</button><button class="qidx">📚 과목 모음으로</button><button class="qh">문제 목록</button></div>`}`;
    const re=el.querySelector('.qre');if(re)re.onclick=()=>start(miss.map(i=>list[i]),loop?'!':'');
    const gn=el.querySelector('.qng');if(gn)gn.onclick=()=>group(ng);
    el.querySelector('.qh').onclick=home;
    el.querySelector('.qidx').onclick=()=>{location.href='index.html'};
    el.querySelector('.qexit').onclick=()=>{const t=document.querySelector('#nav [data-p]');if(t){t.click();window.scrollTo(0,0)}};
    el.scrollIntoView({behavior:'smooth',block:'start'});
  }
  // 인쇄할 때만 보이는 문제지 + 정답
  const pr=document.createElement('div');pr.className='qprint';
  pr.innerHTML='<h2>점검 문제</h2><ol>'+list.map(x=>`<li>[${x.cat}] ${x.q}${x.o?`<div class="po">${x.o.slice().sort((a,b)=>a.length-b.length||a.localeCompare(b)).map((t,i)=>'①②③④⑤'[i]+' '+t).join(' &nbsp; ')}</div>`:'<div class="po">답: ______________</div>'}</li>`).join('')+'</ol><h2 class="pbreak">정답과 해설</h2><ol>'+list.map(x=>`<li><b>${x.o?x.o[0]:x.a[0]}</b> · ${x.why}</li>`).join('')+'</ol>';
  el.after(pr);
  home();
  return{group};
}

/* 키보드(2027-01-01 공통): 숫자 1~9로 보기를 고르고, 해설이 나온 뒤에는 Enter나 아무 글쇠로 다음 문제.
   페이지 안에 이미 있는 같은 기능과 겹쳐 두 번 넘어가지 않게, 먼저 받아서(capture) 처리하면 더 전달하지 않는다. */
/*QZ_KEYS*/document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  const q=document.getElementById('quiz');if(!q||!q.offsetParent)return;
  const nx=q.querySelector('.qr .qnext');
  if(nx){
    if(['Shift','Control','Alt','Meta','CapsLock','Tab','Escape','Process','Dead'].includes(e.key)||/^F\d+$/.test(e.key))return;
    e.preventDefault();e.stopPropagation();nx.click();
    const top=q.getBoundingClientRect().top+window.scrollY-80;window.scrollTo(0,top);return;
  }
  if(!/^[1-9]$/.test(e.key))return;
  const b=q.querySelectorAll('.qa .qopt')[+e.key-1];
  if(b&&!b.disabled){e.preventDefault();e.stopPropagation();b.click()}
},true);
