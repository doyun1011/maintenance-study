/* 가솔린 전자제어 움직이는 그림 (2026-12-10). edu.js 다음에 불러온다.
   그림을 누르거나 ⏸ 버튼을 누르면 그 그림만 진짜로 멈춘다. */
(function(){
const T=(x,y,t,c,sz,an)=>svgText(x,y,t,{col:c||COL.ink,size:sz||16,bold:true,anchor:an||'middle'});
const PUR='#7c3aed',BLUE=COL.L,RED=COL.R,GRN=COL.ok,YEL='#f2b705';

/* 재생기: player('그림id', 초=>svg문자열) */
function player(id,draw){
  const el=$(id);if(!el)return;let on=true,acc=0,last=0;
  const btn=document.querySelector(`[data-pl="${id}"]`);
  const tg=()=>{on=!on;if(btn)btn.textContent=on?'⏸ 멈춤':'▶ 움직이기'};
  el.style.cursor='pointer';el.onclick=tg;if(btn)btn.onclick=tg;
  anim(id,t=>{const d=Math.min(100,t-last);last=t;if(on)acc+=d;el.innerHTML=draw(acc/1000)});
}
const box=(x,y,w,h,c,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${f||'#fff'}" stroke="${c}" stroke-width="3"/>`;

/* ---------- 1. 눈·귀 → 머리 → 손발 ---------- */
player('f_big',s=>{
  const u=s%12,k=u<4?0:u<8?1:2,hi=i=>i===k?YEL:'#c8ced8',fl=i=>i===k?'#fff7e0':'#fff';
  const cap=['페달을 밟았네!','연료를 더 줘야겠다','연료를 칙! 뿌려요'][k];
  const p=(u%4)/4,ax=k===0?118:k===1?238:0;
  return box(6,48,104,104,hi(0),fl(0))+box(128,48,104,104,hi(1),fl(1))+box(250,48,104,104,hi(2),fl(2))
   +T(58,36,'눈·귀',COL.sub,17)+T(180,36,'머리',COL.sub,17)+T(302,36,'손·발',COL.sub,17)
   +`<text x="58" y="102" font-size="38" text-anchor="middle">👂</text><text x="180" y="102" font-size="38" text-anchor="middle">🧠</text><text x="302" y="102" font-size="38" text-anchor="middle">💪</text>`
   +T(58,138,'센서',COL.ink,18)+T(180,138,'ECM',COL.ink,16)+T(302,138,'작동기',COL.ink,18)
   +(ax&&p>.55?`<circle cx="${ax-9+((p-.55)/.45)*20}" cy="100" r="8" fill="${RED}"/>`:'')
   +T(180,190,cap,RED,20);
});

/* ---------- 2. 산소센서 되먹임 ---------- */
const wave=x=>Math.tanh(3.2*Math.sin(x));           // +1 = 연료 많음
const V=x=>.5+.4*wave(x);
player('f_o2',s=>{
  const w=2*Math.PI/12,x=s*w,r=wave(x),rich=r>0;
  let g=T(90,26,rich?'연료가 많아요':'연료가 적어요',rich?RED:BLUE,18);
  // 배기관 + 산소 알갱이
  g+=`<rect x="0" y="44" width="180" height="70" fill="#e9edf3"/><path d="M0 44H180M0 114H180" stroke="${COL.grey}" stroke-width="4"/>`;
  g+=`<rect x="112" y="20" width="0" height="0"/><rect x="118" y="94" width="26" height="44" rx="6" fill="${COL.ink}"/>`+T(131,158,'산소센서',COL.ink,16);
  const n=Math.round(6-5*r);
  for(let i=0;i<n;i++){const px=((i*53+s*26)%190)-6,py=58+(i*29)%44;g+=`<circle cx="${px.toFixed(1)}" cy="${py}" r="7" fill="${BLUE}"/>`}
  g+=T(40,140,'파란 점',BLUE,15)+T(40,158,'= 산소',BLUE,15);
  // 엔진 컴퓨터 말풍선
  g+=box(206,30,150,84,rich?RED:BLUE,'#fff')+T(281,58,'ECM',COL.sub,15)+T(281,92,rich?'연료 줄여!':'연료 늘려!',rich?RED:BLUE,20);
  g+=T(281,146,(V(x)).toFixed(1)+'V',rich?RED:BLUE,26);
  // 파형
  const gy=v=>286-(v*104);
  g+=`<rect x="44" y="176" width="312" height="116" rx="8" fill="#fff" stroke="${COL.grey}" stroke-width="1.5"/>`;
  g+=T(38,gy(.9)+6,'0.9V',RED,15,'end')+T(38,gy(.1)+4,'0.1V',BLUE,15,'end');
  g+=`<path d="M44 ${gy(.45)}H356" stroke="${COL.grey}" stroke-dasharray="5 5"/>`;
  let d='';for(let i=0;i<=120;i++){const xx=x-(1-i/120)*2*Math.PI*1.7;d+=(i?'L':'M')+(44+i*2.4).toFixed(1)+' '+gy(V(xx)).toFixed(1)}
  g+=`<path d="${d}" fill="none" stroke="${PUR}" stroke-width="4" stroke-linejoin="round"/><circle cx="332" cy="${gy(V(x)).toFixed(1)}" r="9" fill="${YEL}" stroke="${COL.ink}" stroke-width="2"/>`;
  return g;
});

/* ---------- 3. 촉매 앞뒤 ---------- */
let catBad=false;
document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{catBad=b.dataset.cat==='1';
  document.querySelectorAll('[data-cat]').forEach(c=>c.classList.toggle('on',c===b));
  $('c_cat').innerHTML=catBad?'뒤쪽도 앞쪽처럼 <b>출렁출렁</b> → <b style="color:var(--bad)">촉매가 일을 안 해요</b>':'뒤쪽은 <b>거의 일직선</b> → <b style="color:var(--ok)">촉매가 일을 잘해요</b>'});
player('f_cat',s=>{
  const g1=(y,f,c,t)=>{let d='';for(let i=0;i<=150;i++){d+=(i?'L':'M')+(100+i*1.7).toFixed(1)+' '+(y-f(s*1.3-(150-i)*.075)*64).toFixed(1)}
    return `<rect x="98" y="${y-72}" width="258" height="80" rx="8" fill="#fff" stroke="${COL.grey}" stroke-width="1.5"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4"/>`+T(48,y-40,t[0],c,18)+T(48,y-18,t[1],COL.sub,15)};
  return g1(84,V,PUR,['촉매 앞','B1S1'])+`<rect x="20" y="104" width="56" height="30" rx="10" fill="${catBad?'#f5c6c6':'#cfe9d8'}" stroke="${catBad?COL.bad:GRN}" stroke-width="3"/>`+T(48,125,'촉매',COL.ink,15)
    +g1(212,catBad?x=>V(x-.5):x=>.68+.025*Math.sin(x*.6),catBad?COL.bad:GRN,['촉매 뒤','B1S2']);
});

/* ---------- 4. 핫 필름 ↔ 맵 ---------- */
player('g_hot',s=>{
  const a=.5-.5*Math.cos(s*2*Math.PI/12);let g=`<rect y="30" width="200" height="90" fill="#eef3fb"/>`;
  for(let i=0;i<4+a*10;i++){g+=`<circle cx="${((i*37+s*(20+60*a))%210-5).toFixed(1)}" cy="${42+(i*23)%68}" r="5" fill="${BLUE}" opacity=".75"/>`}
  const c=`rgb(${Math.round(229-110*a)},${Math.round(80+60*a)},${Math.round(50+150*a)})`;
  return g+`<rect x="90" y="44" width="20" height="62" rx="5" fill="${c}" stroke="${COL.ink}" stroke-width="2"/>`+T(100,22,a>.5?'바람 셈 → 식어요':'바람 약함 → 뜨거워요',a>.5?BLUE:RED,18)+T(100,143,'뜨거운 막',COL.ink,17);
});
player('g_map',s=>{
  const a=.5-.5*Math.cos(s*2*Math.PI/12),v=1.2+2.8*a;
  return `<rect y="44" width="200" height="60" fill="#eef3fb"/><path d="M0 44H200M0 104H200" stroke="${COL.grey}" stroke-width="4"/>`
   +`<rect x="-4" y="-28" width="8" height="56" rx="4" fill="${COL.ink}" transform="translate(64 74) rotate(${(84*a+4).toFixed(1)})"/>`
   +`<rect x="134" y="22" width="30" height="26" rx="5" fill="${PUR}"/><circle cx="149" cy="${35}" r="5" fill="#fff"/>`
   +T(100,20,a>.5?'':'',COL.ink,16)+T(66,130,a>.5?'밸브 열림':'밸브 닫힘',COL.ink,18)+T(156,130,v.toFixed(1)+'V',PUR,20)+T(66,24,a>.5?'빨림 약함':'빨림 셈',a>.5?BLUE:RED,17);
});

/* ---------- 5. 페달 ---------- */
let ped=0;
function drawPed(s){
  const p=ped/100;let g='';
  // 페달과 발
  g+=`<path d="M12 168H78" stroke="${COL.ink}" stroke-width="4"/><g transform="translate(24 164) rotate(${(-52+34*p).toFixed(1)})"><rect x="0" y="-9" width="66" height="12" rx="6" fill="${RED}"/></g>`+T(48,196,'페달',COL.ink,17);
  g+=`<path d="M84 110H112" stroke="${BLUE}" stroke-width="4"/><path d="M122 110l-12 -7v14z" fill="${BLUE}"/>`+T(98,94,'신호',BLUE,15);
  g+=box(126,78,94,66,COL.ink,'#fff')+T(173,118,'ECM',COL.ink,20);
  g+=`<path d="M222 110H246" stroke="${GRN}" stroke-width="4"/><path d="M258 110l-12 -7v14z" fill="${GRN}"/>`+T(238,94,'명령',GRN,15);
  // 공기 길과 문
  g+=`<rect x="266" y="10" width="76" height="200" fill="#eef3fb"/><path d="M266 10V210M342 10V210" stroke="${COL.grey}" stroke-width="5"/>`;
  const n=Math.round(2+12*p);
  for(let i=0;i<n;i++){const y=(i*41+s*(20+110*p))%210;g+=`<circle cx="${280+(i*19)%50}" cy="${y.toFixed(1)}" r="5" fill="${BLUE}" opacity=".8"/>`}
  g+=`<g transform="translate(304 110) rotate(${(6+80*p).toFixed(1)})"><rect x="-35" y="-5" width="70" height="10" rx="5" fill="${COL.ink}"/></g><circle cx="304" cy="110" r="6" fill="${YEL}"/>`;
  return g+T(304,232,'스로틀 밸브',COL.ink,17)+T(304,-100,'');
}
function pedOut(){
  const p=ped/100,f=(a,b)=>(a+(b-a)*p).toFixed(1)+'V',a1=.8+3.3*p;
  $('ped_out').innerHTML=`<tr><td>APS 1</td><td><b>${a1.toFixed(1)}V</b></td></tr><tr><td>APS 2</td><td><b>${(a1/2).toFixed(1)}V</b> <small>← 1번의 절반</small></td></tr><tr><td>TPS 1</td><td><b>${f(.6,4.1)}</b></td></tr><tr><td>TPS 2</td><td><b>${f(4.4,.9)}</b> <small>← 둘을 더하면 5V</small></td></tr>`;
}
if($('f_ped')){player('f_ped',drawPed);const sl=$('ped');sl.oninput=()=>{ped=+sl.value;pedOut()};pedOut()}

/* ---------- 6. 톤 휠 ---------- */
let hall=true;
document.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{hall=b.dataset.ck==='h';
  document.querySelectorAll('[data-ck]').forEach(c=>c.classList.toggle('on',c===b));
  $('c_ck').innerHTML=hall?'<b>네모난</b> 신호(디지털). 전기를 <b>받아야</b> 일해요':'<b>물결</b> 신호(아날로그). 전기를 <b>스스로</b> 만들어요'});
player('f_ck',s=>{
  const rot=s*360/16,cx=120,cy=104,R0=74,R1=90;let g='<g transform="translate('+cx+' '+cy+') rotate('+rot.toFixed(2)+')">'+`<circle r="${R0}" fill="#dfe4ec"/>`;
  for(let i=0;i<60;i++)g+=`<rect x="${R0-2}" y="-2.6" width="${R1-R0}" height="5.2" transform="rotate(${i*6})" fill="${i>=58?'none':COL.ink}" ${i>=58?`stroke="${COL.bad}" stroke-width="1.6" stroke-dasharray="3 2"`:''}/>`;
  const la=(rot+58.5*6)*Math.PI/180;g+='</g>'+T(cx+44*Math.cos(la),cy+44*Math.sin(la)+5,'빠진 2개',COL.bad,15);
  g+=`<circle cx="${cx}" cy="${cy}" r="12" fill="${COL.grey}"/><rect x="214" y="88" width="62" height="32" rx="7" fill="${PUR}"/>`+T(245,110,'센서','#fff',16)+T(312,104,hall?'홀':'인덕티브',PUR,16);
  // 파형: 센서를 지나는 각도 = -rot
  const at=a=>{a=((a%360)+360)%360;const k=Math.round(a/6)%60,off=(a-Math.round(a/6)*6);
    if(hall)return (k<58&&Math.abs(off)<1.6)?1:0;
    const gap=(a>343.5&&a<357)?1:0;return gap?.5+.12*Math.sin((a-343.5)/13.5*2*Math.PI):.5+.42*Math.sin((a%6)/6*2*Math.PI)};
  g+=`<rect x="4" y="208" width="352" height="78" rx="8" fill="#fff" stroke="${COL.grey}" stroke-width="1.5"/>`;let d='';
  for(let i=0;i<=700;i++){const a=-rot+(700-i)/700*96;d+=(i?'L':'M')+(4+i*352/700).toFixed(1)+' '+(274-at(a)*54).toFixed(1)}
  return g+`<path d="${d}" fill="none" stroke="${PUR}" stroke-width="2.4"/>`;
});

/* ========== 연료·밸브·증발가스 (2026-12-10 추가) ========== */
const ORG='#e8730c';
/* 꺾은선 위의 점: u = 0~1 */
function along(P,u){let L=[],sum=0;for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(l);sum+=l}
  let d=u*sum;for(let i=0;i<L.length;i++){if(d<=L[i]){const k=d/L[i];return[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k]}d-=L[i]}return P[P.length-1]}
