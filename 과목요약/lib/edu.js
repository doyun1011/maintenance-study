/* 교육자료 키트 공통 스크립트 (얼라인먼트 시뮬레이터 6페이지에서 추출, 2026-12-09)
   쓰는 법: <script src="lib/edu.js"></script> 를 페이지 스크립트보다 먼저 넣는다.
   전부 전역 함수라 페이지에서 바로 쓴다. 자세한 예시는 ../template.html */

/* ---------- 기본 ---------- */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const D2R=Math.PI/180;
const sgn=v=>v>0?1:v<0?-1:0;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// 키프레임: kf(시간, [[t,v],[t,v],...]) → 부드럽게 보간
function kf(u,k){for(let i=1;i<k.length;i++){if(u<=k[i][0]){const[t0,v0]=k[i-1],[t1,v1]=k[i];return v0+(v1-v0)*ease((u-t0)/((t1-t0)||1));}}return k[k.length-1][1]}
// 부호 붙인 각도 표시: +0.25° / −0.3°
const fmtDeg=(v,d=2)=>(v>0.0001?'+':v<-0.0001?'−':'')+Math.abs(v).toFixed(d).replace(/\.?0+$/,'')+'°';
const COL={L:'#2563eb',R:'#e0582b',ok:'#1f9d55',warn:'#d98b00',bad:'#d64545',grey:'#9aa3b2',ink:'#1d2330',sub:'#5b6475',body:'#d5dbe5',tire:'#2a2f3a'};

/* ---------- SVG 그리기 ---------- */
// 위에서 본 바퀴. deg = 바퀴 앞쪽 방향(시계방향 + = 오른쪽). o: {fill, ac(화살표색), al(화살표길이)}
function svgWheel(cx,cy,deg,W,H,o={}){
  let g=`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${deg.toFixed(2)})"><rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${W*0.3}" fill="${o.fill||COL.tire}"/>`;
  for(let y=-H/2+8;y<H/2-4;y+=9)g+=`<line x1="${-W/2+3}" y1="${y}" x2="${W/2-3}" y2="${y}" stroke="#4a5160" stroke-width="2"/>`;
  if(o.ac){const al=o.al||26;g+=`<line x1="0" y1="${-H/2+4}" x2="0" y2="${-H/2-al+11}" stroke="${o.ac}" stroke-width="3"/><path d="M0 ${-H/2-al} L-6 ${-H/2-al+11} L6 ${-H/2-al+11}Z" fill="${o.ac}"/>`;}
  return g+'</g>';
}
// 위에서 본 작은 차. w = {fl,fr,rl,rr: 바퀴 각도(차 기준 deg), oL,oR: 앞바퀴가 뒤로 밀린 양}
function svgCar(x,y,rot,col,op=1,sc=1,w={}){
  const wh=(xx,yy,d)=>`<g transform="translate(${xx} ${yy}) rotate(${(d||0).toFixed(2)})"><rect x="-4" y="-9" width="8" height="18" rx="2" fill="#111"/></g>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sc})" opacity="${op}">`+
  wh(-22,-25+(w.oL||0),w.fl)+wh(22,-25+(w.oR||0),w.fr)+wh(-22,26,w.rl)+wh(22,26,w.rr)+
  `<rect x="-19" y="-42" width="38" height="84" rx="11" fill="${col}"/><rect x="-14" y="-26" width="28" height="15" rx="4" fill="#cfe0f5"/><rect x="-13" y="22" width="26" height="10" rx="3" fill="#cfe0f5"/></g>`;
}
// 핸들(위 노란 점 = 12시). deg = 돌린 각도
function svgSteer(cx,cy,deg,r=44,ink=COL.ink){
  return `<g transform="rotate(${deg.toFixed(2)} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}" stroke-width="${r/4.4}"/><line x1="${cx-r}" y1="${cy}" x2="${cx+r}" y2="${cy}" stroke="${ink}" stroke-width="${r/6.3}"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy+r}" stroke="${ink}" stroke-width="${r/6.3}"/><circle cx="${cx}" cy="${cy}" r="${r/4}" fill="${ink}"/><circle cx="${cx}" cy="${cy-r}" r="${r/7}" fill="#f2c94c"/></g>`;
}
// 위에서 본 발자국. side 'L'|'R', ang = 발끝 방향(deg)
function svgFoot(x,y,ang,side,col){
  const m=side==='L'?-1:1;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${m} 1)"><path d="M0 -24 C10 -24 12 -10 10 2 C9 12 8 22 1 22 C-6 22 -8 14 -9 4 C-10 -8 -9 -24 0 -24Z" fill="${col}"/><circle cx="-6" cy="-27" r="3.2" fill="${col}"/><circle cx="0" cy="-29" r="3.2" fill="${col}"/><circle cx="6" cy="-27" r="3" fill="${col}"/></g>`;
}
// 화살표: (x,y)에서 deg 방향(0 = 위)으로 len
function svgArrow(x,y,deg,len,col,w=4){
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(2)})"><line x1="0" y1="0" x2="0" y2="${-len+12}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M0 ${-len} L${-w-4} ${-len+14} L${w+4} ${-len+14}Z" fill="${col}"/></g>`;
}
// 가로 화살표 (len 음수면 왼쪽)
function svgArrowH(x,y,len,col,w=5){
  if(Math.abs(len)<3)return'';const d=sgn(len),x2=x+len;
  return `<line x1="${x}" y1="${y}" x2="${x2-d*10}" y2="${y}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y} L${x2-d*14} ${y-8} L${x2-d*14} ${y+8}Z" fill="${col}"/>`;
}
// 세로 치수 화살표 y1→y2
function svgArrowV(x,y1,y2,col){
  if(Math.abs(y2-y1)<6)return'';const d=y2>y1?1:-1;
  return `<line x1="${x}" y1="${y1.toFixed(1)}" x2="${x}" y2="${(y2-d*7).toFixed(1)}" stroke="${col}" stroke-width="2.5"/><path d="M${x} ${y2.toFixed(1)} L${x-5} ${(y2-d*9).toFixed(1)} L${x+5} ${(y2-d*9).toFixed(1)}Z" fill="${col}"/>`;
}
// 위에서 본 도로(가운데 점선이 흐름). e = 초
function svgRoad(cx,w,e,top=34,h=240){
  let g=`<rect x="${cx-w/2}" y="${top}" width="${w}" height="${h}" rx="10" fill="#5d6470"/>`;const off=(e*60)%50;
  for(let yy=top-50+off;yy<top+h;yy+=50)if(yy>top)g+=`<rect x="${cx-2}" y="${yy.toFixed(1)}" width="4" height="22" fill="#fff" opacity=".5"/>`;
  return g;
}
const svgText=(x,y,t,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.anchor||'middle'}" font-size="${o.size||13}" font-weight="${o.bold?800:400}" fill="${o.col||COL.ink}"${o.op!=null?` opacity="${o.op}"`:''}>${t}</text>`;