const dots=(P,s,n,sec,c,r)=>{let g='';for(let i=0;i<n;i++){const[x,y]=along(P,(s/sec+i/n)%1);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r||5}" fill="${c}"/>`}return g};
const pipe=(P,w)=>{const d='M'+P.map(p=>p.join(' ')).join('L');return `<path d="${d}" fill="none" stroke="${COL.grey}" stroke-width="${w+5}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linejoin="round"/>`};
/* 밸브: 열리면 초록(길이 보임), 닫히면 빨강(길을 막음) */
const vlv=(x,y,open,vert)=>`<circle cx="${x}" cy="${y}" r="17" fill="${open?'#e3f6ea':'#fde4e4'}" stroke="${open?GRN:COL.bad}" stroke-width="4"/><rect x="${x-12}" y="${y-3}" width="24" height="6" rx="3" fill="${open?GRN:COL.bad}" transform="rotate(${(open===!!vert)?90:0} ${x} ${y})"/>`;
/* 버튼 묶음: data-이름="값" */
function picks(attr,cb){const bs=document.querySelectorAll(`[data-${attr}]`);bs.forEach(b=>b.onclick=()=>{bs.forEach(c=>c.classList.toggle('on',c===b));cb(b.dataset[attr])})}

/* ---------- 7. 증발가스: PCSV·CCV ---------- */
let ev='park',ev0=null;
const EVC={park:'<b>PCSV 닫힘 · CCV 열림</b><br>휘발유 증기를 캐니스터에 <b>모아 둬요</b>',
 purge:'<b>PCSV 열림 · CCV 열림</b><br>바깥 공기가 증기를 밀어 <b>엔진에서 태워요</b>',
 ok:'<b>CCV를 닫아 밀봉</b>하고 압력을 봐요<br>압력이 거의 그대로 → <b style="color:var(--ok)">안 새요</b>',
 leak:'어딘가 새면 압력이 <b>금방 돌아와요</b><br>→ <b style="color:var(--bad)">MIL이 켜질 수 있어요</b>'};
picks('ev',m=>{ev=m;ev0=null;$('c_ev').innerHTML=EVC[m]});
player('f_ev',s0=>{
  if(ev0===null||s0<ev0)ev0=s0;const s=s0-ev0,test=ev==='ok'||ev==='leak',u=s%22,vac=test&&u<9;
  const pO=ev==='purge'||vac,cO=!test;
  const pV=[[90,212],[90,160],[222,160],[222,212]],pP=[[258,212],[258,36],[112,36]],pA=[[356,250],[270,250]];
  let g=`<rect x="100" y="14" width="256" height="44" fill="#eef3fb"/><path d="M100 14H356M100 58H356" stroke="${COL.grey}" stroke-width="4"/>`;
  g+=pipe(pV,10)+pipe([[258,204],[258,58]],10)+pipe(pA,10);
  g+=`<path d="M250.500 58h15" stroke="#eef3fb" stroke-width="6"/>`;
  g+=box(6,8,94,56,COL.ink,'#fff')+T(53,43,'엔진',COL.ink,19)+T(196,78,'흡기관',COL.sub,15)+`<rect x="-21" y="-4" width="42" height="8" rx="4" fill="${COL.ink}" transform="translate(314 36) rotate(${ev==='park'?86:ev==='purge'?40:70})"/>`+T(314,78,'스로틀 밸브',COL.sub,15);
  // 탱크
  const air=ev==='leak'&&!vac;
  g+=`<rect x="10" y="200" width="150" height="80" rx="12" fill="#fff" stroke="${COL.ink}" stroke-width="3"/><path d="M12 240h146v28a10 10 0 0 1 -10 10H22a10 10 0 0 1 -10 -10z" fill="#f7cf8f"/>`+T(85,268,'연료탱크',COL.ink,16);
  for(let i=0;i<6;i++)g+=`<circle cx="${24+i*24}" cy="${(232-((s*7+i*9)%26)).toFixed(1)}" r="4.500" fill="${ORG}" opacity=".85"/>`;
  g+=`<rect x="24" y="184" width="28" height="18" rx="4" fill="${PUR}"/>`+T(38,176,'FTPS',PUR,15);
  // 캐니스터
  const full=ev==='park'?Math.min(1,.15+s/16):ev==='purge'?Math.max(.1,1-s/14):.5,N=Math.round(full*20);
  g+=`<rect x="196" y="200" width="86" height="80" rx="10" fill="#3b4250" stroke="${COL.ink}" stroke-width="3"/>`;
  for(let i=0;i<20;i++)g+=`<circle cx="${208+(i%5)*15.500}" cy="${214+Math.floor(i/5)*17}" r="5" fill="${i<N?ORG:'#5a6374'}"/>`;
  g+=T(239,298,'캐니스터',COL.ink,16);
  // 흐름
  if(ev==='park')g+=dots(pV,s,6,9,ORG);
  if(ev==='purge')g+=dots(pA,s,4,4,BLUE)+dots(pP,s,10,7,ORG);
  if(vac)g+=dots(pV,s,6,5,ORG)+dots(pP,s,10,6,ORG);
  if(air)g+=dots([[190,186],[150,206]],s,3,2.5,BLUE)+T(176,178,'샘!',COL.bad,17);
  // 밸브
  g+=vlv(258,112,pO,true)+T(282,106,'PCSV',COL.ink,17,'start')+T(282,127,pO?'열림':'닫힘',pO?GRN:COL.bad,17,'start');
  g+=vlv(320,250,cO,false)+T(320,226,'CCV',COL.ink,17)+T(320,290,cO?'열림':'닫힘',cO?GRN:COL.bad,17);
  // 말
  const cap=ev==='park'?['시동 꺼짐','증기를 모아요']:ev==='purge'?['달리는 중','모은 증기를 태워요']:vac?['PCSV만 열어요','탱크 속이 빨려요']:u<15?['둘 다 닫아요','압력을 지켜봐요']:ev==='ok'?['압력이 그대로','안 새요 👍']:['압력이 돌아왔어요','새고 있어요!'];
  g+=T(120,98,cap[0],COL.sub,16)+T(120,124,cap[1],(ev==='leak'&&u>=15)?COL.bad:RED,18);
  // 압력 그래프 / 설명
  if(test){
    const pr=x=>x<9?Math.exp(-x/2.6):(a=>ev==='ok'?.03+.1*(x-9)/13:.03+.9*(1-Math.exp(-(x-9)/2.6)))(0);
    g+=`<rect x="64" y="308" width="290" height="62" rx="8" fill="#fff" stroke="${COL.grey}" stroke-width="1.5"/>`+T(58,324,'대기압',COL.sub,15,'end')+T(58,364,'낮음',COL.sub,15,'end');
    let d='';for(let i=0;i<=100;i++){const x=u*i/100;d+=(i?'L':'M')+(68+x*12.7).toFixed(1)+' '+(362-pr(x)*46).toFixed(1)}
    g+=`<path d="${d}" fill="none" stroke="${ev==='leak'?COL.bad:GRN}" stroke-width="4"/><circle cx="${(68+u*12.7).toFixed(1)}" cy="${(362-pr(u)*46).toFixed(1)}" r="7" fill="${YEL}" stroke="${COL.ink}" stroke-width="2"/>`;
  }else g+=`<circle cx="92" cy="338" r="7" fill="${ORG}"/>`+T(106,344,'휘발유 증기',COL.ink,16,'start')+`<circle cx="222" cy="338" r="7" fill="${BLUE}"/>`+T(236,344,'바깥 공기',COL.ink,16,'start');
  return g;
});

/* ---------- 8. 연료 뿌리는 곳 ---------- */
let inj='tbi';
picks('inj',m=>{inj=m;$('c_inj').innerHTML={tbi:'<b>TBI</b>: 스로틀 밸브 쪽에서 <b>한꺼번에</b> 뿌려요',mpi:'<b>MPI</b>: 실린더 <b>입구(흡기 밸브 앞)</b>마다 뿌려요',gdi:'<b>GDI</b>: 실린더 <b>안</b>에 바로 뿌려요'}[m]});
player('f_inj',s=>{
  const py=178+14*Math.sin(s*2*Math.PI/8);
  let g=`<path d="M10 52H292V112H262V100H10z" fill="#eef3fb"/><path d="M10 52H292V112M10 100H262V112" fill="none" stroke="${COL.grey}" stroke-width="5"/>`;
  g+=`<path d="M236 216V112H346V216" fill="#fff" stroke="${COL.ink}" stroke-width="5"/><path d="M264 112H290" stroke="#fff" stroke-width="7"/><rect x="240" y="${py.toFixed(1)}" width="102" height="28" rx="4" fill="${COL.grey}"/>`;
  g+=`<path d="M277 40V118" stroke="${COL.ink}" stroke-width="4"/><path d="M262 124h30l-9 -8h-12z" fill="${COL.ink}"/>`;
  g+=`<rect x="-24" y="-4" width="48" height="8" rx="4" fill="${COL.ink}" transform="translate(96 76) rotate(62)"/>`+T(96,132,'스로틀 밸브',COL.ink,15)+T(277,30,'흡기 밸브',COL.ink,15)+T(291,236,'실린더',COL.ink,16);
  const I={tbi:[44,42,0,[[44,58],[60,78],[250,78],[277,100],[290,150]],9,7],mpi:[216,42,-30,[[222,58],[272,96],[290,150]],6,3.5],gdi:[238,150,-75,[[250,153],[330,166]],6,2.5]}[inj];
  g+=dots(I[3],s,I[4],I[5],ORG,4.5);
  g+=`<g transform="translate(${I[0]} ${I[1]}) rotate(${I[2]})"><rect x="-9" y="-28" width="18" height="32" rx="4" fill="${RED}"/><path d="M-5 4h10l-3 9h-4z" fill="${RED}"/></g>`+(inj==='gdi'?T(200,176,'인젝터',RED,15):T(I[0]+(inj==='tbi'?14:-12),I[1]-14,'인젝터',RED,15,inj==='tbi'?'start':'end'));
  return g;
});

/* ---------- 9. 밸브 타이밍·듀레이션·리프트 ---------- */
let cv='t';
picks('cv',m=>{cv=m;$('c_cv').innerHTML={t:'<b>CVVT</b>: 여닫는 <b>때</b>가 옆으로 움직여요',d:'<b>CVVD</b>: 열려 있는 <b>시간</b>이 길어져요',l:'<b>CVVL</b>: 열리는 <b>높이</b>가 달라져요'}[m]});
player('f_cv',s=>{
  const k=.5-.5*Math.cos(s*2*Math.PI/14),c=170+(cv==='t'?44*k:0),w=56+(cv==='d'?40*k:0),h=62+(cv==='l'?56*k:0);
  const f=(x,c,w,h)=>Math.abs(x-c)<w?h*(.5+.5*Math.cos((x-c)/w*Math.PI)):0;
  const X=x=>96+x,cur=(c,w,h,col,dash,sw)=>{let d='';for(let x=0;x<=256;x+=2)d+=(x?'L':'M')+X(x)+' '+(176-f(x,c-40,w,h)).toFixed(1);return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}"${dash?' stroke-dasharray="6 5"':''}/>`};
  const ph=(s%7)/7*256,lift=f(ph,c-40,w,h);
  let g=`<rect x="96" y="20" width="258" height="160" rx="8" fill="#fff" stroke="${COL.grey}" stroke-width="1.5"/>`+cur(170,56,62,COL.grey,1,3)+cur(c,w,h,PUR,0,5);
  g+=`<circle cx="${X(ph).toFixed(1)}" cy="${(176-lift).toFixed(1)}" r="8" fill="${YEL}" stroke="${COL.ink}" stroke-width="2"/>`+T(225,204,'시간 →',COL.sub,15)+T(104,40,'밸브 열린 높이',COL.sub,15,'start');
  // 밸브 그림
  const dy=lift*.45;
  g+=`<path d="M4 96H28L34 112M88 96H64L58 112" fill="none" stroke="${COL.grey}" stroke-width="6"/><g transform="translate(0 ${dy.toFixed(1)})"><path d="M46 34V106" stroke="${COL.ink}" stroke-width="6"/><path d="M30 118h32l-11 -12h-10z" fill="${COL.ink}"/></g>`+T(46,196,lift>3?'열림':'닫힘',lift>3?GRN:COL.bad,17);
  return g;
});

/* ---------- 10. VICS ---------- */
let vi='low';
picks('vi',m=>{vi=m;$('c_vi').innerHTML=m==='low'?'천천히 달릴 때: <b>긴 길</b> → 밟으면 힘 있게':'빨리 달릴 때: <b>짧은 길</b> → 공기를 많이'});
player('f_vi',s=>{
  const A=[[8,110],[84,110],[116,34],[236,34],[268,110],[300,110]],B=[[8,110],[300,110]],hi=vi==='high';
  let g=pipe(A,24)+pipe(B,24)+`<path d="M6 110H300" stroke="#fff" stroke-width="24"/>`;
  g+=`<rect x="-20" y="-5" width="40" height="10" rx="5" fill="${hi?GRN:COL.bad}" transform="translate(176 110) rotate(${hi?0:90})"/>`+T(176,152,hi?'VICS 밸브 열림':'VICS 밸브 닫힘',hi?GRN:COL.bad,17);
  return g+dots(hi?B:A,s,hi?11:9,hi?4:9,BLUE,6)+box(298,78,58,64,COL.ink,'#fff')+T(327,116,'엔진',COL.ink,17)+T(176,hi?94:20,hi?'':'긴 길',BLUE,16);
});

/* ---------- 11. MIL ---------- */
picks('mil',m=>{const b=$('milbox');b.className='milbox '+m;$('c_mil').innerHTML={
 key:'<b>시동 전, 키만 켰을 때</b><br>켜지는 게 <b style="color:var(--ok)">정상</b>이에요. 전구가 살아 있는지 보여 주는 거예요. 요즘 차는 <b>약 3초 뒤</b> 꺼져요(설명서). 교재는 "시동을 걸면 꺼짐"으로 써요. 안 켜지면 MIL 전구나 배선을 의심해요.',
 run:'<b>시동을 건 뒤</b><br>꺼져야 <b style="color:var(--ok)">정상</b>이에요.',
 on:'<b>시동을 걸어도 계속 켜짐</b><br>고장을 찾았다는 뜻이에요. 차가 평소 같아도 <b>빨리 점검을 예약</b>해요. 심하게 떨리거나 힘이 없으면 <b>세우고 견인</b>을 권해요.',
 blink:'<b>깜빡임</b><br>아주 급해요. 보통 실화(불이 안 붙음)이고 <b style="color:var(--bad)">촉매가 상할 수 있어요</b>. 안전한 곳에 세우고 견인을 권해요.'}[m]});
/* ---------- 헤드 개스킷 손상 (과열 카드, 2026-12-15) ---------- */
player('f_hg',s=>{
  const D=11,sc=Math.floor(s/D)%5,e=s%D,OR='#f97316',INK=COL.ink;
  const cap=['① 정상: 개스킷이 막아 줘요','② 개스킷에 틈이 생기면','③ 거품이 보조 탱크로','④ 그래서 과열돼요','⑤ 반대로 냉각수가 새면'][sc];
  const sub=['파랑=냉각수, 검은 띠=개스킷','주황 폭발 가스가 틈으로 새요','탱크에 거품이 계속 올라와요','물은 줄고 거품은 열을 못 옮겨요','냉각수가 타서 흰 연기·단 냄새'][sc];
  const pl=(P,k)=>{let L=[],T0=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(d);T0+=d}
    let r=k*T0;for(let i=0;i<L.length;i++){if(r<=L[i]){const f=r/L[i];return[P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f]}r-=L[i]}return P[P.length-1]};
  const ph=(s%1.6)/1.6,py=200+20*(1-Math.cos(ph*2*Math.PI)),boom=ph<.22?1-ph/.22:0;
  let g=T(180,26,cap,sc===0?GRN:RED,20);
  // 보조 탱크
  const lv=sc===3?62+24*(e/D):62;
  g+=`<rect x="280" y="48" width="70" height="52" rx="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="282" y="${lv}" width="66" height="${98-lv}" fill="${BLUE}" opacity=".8"/>`;
  g+=T(236,82,'보조 탱크',COL.sub,16);
  g+=`<rect x="288" y="98" width="10" height="22" fill="${BLUE}" opacity=".8"/>`;
  // 헤드·블록·개스킷
  g+=`<rect x="20" y="110" width="320" height="60" fill="#cbd5e1" stroke="${INK}" stroke-width="2"/><rect x="20" y="178" width="320" height="122" fill="#cbd5e1" stroke="${INK}" stroke-width="2"/>`;
  g+=`<rect x="60" y="118" width="35" height="172" fill="${BLUE}" opacity=".85"/><rect x="265" y="118" width="35" height="172" fill="${BLUE}" opacity=".85"/>`;
  g+=`<rect x="165" y="110" width="20" height="32" fill="#f1f5f9"/><rect x="130" y="140" width="100" height="160" fill="#f8fafc"/>`;
  const bad=sc>0;
  [[20,60],[95,130],[300,340]].forEach(([a,b])=>g+=`<rect x="${a}" y="170" width="${b-a}" height="8" fill="#111"/>`);
  if(bad)g+=`<rect x="230" y="170" width="8" height="8" fill="#111"/><rect x="257" y="170" width="8" height="8" fill="#111"/><circle cx="247" cy="174" r="${12+2*Math.sin(s*6)}" fill="none" stroke="${RED}" stroke-width="3"/>`+T(247,214,'틈',RED,19);
  else g+=`<rect x="230" y="170" width="35" height="8" fill="#111"/>`;
  g+=T(40,146,'헤드',INK,17)+T(40,245,'블록',INK,17);
  // 냉각수 흐름(흰 점)
  if(sc!==3)for(let i=0;i<6;i++){const y=290-((s*25+i*29)%170);g+=`<circle cx="77" cy="${y.toFixed(1)}" r="3" fill="#fff"/><circle cx="282" cy="${(290-((s*25+i*29+14)%170)).toFixed(1)}" r="3" fill="#fff"/>`}
  // 피스톤·폭발
  g+=`<rect x="134" y="${py.toFixed(1)}" width="92" height="46" rx="4" fill="#94a3b8" stroke="${INK}" stroke-width="2"/>`+T(180,py+29,'피스톤',INK,16);
  if(boom>0)g+=`<ellipse cx="180" cy="${(py-25).toFixed(1)}" rx="${(46*boom).toFixed(1)}" ry="${(20*boom).toFixed(1)}" fill="${OR}" opacity=".85"/>`;
  // ② ③ 폭발 가스 거품
  if(sc===1||sc===2){const P=sc===1?[[220,165],[247,174],[272,172],[282,130]]:[[220,165],[247,174],[272,172],[282,130],[293,118],[293,100],[315,84]];
    for(let i=0;i<6;i++){const k=((s/3)+i/6)%1,[x,y]=pl(P,k);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${OR}" stroke="${INK}" stroke-width="1"/>`}}
  if(sc===2||sc===3)for(let i=0;i<5;i++){const k=((s/2)+i/5)%1;g+=`<circle cx="${292+i*11}" cy="${(98-k*(98-lv-4)).toFixed(1)}" r="4" fill="#fff" stroke="${INK}" stroke-width="1"/>`}
  // ④ 과열: 거품 덩어리 + 온도계
  if(sc===3){const h=20+40*(e/D);g+=`<rect x="265" y="118" width="35" height="${h.toFixed(1)}" fill="#fff" stroke="${OR}" stroke-width="2"/>`+T(282,118+h/2+5,'거품',OR,14);
    const t=Math.min(1,.35+.6*(e/D)),a=Math.PI*(1-t);
    g+=`<path d="M52,96 A38,38 0 0 1 128,96" fill="none" stroke="${COL.grey}" stroke-width="8"/><path d="M116,69 A38,38 0 0 1 128,96" fill="none" stroke="${RED}" stroke-width="8"/>`
      +`<line x1="90" y1="96" x2="${(90+32*Math.cos(a)).toFixed(1)}" y2="${(96-32*Math.sin(a)).toFixed(1)}" stroke="${t>.8?RED:INK}" stroke-width="4" stroke-linecap="round"/>`
      +T(44,92,'C',BLUE,16)+T(137,92,'H',RED,16)+T(90,52,'온도',INK,16);}
  // ⑤ 냉각수가 연소실로 → 흰 연기
  if(sc===4){for(let i=0;i<4;i++){const k=((s/2.2)+i/4)%1,[x,y]=pl([[272,172],[247,174],[222,168],[205,py-6]],k);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${BLUE}" stroke="${INK}" stroke-width="1"/>`}
    for(let i=0;i<5;i++){const k=((s/3)+i/5)%1;g+=`<circle cx="${(175+8*Math.sin(k*9+i)).toFixed(1)}" cy="${(138-k*80).toFixed(1)}" r="${(6+9*k).toFixed(1)}" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.5" opacity="${(1-k*.7).toFixed(2)}"/>`}
    g+=T(100,70,'흰 연기',COL.sub,17);}
  return g+T(180,324,sub,INK,18);
});

/* ---------- 12~15. 작동 원리 그림 보강 (2026-12-31) ---------- */
const OR2='#e8730c',IK=COL.ink;
const cl=(a,b,x)=>Math.max(a,Math.min(b,x));

/* 12. 노킹: 정상 연소와 노킹 */
player('f_knk',s=>{
  const u=s%14,bad=u>=6;let g='';
  const shake=bad&&u>9.5?Math.sin(s*60)*2:0;
  g+=`<defs><clipPath id="kc"><rect x="60" y="40" width="240" height="100" rx="14"/></clipPath></defs>`;
  g+=`<g transform="translate(${shake.toFixed(1)} 0)">`;
  g+=`<rect x="60" y="40" width="240" height="100" rx="14" fill="#f1f5f9" stroke="${IK}" stroke-width="4"/>`;
  let cap='',col1=OR2;
  if(!bad){const r=cl(0,260,u/5.5*260);g+=`<g clip-path="url(#kc)"><circle cx="66" cy="90" r="${r.toFixed(1)}" fill="${OR2}" opacity=".85"/></g>`;cap=u<5.5?'정상: 불꽃이 점화 플러그에서 퍼져요':'정상: 천천히 끝까지 타요'}
  else{const v=(u-6)/8,r1=cl(0,140,v*230),r2=v>.3?cl(0,150,(v-.3)*330):0,hit=r1+r2>=222;
    g+=`<g clip-path="url(#kc)"><circle cx="66" cy="90" r="${r1.toFixed(1)}" fill="${OR2}" opacity=".85"/>`;
    if(r2>0)g+=`<circle cx="292" cy="90" r="${r2.toFixed(1)}" fill="${RED}" opacity=".85"/>`;g+='</g>';
    if(v>.3&&!hit)g+=T(260,120,'제멋대로',COL.bad,17);
    if(hit){const k=((v-.45)*6)%1;for(let i=0;i<3;i++){const q=(k+i/3)%1;g+=`<circle cx="${(66+r1).toFixed(1)}" cy="90" r="${(8+q*40).toFixed(1)}" fill="none" stroke="${IK}" stroke-width="3" opacity="${(1-q).toFixed(2)}"/>`}}
    cap=!r2?'노킹: 불이 한쪽에서 퍼지는 중':!hit?'끝 쪽에서 불이 제멋대로 붙어요':v<.85?'두 불이 부딪혀요 → 따다닥!':'노크 센서가 느껴 점화를 늦춰요(지각)'}
  g+='</g>';
  g+=`<rect x="40" y="62" width="22" height="56" fill="${COL.grey}" stroke="${IK}" stroke-width="2"/>`+T(50,34,'점화 플러그',IK,17);
  // 노크 센서(블록)
  const ring=bad&&u>9.5;
  g+=`<rect x="134" y="156" width="92" height="28" rx="6" fill="${ring?'#ffe9a8':'#fff'}" stroke="${ring?OR2:IK}" stroke-width="3"/>`+T(180,177,'노크 센서',IK,17);
  if(ring)for(let i=0;i<2;i++){const q=((s*2)+i/2)%1;g+=`<path d="M${(150-10-q*24).toFixed(1)} 164 q-8 0 0 0" stroke="none"/><circle cx="180" cy="156" r="${(10+q*26).toFixed(1)}" fill="none" stroke="${OR2}" stroke-width="3" opacity="${(1-q).toFixed(2)}"/>`}
  return g+T(180,220,cap,IK,18)+T(180,246,bad?'(교재는 노킹을 조기 점화로 설명해요)':'',COL.sub,16);
});

/* 13. 감속 연료 차단과 대시포트 */
player('f_fc',s=>{
  const u=s%14;let g='';
  const pedal=u<3?0:1;                       // 0 밟음, 1 뗌
  const th=u<3?1:u<10?cl(0.1,1,1-(u-3)/7*.9):0.1;     // 스로틀 열림(대시포트: 천천히 닫힘)
  const cutoff=u>=3.3&&u<9;
  const rpm=u<3?1:u<9?1-(u-3)/6*.62:u<10?.38+.0:.3+.0;
  const rp=u<9?rpm:0.3+0.06*Math.sin(s*3);
  // 페달
  g+=`<path d="M8 170H70" stroke="${IK}" stroke-width="4"/><g transform="translate(20 166) rotate(${(-52+(pedal?-14:0)+(pedal?0:16)).toFixed(1)})"><rect x="0" y="-9" width="58" height="12" rx="6" fill="${RED}"/></g>`+T(46,196,pedal?'발 뗌':'밟는 중',IK,17);
  // 스로틀 파이프
  g+=`<rect x="110" y="60" width="90" height="110" fill="#eef3fb"/><path d="M110 60V170M200 60V170" stroke="${COL.grey}" stroke-width="5"/>`;
  g+=`<g transform="translate(155 115) rotate(${(8+82*th).toFixed(1)})"><rect x="-38" y="-4" width="76" height="8" rx="4" fill="${IK}"/></g><circle cx="155" cy="115" r="5" fill="${YEL}"/>`;
  g+=T(155,52,'스로틀 밸브',IK,17);
  if(u>=3&&u<10)g+=T(155,196,'천천히 닫혀요 (대시포트)',BLUE,16);
  // 인젝터
  g+=`<rect x="236" y="60" width="26" height="44" rx="6" fill="${cutoff?'#e5e7eb':'#fff'}" stroke="${IK}" stroke-width="3"/>`+T(280,52,'인젝터',IK,17,'start');
  if(!cutoff)for(let i=0;i<5;i++){const k=((s*1.6)+i/5)%1;g+=`<circle cx="${(249+((i%3)-1)*8).toFixed(1)}" cy="${(108+k*54).toFixed(1)}" r="4" fill="${OR2}"/>`}
  else g+=T(249,140,'✕',COL.bad,26)+T(300,130,'연료 차단',COL.bad,17);
  // rpm
  g+=`<rect x="316" y="60" width="26" height="110" fill="#eef3fb" stroke="${IK}" stroke-width="2"/><rect x="316" y="${(170-110*rp).toFixed(1)}" width="26" height="${(110*rp).toFixed(1)}" fill="${rp>.6?RED:GRN}"/>`+T(329,194,'rpm',IK,16);
  const cap=u<3?'가속: 연료를 뿌려요':u<9?'발을 떼면 연료를 끊어요':'rpm이 떨어지면 다시 뿌려요';
  return g+T(180,232,cap,IK,18);
});

/* 14. 온도 센서(NTC) 분압 */
player('f_ntc',s=>{
  const u=s%12,t=u<3?0:u<6?(u-3)/3:u<9?1:1-(u-9)/3;  // 0 차가움 ~ 1 뜨거움
  const rn=3*(1-t)+.2*t,v=5*rn/(1+rn);let g='';
  const hot=t>.5;
  g+=T(70,24,'5V',IK,18)+`<path d="M70 32V46M70 86V112" stroke="${IK}" stroke-width="3"/>`;
  g+=`<rect x="50" y="46" width="40" height="40" rx="5" fill="#fff" stroke="${IK}" stroke-width="3"/>`+T(112,72,'고정 저항',IK,16,'start');
  g+=`<circle cx="70" cy="112" r="5" fill="${IK}"/><path d="M70 112H168" stroke="${IK}" stroke-width="3"/>`;
  g+=`<path d="M70 112V128M70 168V196" stroke="${IK}" stroke-width="3"/>`;
  const nc=`rgb(${Math.round(75+150*t)},${Math.round(123-40*t)},${Math.round(236-170*t)})`;
  g+=`<rect x="50" y="128" width="40" height="${(40*(0.5+0.5*(1-t))).toFixed(1)}" rx="5" fill="${nc}" stroke="${IK}" stroke-width="3"/>`+T(112,152,'NTC 센서',IK,16,'start');
  g+=`<path d="M60 196H80M64 202H76" stroke="${IK}" stroke-width="3"/>`;
  // 신호 전압 막대
  g+=T(210,100,'신호 전압',IK,17)+`<rect x="188" y="110" width="44" height="86" fill="#eef3fb" stroke="${IK}" stroke-width="2"/><rect x="188" y="${(196-86*v/5).toFixed(1)}" width="44" height="${(86*v/5).toFixed(1)}" fill="${GRN}"/>`+T(210,216,v.toFixed(1)+'V',IK,18);
  // 온도계
  g+=T(300,24,'온도',IK,17)+`<rect x="290" y="36" width="20" height="130" rx="10" fill="#eef3fb" stroke="${IK}" stroke-width="2"/><rect x="290" y="${(166-130*(.1+.9*t)).toFixed(1)}" width="20" height="${(130*(.1+.9*t)).toFixed(1)}" rx="10" fill="${hot?RED:BLUE}"/><circle cx="300" cy="176" r="16" fill="${hot?RED:BLUE}"/>`;
  return g+T(180,244,hot?'뜨거우면 저항↓ → 신호 전압↓':'차가우면 저항↑ → 신호 전압↑',IK,18)+T(180,268,'(전압 값은 설명용 예시예요)',COL.sub,16);
});

/* 15. 스로틀 청소 뒤 학습 */
player('f_tl',s=>{
  const u=s%16,sc=Math.min(3,Math.floor(u/4)),q=(u%4)/4;let g='';
  const carbon=sc===0?1:sc===1?1-q:0;
  const ang=sc===0?5+0:sc===1?5:sc===2?5:5+0;      // 기본 보상 열림(작은 값이 더 닫힘)
  const open=sc===0?14:sc===1?14:sc===2?14:14-6*Math.min(1,q*1.5);
  const flowN=sc===0?4:sc===1?4+Math.round(4*(1-carbon)):sc===2?9:4;
  const rpm=sc===2?.85:.4;
  g+=`<rect x="20" y="52" width="250" height="110" fill="#eef3fb"/><path d="M20 52H270M20 162H270" stroke="${COL.grey}" stroke-width="6"/>`;
  // 카본
  if(carbon>0.02)for(const [x,y,r] of [[150,60,9],[165,66,7],[196,59,8],[150,154,9],[168,150,7],[198,156,8]])g+=`<circle cx="${x}" cy="${y}" r="${(r*carbon+.1).toFixed(1)}" fill="#111827" opacity="${carbon.toFixed(2)}"/>`;
  // 스로틀 판
  g+=`<g transform="translate(175 107) rotate(${open})"><rect x="-4" y="-46" width="8" height="92" rx="4" fill="${IK}"/></g><circle cx="175" cy="107" r="5" fill="${YEL}"/>`;
  // 공기 점
  for(let i=0;i<flowN;i++){const x=((s*70+i*(250/flowN))%250)+20,y=64+((i*37)%86);g+=`<circle cx="${x.toFixed(1)}" cy="${y}" r="4.5" fill="${BLUE}" opacity=".85"/>`}
  g+=T(145,40,'스로틀 밸브',IK,17);
  // rpm
  g+=`<rect x="300" y="52" width="26" height="110" fill="#eef3fb" stroke="${IK}" stroke-width="2"/><rect x="300" y="${(162-110*rpm).toFixed(1)}" width="26" height="${(110*rpm).toFixed(1)}" fill="${sc===2?RED:GRN}"/>`+T(313,186,'rpm',IK,16);
  const cap=['카본이 끼면 ECM이 밸브를 더 열어 보상해요','청소하면 카본이 없어져요','학습 전: 공기가 너무 많이 들어와요','학습 후: 밸브를 다시 닫아 정상이에요'][sc];
  return g+T(180,214,cap,IK,17)+T(180,240,['(이전 보상값이 기억돼 있어요)','(그런데 기억값은 그대로예요)','→ 공회전 rpm이 높아져요','→ 청소 후엔 꼭 학습해요'][sc],COL.sub,16);
});
})();