/* ---------- 애니메이션: 보일 때만 돌리기 ---------- */
const EDU_AN={},EDU_VIS=new Set();
const EDU_IO=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?EDU_VIS.add(e.target.id):EDU_VIS.delete(e.target.id)));
// anim('svg아이디', t=>{...}) : t = performance.now() ms
function anim(id,fn){EDU_AN[id]=fn;EDU_IO.observe($(id));fn(0)}
(function loop(t){for(const k in EDU_AN)if(EDU_VIS.has(k))EDU_AN[k](t);requestAnimationFrame(loop)})(0);

/* ---------- '왜' 장면 넘기기 (진짜 멈춤 포함) ----------
 makeScenes({svg:'why',cap:'cap',dots:'dots',prev:'aPrev',next:'aNext',play:'aPlay',hint:'whyHint',
   caps:['장면1 설명',...], dur:[12,10,...], draw:[(e)=>svg문자열, ...]})
 draw 함수는 e(장면 시작 후 초)를 받아 SVG 내용을 돌려준다. 그림을 누르면 멈춤/재생. */
function makeScenes(o){
  const n=o.caps.length,W={sc:0,t0:0,play:true,pe:0};
  const setCap=()=>{$(o.cap).innerHTML=o.caps[W.sc];[...$(o.dots).children].forEach((b,i)=>b.classList.toggle('on',i===W.sc))};
  const go=(k,t)=>{W.sc=(k+n)%n;W.t0=t||performance.now();W.pe=0;setCap()};
  const toggle=()=>{const now=performance.now();if(W.play){W.pe=(now-W.t0)/1000;W.play=false}else{W.t0=now-W.pe*1000;W.play=true}
    $(o.play).textContent=W.play?'⏸ 멈춤':'▶ 재생';if(o.hint)$(o.hint).textContent=W.play?'그림을 누르면 멈춰요':'멈춤 · 그림을 누르면 이어서 재생'};
  $(o.dots).innerHTML='<b></b>'.repeat(n);
  [...$(o.dots).children].forEach((b,i)=>b.onclick=()=>go(i));
  $(o.prev).onclick=()=>go(W.sc-1);$(o.next).onclick=()=>go(W.sc+1);
  $(o.play).onclick=toggle;$(o.svg).onclick=toggle;$(o.svg).style.cursor='pointer';
  setCap();
  anim(o.svg,t=>{if(!W.t0)W.t0=t;let e=W.play?(t-W.t0)/1000:W.pe;if(W.play&&e>o.dur[W.sc]){go(W.sc+1,t);e=0}$(o.svg).innerHTML=o.draw[W.sc](e)});
  return {go,toggle,state:W};
}

/* ---------- 결과 칸 ---------- */
const badge=(k,t)=>`<span class="badge ${k}">${t}</span>`;
const bar=(p,k)=>`<div class="bar"><i class="${k}" style="width:${clamp(p,3,100)}%"></i></div>`;
const chain=(a,note)=>`<div class="chain">${a.map((x,i)=>(i?'<em>→</em>':'')+`<span>${x}</span>`).join('')}${note?`<small>${note}</small>`:''}</div>`;
/* makeResults('sym', ()=>[ {name:'쏠림', why:'pull', body:'배지·값 HTML', txt:'설명', chain:chain([...])}, ... ])
   '왜?' 버튼을 누르면 chain 이 펼쳐진다. 값이 바뀌면 반환된 함수를 다시 부른다. */
function makeResults(id,rows){
  const open=new Set();
  const render=()=>{$(id).innerHTML=rows().map(r=>`<div class="item"><span class="name">${r.name}${r.why?`<button class="why${open.has(r.why)?' on':''}" data-w="${r.why}">왜?</button>`:''}</span>${r.body||'<div></div>'}${r.txt?`<span class="txt">${r.txt}</span>`:''}${r.why&&open.has(r.why)?(r.chain||''):''}</div>`).join('')};
  $(id).addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){const k=b.dataset.w;open.has(k)?open.delete(k):open.add(k);render()}});
  render();return render;
}
// 슬라이더 연결: bindSliders([['sL','L'],['sR','R']], S, update)
function bindSliders(pairs,S,update){pairs.forEach(([id,key])=>$(id).addEventListener('input',e=>{S[key]=+e.target.value;update()}))}
// 프리셋 버튼: data-p="0.1,0.1" → keys 순서대로 넣기
function bindPresets(keys,S,update){document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{b.dataset.p.split(',').map(Number).forEach((v,i)=>{S[keys[i][1]]=v;$(keys[i][0]).value=v});update()})}
