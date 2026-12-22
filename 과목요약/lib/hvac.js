/* 냉·난방장치 움직이는 그림 (2026-12-16). edu.js 다음에 불러온다.
   그림을 누르거나 ⏸ 버튼을 누르면 그 그림만 진짜로 멈춘다. 냉방 흐름도는 부품을 누르면 설명이 나온다. */
(function(){
const BLUE='#2563eb',RED='#e0582b',ORG='#f59e0b',CYA='#22b8cf',GRY='#8a93a3',GRN='#16a34a',YEL='#f2b705',PUR='#8b5cf6',INK=COL.ink;
const T=(x,y,t,c,sz,an)=>svgText(x,y,t,{col:c||INK,size:sz||14,bold:true,anchor:an||'middle'});
const TL=(x,y,t,c,sz,an)=>`<text x="${x}" y="${y}" text-anchor="${an||'middle'}" font-size="${sz||13}" font-weight="800" fill="${c||INK}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
const box=(x,y,w,h,c,f,r,sw)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r==null?8:r}" fill="${f||'#fff'}" stroke="${c||INK}" stroke-width="${sw==null?2.5:sw}"/>`;
const line=(x1,y1,x2,y2,c,w,dash)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||INK}" stroke-width="${w||2}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`;
const circ=(x,y,r,c,f,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}" stroke="${c||INK}" stroke-width="${w==null?2:w}"/>`;

/* 재생기: player('그림id', 초=>svg) — 누르면 멈춤 */
function player(id,draw,onTap){
  const el=$(id);if(!el)return;let on=true,acc=0,last=0;
  const btn=document.querySelector(`[data-pl="${id}"]`);
  const tg=()=>{on=!on;if(btn)btn.textContent=on?'⏸ 멈춤':'▶ 움직이기'};
  el.style.cursor='pointer';
  let skip=false;
  if(onTap)el.addEventListener('pointerdown',e=>{skip=!!onTap(e)});
  el.addEventListener('click',()=>{if(skip){skip=false;return}tg()});
  if(btn)btn.onclick=tg;
  anim(id,t=>{const d=last?Math.min(100,t-last):0;last=t;if(on)acc+=d;el.innerHTML=draw(acc/1000)});
}
function pick(attr,cb){const bs=[...document.querySelectorAll(`[data-${attr}]`)];
  bs.forEach(b=>b.onclick=()=>{bs.forEach(c=>c.classList.toggle('on',c===b));cb(b.dataset[attr])});}
function polyLen(p){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
function at(p,d){for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=s){const f=s?d/s:0;return[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f]}d-=s}return p[p.length-1]}
const track=(p,c,w,op)=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-opacity="${op==null?.18:op}" stroke-width="${w||10}" stroke-linecap="round" stroke-linejoin="round"/>`;
function dots(p,c,dist,sp,r){const L=polyLen(p);if(L<1)return'';let g='';const n=Math.max(1,Math.round(L/(sp||22)));
  for(let k=0;k<n;k++){const d=((dist+k*L/n)%L+L)%L;const[x,y]=at(p,d);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r||4}"/>`}
  return `<g fill="${c}">${g}</g>`}
function fan(cx,cy,r,deg,col){let g=`<g transform="translate(${cx} ${cy}) rotate(${deg.toFixed(1)})" fill="${col}" stroke="${INK}" stroke-width="1.2">`;
  for(let i=0;i<5;i++)g+=`<path d="M3 -3 Q${r*.45} ${-r*.95} ${r*.85} ${-r*.5} Q${r*.5} ${-r*.2} 6 4Z" transform="rotate(${i*72})"/>`;
  return g+`<circle r="4" fill="#fff"/></g>`}

/* ===================== 1. 냉방 사이클 ===================== */
const INFO={
 comp:['압축기 (컴프레서)','증발기에서 온 <b>차가운 기체</b>를 눌러 <b>뜨거운 고압 기체</b>로 만들어 내보내요. 냉매를 돌리는 펌프예요.'],
 cond:['응축기 (콘덴서)','라디에이터 앞에 있어요. 뜨거운 기체가 바깥바람에 식어 <b>액체</b>가 돼요. 여기서 <b>실내에서 가져온 열을 버려요</b>.'],
 drier:['리시버드라이어 (건조기)','액체 냉매의 <b>수분·이물질</b>을 거르고, 출렁임 없이 팽창밸브로 보내요. 고압 쪽에 있어요.'],
 txv:['팽창밸브','좁은 곳을 지나며 압력이 뚝 떨어져 <b>차가운 안개</b>가 돼요. 감온통이 증발기 출구 온도를 보고 <b>양을 조절</b>해요.'],
 orif:['오리피스 튜브','구멍 크기가 <b>고정</b>된 좁은 관이에요. 지나가며 압력이 뚝 떨어져 차가운 안개가 돼요.'],
 evap:['증발기 (에바)','차가운 안개가 실내 바람의 <b>열을 먹고 기체</b>가 돼요. 그래서 바람이 시원해지고, 겉에 물방울이 맺혀요.'],
 acc:['어큐뮬레이터','증발기와 압축기 사이(<b>저압</b> 쪽). 수분·이물질을 거르고, <b>덜 끓은 액체가 압축기로 가지 않게</b> 모아 둬요. 저압 스위치가 달려요.']};
let CYC='txv',HOT='';
const part=(id,bx,by,bw,bh,inner)=>`<g data-part="${id}">${HOT===id?`<rect x="${bx-5}" y="${by-5}" width="${bw+10}" height="${bh+10}" rx="10" fill="${YEL}" opacity=".45"/>`:''}${inner}<rect x="${bx-4}" y="${by-4}" width="${bw+8}" height="${bh+8}" fill="transparent"/></g>`;
const zig=(x1,x2,y0,rows,h)=>{const p=[];for(let i=0;i<rows;i++){const y=y0+i*h;if(i%2){p.push([x2,y],[x1,y])}else{p.push([x1,y],[x2,y])}}return p};
function drawCycle(s){
  const d=s*46,cc=CYC==='ccot';
  const A=[[62,292],[62,140],[36,140],[36,126]];               // 압축기 → 응축기 (뜨거운 기체)
  const B=[[36,126],[140,126],[140,102],[36,102],[36,78],[140,78]]; // 응축기 속
  const C=[[140,78],[262,78]];                                  // 액체
  const D=[[262,78],[300,78],[300,178]];                        // 안개
  const E=[[300,178],[282,192],[338,212],[282,232],[338,252],[300,272]]; // 증발기 속
  const F=cc?[[300,272],[300,350],[176,350],[62,350],[62,330]]:[[300,272],[300,350],[62,350],[62,330]];
  let g='';
  g+=line(248,28,248,392,'#b8c2d6',3,'7 6')+T(124,20,'엔진룸 (차 앞)','#5b6475',13)+T(304,20,'실내','#5b6475',13);
  g+=track(A,RED)+track(B,ORG)+track(C,ORG)+track(D,CYA)+track(E,CYA)+track(F,BLUE);
  g+=dots(A,RED,d,26,4)+dots(B.slice(0,4),RED,d*.8,24,4)+dots(B.slice(3),ORG,d*.8,13,4.5)+dots(C,ORG,d,11,4.5)+dots(D,CYA,d*1.2,15,3.2)+dots(E.slice(0,4),CYA,d*.9,16,3.4)+dots(E.slice(3),BLUE,d*.9,26,4)+dots(F,BLUE,d,30,4);
  g+=part('cond',28,62,120,80,box(28,62,120,80,INK,'rgba(255,255,255,.25)'));
  if(!cc)g+=part('drier',180,54,30,58,box(180,54,30,58,INK,'#fff3d6',10)+dots([[195,62],[195,104]],ORG,d*.4,14,4)+T(195,46,'③ 건조기',INK,13));
  if(cc)g+=part('orif',236,66,28,24,box(236,66,28,24,INK,'#fff')+line(240,72,250,77,INK,3)+line(250,77,260,72,INK,3)+line(240,84,250,79,INK,3)+line(250,79,260,84,INK,3)+TL(226,50,'③ 오리피스',INK,13));
  else g+=part('txv',236,64,28,28,`<path d="M238 66 L262 90 L262 66 L238 90Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`+TL(272,52,'④ 팽창밸브',INK,13));
  g+=part('evap',274,174,72,104,box(274,174,72,104,INK,'rgba(255,255,255,.2)')+TL(310,168,cc?'④ 증발기':'⑤ 증발기'));
  g+=TL(88,95,'② 응축기',INK,14);
  g+=part('comp',34,292,56,40,circ(62,312,28,INK,'#fff',2.5)+fan(62,312,22,s*230,'#cbd5e1')+TL(62,386,'① 압축기'));
  if(cc)g+=part('acc',158,322,36,56,box(158,322,36,56,INK,'#eaf1ff',12)+`<rect x="161" y="360" width="30" height="15" rx="6" fill="${ORG}" opacity=".7"/>`+TL(176,314,'⑤ 어큐뮬레이터'));
  g+=TL(108,190,'뜨거운 기체',RED,13,'start')+TL(108,208,'고압',RED,12,'start');
  g+=TL(cc?190:220,100+(cc?0:34),'고압 액체',ORG,13);
  g+=TL(292,150,'차가운 안개',"#0b7285",13,'end');
  g+=TL(180,342,cc?'':'차가운 저압 기체',BLUE,13)+(cc?TL(128,342,'저압 기체',BLUE,13):'');
  // 열 화살표
  for(let i=0;i<3;i++){const x=58+i*30,p=(s*.7+i/3)%1;g+=`<g opacity="${(1-p*.8).toFixed(2)}">${svgArrow(x,56-p*14,0,18,RED,3)}</g>`}
  g+=TL(9,44,'열 버림',RED,13,'start');
  for(let i=0;i<3;i++){const y=196+i*30,p=(s*.7+i/3)%1;g+=svgArrowH(248+p*8,y,20,RED,3)}
  g+=TL(250,292,'실내 열을 먹어요',RED,12,'start');
  return g;
}
player('f_cycle',drawCycle,e=>{const p=e.target.closest('[data-part]');if(!p)return false;HOT=p.dataset.part;$('cycInfo').innerHTML=`<b class="pn">${INFO[HOT][0]}</b><div>${INFO[HOT][1]}</div>`;return true});
pick('cyc',v=>{CYC=v;HOT='';$('cycInfo').innerHTML=v==='ccot'?'<b class="pn">CCOT 방식</b><div>팽창밸브 대신 <b>오리피스 튜브</b>, 건조기 대신 <b>어큐뮬레이터</b>(저압 쪽). 압축기를 껐다 켜며 조절해요.</div>':'<b class="pn">TXV 방식</b><div><b>팽창밸브</b>가 냉매 양을 조절하고, <b>리시버드라이어</b>가 고압 쪽에 있어요. 요즘 국내 승용차 대부분(교재).</div>'});

/* ===================== 2. 부품 위치 ===================== */
(function(){
  const el=$('f_map');if(!el)return;
  const num=(x,y,n,c)=>circ(x,y,11,'#fff',c||BLUE,2)+T(x,y+5,n,'#fff',13);
  let g='';
  g+=box(46,22,268,396,'#b8c2d6','#f1f4fa',46);
  g+=T(180,16,'▲ 앞','#5b6475',13);
  g+=box(96,44,168,14,INK,'#ffd9cc',4,2)+box(96,62,168,14,INK,'#d8e2f3',4,2)+TL(180,94,'라디에이터','#5b6475',12);
  g+=box(120,104,110,80,'#8a93a3','#e3e8f1',10,2)+T(175,150,'엔진','#5b6475',13);
  g+=circ(248,160,18,INK,'#fff',2.5)+line(222,120,262,152,INK,2,'4 3')+line(214,170,236,174,INK,2,'4 3');
  g+=box(270,70,18,40,INK,'#fff3d6',8,2);
  g+=line(46,212,314,212,'#8a93a3',5)+TL(100,208,'격벽','#5b6475',12);
  g+=box(98,230,164,26,INK,'#e3e8f1',6,2)+T(180,248,'대시보드','#5b6475',12);
  g+=box(184,262,66,46,INK,'#eaf1ff',8,2)+box(186,312,62,30,INK,'#ffe4d6',8,2)+circ(280,286,19,INK,'#fff',2.5)+fan(280,286,15,20,'#cbd5e1');
  g+=box(70,356,70,44,'#8a93a3','#fff',10,1.5)+box(216,356,70,44,'#8a93a3','#fff',10,1.5);
  g+=num(108,51,'1',RED)+num(248,160,'2')+num(279,62,'3')+num(246,206,'4')+num(196,270,'5',CYA)+num(196,336,'6',RED)+num(303,286,'7')+num(262,262,'8');
  g+=num(66,48,'a',GRN)+num(180,222,'b',GRN)+num(148,244,'c',GRN)+num(206,292,'d',GRN);
  el.innerHTML=g;
  const L=document.createElement('table');L.className='vt';
  L.innerHTML=`<tr><th>번호</th><th>부품</th><th>찾는 곳</th></tr>`+[
   ['1','응축기','라디에이터 바로 앞 (그릴 안쪽)'],['2','압축기','엔진 옆, 벨트에 걸려 있음'],['3','리시버드라이어','응축기 옆 (한 몸인 차도)'],['4','팽창밸브','격벽(엔진룸과 실내 사이 벽) 근처'],['5','증발기','대시보드 안'],['6','히터코어','증발기 뒤, 대시보드 안'],['7','블로워 모터','조수석 발 위'],['8','에어컨 필터','글러브 박스 뒤'],
   ['a','외기 온도·AQS 센서','앞 범퍼 안, 응축기 부근'],['b','일사량 센서','대시보드 윗면 가운데'],['c','실내 온도 센서','운전석 쪽 앞 패널'],['d','핀서모 센서','증발기 핀에 꽂혀 있음']].map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td></tr>`).join('');
  el.after(L);
})();

/* ===================== 3. 마그네틱 클러치 ===================== */
let CLU=false;
function drawClutch(s){
  const spin=s*260,cs=CLU?spin:0,gap=CLU?0:14;let g='';
  g+=circ(96,110,66,INK,'#e9edf5',3)+circ(96,110,66,'#444','none',7);
  for(let i=0;i<3;i++){const a=(spin+i*120)*D2R;g+=circ(96+Math.cos(a)*48,110+Math.sin(a)*48,6,'#444','#8a93a3',2)}
  g+=circ(96,110,30,INK,CLU?'#ffe08a':'#fff',2.5)+`<g transform="rotate(${cs.toFixed(1)} 96 110)">${line(96,86,96,134,CLU?RED:GRY,6)+line(72,110,120,110,CLU?RED:GRY,6)}</g>`;
  g+=T(96,28,'앞에서 본 모습',INK,13)+TL(96,198,'풀리: 계속 돎','#5b6475',13)+TL(96,216,CLU?'원판: 같이 돎':'원판: 멈춤',CLU?RED:'#5b6475',13);
  // 옆에서
  g+=T(268,28,'옆에서 본 모습',INK,13);
  g+=box(206,64,44,92,INK,'#e9edf5',6)+box(214,86,26,48,CLU?RED:'#8a93a3',CLU?'#ffe08a':'#fff',4)+T(227,115,'코일',INK,12);
  g+=box(256+gap,70,14,80,INK,CLU?'#ffd9cc':'#fff',3)+box(286,88,58,44,INK,'#dbe4f5',8)+line(270+gap,110,286,110,INK,6)+T(316,115,'압축기',INK,12);
  if(!CLU){g+=line(252,56,268,56,RED,2)+line(252,50,252,62,RED,2)+line(268,50,268,62,RED,2)+TL(262,46,'틈(에어 갭)',RED,12)}
  else{for(let i=0;i<3;i++)g+=svgArrowH(254,84+i*26,-14,RED,2);g+=TL(262,56,'자석이 당김',RED,12)}
  g+=TL(268,180,CLU?'붙었어요 → 압축':'떨어져 있어요',CLU?RED:'#5b6475',13);
  return g;
}
player('f_clutch',drawClutch);
pick('clu',v=>{CLU=v==='on';$('c_clu').innerHTML=CLU?'A/C <b>켬</b>: 코일이 자석이 되어 원판을 <b>당겨 붙여요</b> → 압축기가 돌아요 ("딸깍")':'A/C <b>끔</b>: 풀리는 벨트 따라 <b>혼자 돌고</b>, 압축기는 <b>멈춰</b> 있어요'});

/* ===================== 4. 핀서모: 껐다 켜기 ===================== */
function drawPin(s){
  const P=12,u=s%P,on=u<7,temp=on?3.8-(u/7)*3.2:0.6+((u-7)/5)*3.2;
  const Y=t=>200-t*30,X=v=>44+v*(300/P);
  let g='';
  g+=box(12,8,336,44,on?GRN:RED,on?'#eefaf2':'#fff1f1',10)+T(180,36,on?'압축기 ON · 증발기가 식어요':'압축기 OFF · 증발기가 다시 데워져요',on?'#1f7a44':RED,15);
  g+=line(44,70,44,205,INK,2)+line(44,205,348,205,INK,2);
  g+=line(44,Y(3.5),348,Y(3.5),GRN,2,'6 4')+TL(346,Y(3.5)-6,'3~4℃: 켜기',GRN,13,'end');
  g+=line(44,Y(.75),348,Y(.75),RED,2,'6 4')+TL(346,Y(.75)+16,'0.5~1℃: 끄기',RED,13,'end');
  g+=TL(20,Y(3.5)+4,'4',INK,12)+TL(20,Y(.75)+4,'1',INK,12)+TL(20,78,'℃',INK,12);
  const f=w=>w<7?3.8-(w/7)*3.2:0.6+((w-7)/5)*3.2;
  const pts=[];for(let v=0;v<u;v+=.2)pts.push([X(v).toFixed(1),Y(f(v)).toFixed(1)]);
  pts.push([X(u).toFixed(1),Y(temp).toFixed(1)]);
  g+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="3.5"/>`;
  const last=pts[pts.length-1];if(last)g+=circ(last[0],last[1],6,'#fff',on?GRN:RED,2);
  g+=T(180,232,'지금 약 '+temp.toFixed(1)+'℃',INK,15)+T(180,252,'끄는 값과 켜는 값을 벌려 둬요','#5b6475',13);
  return g;
}
player('f_pin',drawPin);

/* ===================== 5. 공조기 3개의 문 ===================== */
let IN='out',TP='cold',AC=true,MD='vent';
const MDN={vent:['얼굴',['v']],bi:['얼굴 + 발',['v','f']],floor:['발',['f']],mix:['발 + 앞유리',['f','d']],def:['앞유리',['d']]};
function tempName(){return TP==='hot'?'따뜻한 바람':TP==='mid'?'미지근한 바람':AC?'찬 바람':'안 식힌 바람'}
function drawHvac(s){
  const d=s*55,open=MDN[MD][1];let g='';
  const evc=AC?BLUE:GRY, out=TP==='cold'?evc:TP==='hot'?RED:PUR;
  const IN1=[[90,34],[90,52],[180,88]],IN2=[[270,34],[270,52],[180,88]],T1=[[180,88],[180,160]],T2=[[180,192],[180,206]];
  const L=[[180,206],[104,244],[104,292],[180,328]],R=[[180,206],[256,244],[256,292],[180,328]],M=[[180,328],[180,362]];
  const O={d:[[180,362],[66,408],[66,448]],v:[[180,362],[180,448]],f:[[180,362],[294,408],[294,448]]};
  const all=[IN1,IN2,[[180,88],[180,206]],L,R,M,O.d,O.v,O.f];
  all.forEach(p=>g+=track(p,'#aab4c8',34,1));
  all.forEach(p=>g+=track(p,'#ffffff',28,1));
  const TINT={[BLUE]:'#dbe6fd',[RED]:'#fbe4dc',[PUR]:'#ebe4fd',[GRY]:'#e9ecf2'};
  let pts='',tips='';
  const flow=(p,c)=>{pts+=dots(p,c,d,19,5);return track(p,TINT[c],28,1)};
  g+=flow(IN==='out'?IN1:IN2,GRY)+flow(T1,GRY)+flow(T2,evc);
  if(TP!=='hot')g+=flow(L,evc);
  if(TP!=='cold')g+=flow([R[0],R[1],[256,266]],evc)+flow([[256,266],R[2],R[3]],RED);
  g+=flow(M,out);
  for(const k of ['d','v','f'])if(open.includes(k)){const x=O[k][O[k].length-1][0];
    g+=flow(O[k],out);tips+=`<path d="M${x-20} 448 L${x} 468 L${x+20} 448Z" fill="${out}"/>`}
  g+=pts+tips;
  /* 흡입구 */
  const inlet=(x,t,on)=>box(x-58,4,116,30,on?BLUE:'#b8c2d6',on?'#eaf1ff':'#f1f3f7',8)+T(x,25,t,on?BLUE:GRY,15);
  g+=inlet(90,'바깥 공기',IN==='out')+inlet(270,'실내 공기',IN==='in');
  /* 문(막는 판) */
  const plate=(x,y,dx,dy)=>line(x-dx*19,y-dy*19,x+dx*19,y+dy*19,INK,8)+TL(x,y+7,'✕',RED,20);
  g+=IN==='out'?plate(225,70,.37,.93):plate(135,70,-.37,.93);
  if(TP==='cold')g+=line(180,238,211,240,INK,4)+plate(219,226,-.456,.89);
  else if(TP==='hot')g+=line(180,238,149,240,INK,4)+plate(141,226,.456,.89);
  else g+=line(180,208,180,240,INK,8);
  g+=circ(180,238,6,INK,INK)+TL(180,262,TP==='mid'?'반반':'온도 문',INK,13);
  if(!open.includes('d'))g+=plate(123,385,.374,.927);
  if(!open.includes('v'))g+=plate(180,398,1,0);
  if(!open.includes('f'))g+=plate(237,385,-.374,.927);
  /* 부품 */
  g+=box(160,92,40,7,INK,'#fff',2,1.5)+T(208,101,'필터',INK,13,'start');
  g+=circ(180,130,23,INK,'#fff',2.5)+fan(180,130,19,s*320,'#cbd5e1')+T(210,135,'블로워',INK,14,'start');
  g+=box(140,160,80,32,AC?'#0b7285':GRY,AC?'#dff6fb':'#eef0f4',6)+T(180,181,'증발기',AC?'#0b7285':GRY,14)+T(228,181,AC?'식히고 말려요':'A/C 끔: 그냥 통과',AC?'#0b7285':GRY,13,'start');
  g+=line(84,171,140,177,AC?CYA:'#c3cad8',5)+circ(66,170,18,AC?INK:GRY,'#fff',2.5)+fan(66,170,14,AC?s*260:0,'#cbd5e1')+TL(66,143,AC?'압축기 ON':'압축기 OFF',AC?INK:RED,13);
  if(AC){g+=line(140,188,126,190,CYA,4);for(let i=0;i<2;i++){const q=(s*.7+i/2)%1;g+=`<circle cx="125" cy="${(193+q*17).toFixed(1)}" r="4" fill="${CYA}" opacity="${(1-q*.6).toFixed(2)}"/>`}g+=TL(117,208,'물',CYA,13,'end')}
  g+=box(232,246,48,42,RED,'#ffe4d6',6)+T(256,264,'히터',RED,13)+T(256,281,'코어',RED,13)+T(286,272,'데워요',RED,13,'start');
  g+=T(82,272,'그냥 통과',TP==='hot'?GRY:INK,13,'end');
  g+=box(204,328,112,26,out,'#fff',13,2.5)+T(260,346,tempName(),out,13);
  /* 단계 표시 */
  g+=T(6,88,'① 어디 공기?',INK,14,'start')+T(6,214,'② 데울까?',INK,14,'start')+T(6,366,'③ 어디로?',INK,14,'start');
  g+=T(66,490,'앞유리',open.includes('d')?out:GRY,17)+T(180,490,'얼굴',open.includes('v')?out:GRY,17)+T(294,490,'발',open.includes('f')?out:GRY,17);
  return g;
}
function hvacCap(){
  const t=TP==='cold'?'히터코어 길을 <b>막고</b> 그냥 통과':TP==='hot'?'그냥 가는 길을 <b>막고</b> 모두 히터코어로':'<b>양쪽</b>으로 나눠 갔다가 섞임';
  $('c_hvac').innerHTML=`① <b>${IN==='out'?'바깥 공기':'실내 공기'}</b><br>❄ A/C ${AC?'<b>켬</b>: 압축기가 돌아 증발기에서 <b>식고 습기가 빠져요</b>':'<b>끔</b>: 압축기가 멈춰 증발기를 <b>그냥 지나가요</b> (습기 그대로)'}<br>② ${t} → <b>${tempName()}</b><br>③ <b>${MDN[MD][0]}</b>${MD==='bi'||MD==='mix'?'':'만'} 열림`+(MD==='def'&&IN==='in'?'<br><small>DEF 버튼을 누르면 실제 차는 외기로 바뀌어요</small>':'');
}
player('f_hvac',drawHvac);
pick('in',v=>{IN=v;hvacCap()});pick('tp',v=>{TP=v;hvacCap()});pick('md',v=>{MD=v;if(v==='def'){IN='out';AC=true;document.querySelectorAll('[data-in]').forEach(b=>b.classList.toggle('on',b.dataset.in==='out'));acBtn()}hvacCap()});
function acBtn(){document.querySelectorAll('[data-ac]').forEach(b=>b.classList.toggle('on',(b.dataset.ac==='1')===AC))}
document.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{AC=b.dataset.ac==='1';acBtn();hvacCap()});if($('c_hvac')){acBtn();hvacCap()}

/* ===================== 6. 난방 방식 ===================== */
let HT='water';
const HTC={water:'<b>온수식</b>: 엔진을 식힌 <b>뜨거운 냉각수</b>가 히터코어로 가서 바람을 데워요',plug:'<b>가열플러그(프리히터)</b>: 냉각수 길에서 <b>냉각수를 더 데워</b> 히터코어로 보내요',ptc:'<b>PTC</b>: 히터코어 옆 <b>전기 발열체</b>가 <b>공기를 직접</b> 데워요. 냉각수가 차가워도 금방',burn:'<b>연소식(간접형)</b>: 엔진 밖 <b>작은 연소기</b>가 연료를 태워 <b>냉각수</b>를 데워요',pump:'<b>히트펌프</b>: 냉매 흐름을 <b>거꾸로</b> → 실내 쪽 열교환기가 <b>뜨거워져</b> 공기를 데워요'};
function drawHeat(s){
  const d=s*50,pump=HT==='pump';let g='';
  const hotW=HT==='water'||HT==='plug'||HT==='burn';
  if(!pump){
    g+=box(14,66,92,110,INK,HT==='water'?'#ffd9cc':'#e9edf5',12)+T(60,126,'엔진',INK,15);
    const P=[[106,90],[232,90]],B=[[232,160],[106,160]];
    const c=HT==='ptc'?GRY:RED;
    g+=track(P,c)+track(B,HT==='ptc'?GRY:ORG)+dots(P,c,d,HT==='ptc'?34:18,4.5)+dots(B,HT==='ptc'?GRY:ORG,d,24,4);
    g+=TL(HT==='plug'||HT==='burn'?206:168,78,'냉각수 →','#5b6475',12)+TL(168,180,'← 식어서 돌아감','#5b6475',12);
    g+=box(232,72,40,104,hotW?RED:GRY,hotW?'#ffe4d6':'#eef0f4',6)+T(252,196,'히터코어',INK,13);
    if(HT==='plug')g+=box(140,74,34,32,INK,'#ffe08a',6)+T(157,96,'⚡',RED,18)+TL(157,66,'가열플러그',RED,13);
    if(HT==='burn')g+=box(122,66,56,50,INK,'#fff3d6',8)+`<path d="M150 108 C137 102 143 90 148 80 C151 90 163 92 159 102 C157 107 154 108 150 108Z" fill="${RED}"/>`+TL(150,58,'연소기',RED,13);
    if(HT==='ptc')g+=box(282,72,16,104,RED,'#ffe08a',4)+TL(290,64,'PTC ⚡',RED,13);
  }else{
    g+=circ(60,126,30,INK,'#fff',2.5)+fan(60,126,23,s*260,'#cbd5e1')+T(60,178,'압축기',INK,13);
    g+=box(232,72,40,104,RED,'#ffe4d6',6)+T(252,196,'실내 열교환기',INK,12);
    const P=[[60,96],[60,90],[232,90]],B=[[232,160],[60,160],[60,156]];
    g+=track(P,RED)+track(B,ORG)+dots(P,RED,d,20,4.5)+dots(B,ORG,d,13,4.5);
    g+=TL(146,78,'뜨거운 냉매 →',RED,12)+TL(146,180,'← 열을 주고 액체','#5b6475',12);
    g+=TL(76,54,'밖에서 열을 가져와요','#0b7285',12);
  }
  const air=[[306,124],[354,124]];
  g+=track([[196,124],[232,124]],BLUE,12,.12)+dots([[190,124],[232,124]],BLUE,d,14,4)+dots(air,RED,d,14,4.5)+TL(208,116,'찬 바람',BLUE,12)+TL(330,112,'따뜻',RED,13);
  g+=box(14,212,332,28,'#b8c2d6','#f6f7fa',8,1)+T(180,231,{water:'버리던 열을 써요',plug:'냉각수를 미리 데워요',ptc:'전기를 써요 (시동 중에만)',burn:'연료를 따로 써요',pump:'냉매로 열을 옮겨요'}[HT],INK,13);
  return g;
}
player('f_heat',drawHeat);
pick('ht',v=>{HT=v;$('c_heat').innerHTML=HTC[v]});if($('c_heat'))$('c_heat').innerHTML=HTC.water;

/* ===================== 7. NTC / PTC 그래프 ===================== */
(function(){
  const el=$('f_ntc');if(!el)return;let g='';
  const gr=(x0,title,col,up)=>{let h=T(x0+75,22,title,col,16);h+=line(x0+18,36,x0+18,176,INK,2)+line(x0+18,176,x0+160,176,INK,2);
    h+=`<path d="${up?`M${x0+26} 166 C${x0+90} 164 ${x0+120} 130 ${x0+152} 46`:`M${x0+26} 46 C${x0+56} 132 ${x0+90} 162 ${x0+152} 168`}" fill="none" stroke="${col}" stroke-width="4"/>`;
    h+=TL(x0+18,32,'저항','#5b6475',12)+T(x0+92,194,'온도 →','#5b6475',12);h+=T(x0+88,214,up?'뜨거우면 저항 ↑':'뜨거우면 저항 ↓',col,13);return h};
  g+=gr(6,'NTC (센서)',BLUE,false)+gr(188,'PTC (히터)',RED,true);
  el.innerHTML=g;
})();

/* ===================== 8. FATC 입력·출력 ===================== */
(function(){
  const el=$('f_fatc');if(!el)return;let g='';
  const col=(x,items,c,f)=>items.map((t,i)=>box(x,38+i*29,104,24,c,f,6,1.5)+T(x+52,55+i*29,t,INK,12)).join('');
  g+=T(58,24,'입력 (센서·스위치)',BLUE,13)+T(302,24,'출력 (움직이는 것)',RED,13);
  g+=col(6,['실내 온도','외기 온도','일사량','핀서모','수온','습도','AQS','압력(APT)','스위치 조작'],BLUE,'#eef4ff');
  g+=col(250,['온도 액추에이터','풍향 액추에이터','내·외기 액추','블로워(파워 TR)','압축기(A/C)','화면 표시'],RED,'#fff1ec');
  g+=box(136,100,88,100,INK,'#fff7e0',12)+T(180,142,'FATC',INK,18)+T(180,164,'(에어컨 ECU)','#5b6475',12);
  g+=svgArrowH(112,150,22,BLUE,4)+svgArrowH(226,150,22,RED,4);
  g+=T(180,318,'센서로 알고 → 계산하고 → 움직여요','#5b6475',13);
  el.innerHTML=g;
})();

/* ===================== 9. 블로워 저항 ===================== */
let BW=1,BWX=false;
function drawBlower(s){
  const run=BWX?(BW===4):true,spd=run?[0,90,170,260,420][BW]:0,d=run?s*[0,30,55,85,130][BW]:0;let g='';
  g+=T(330,22,'+ 12V',RED,14)+circ(270,62,32,INK,'#fff',2.5)+fan(270,62,25,s*spd,'#cbd5e1')+TL(226,56,'블로워 모터',INK,13,'end')+TL(226,76,!run?'안 돌아요':['','느리게','조금 빠르게','빠르게','가장 빠르게'][BW],run?INK:RED,13,'end');
  g+=line(330,28,330,62,RED,3)+line(330,62,302,62,RED,3);
  const xs=[60,130,200,270];
  g+=line(270,94,270,140,INK,3);
  for(let i=0;i<3;i++){const x=xs[i];const through=BW<=i+1&&BW<4;
    g+=line(x,140,x+14,140,INK,3)+box(x+14,128,42,24,through?ORG:'#8a93a3',through?'#fff3d6':'#fff',4)+T(x+35,145,'R'+(3-i),INK,13)+line(x+56,140,x+70,140,INK,3)}
  if(BWX)g+=line(228,122,242,158,RED,4)+line(242,122,228,158,RED,4)+TL(235,116,'끊김',RED,13);
  // 단자와 스위치(고른 단만 접지로 이어짐)
  g+=line(180,232,xs[BW-1],188,GRN,4);
  for(let i=1;i<=4;i++){const x=xs[i-1];g+=line(x,140,x,188,BW===i?GRN:'#c8cfdb',BW===i?4:2)+circ(x,188,8,BW===i?GRN:INK,BW===i?GRN:'#fff',2)+TL(x+24,176,i+'단',BW===i?GRN:INK,13)}
  g+=circ(180,232,6,INK,'#fff',2)+line(180,238,180,246,INK,3)+line(166,246,194,246,INK,3)+line(172,253,188,253,INK,3)+TL(214,250,'접지','#5b6475',12,'start')+TL(146,236,'스위치','#5b6475',12,'end');
  const path=[[270,94],[270,140],[xs[BW-1],140],[xs[BW-1],188],[180,232]];
  if(run)g+=dots(path,RED,d,20,3.8);
  return g;
}
function bwCap(){const n=4-BW;$('c_blower').innerHTML=BWX?(BW===4?'저항이 끊겨도 <b>4단은 저항을 안 거쳐서</b> 돌아요 → "4단만 나와요"':`${BW}단은 끊긴 저항을 지나야 해서 <b>안 돌아요</b>`):(BW===4?'<b>저항을 안 거쳐요</b> → 가장 센 바람':`저항 <b>${n}개</b>를 거쳐요 → 모터에 가는 전압이 ${n===3?'가장 낮아 약한 바람':'낮아져요'}`)}
player('f_blower',drawBlower);
pick('bw',v=>{BW=+v;bwCap()});
const bx=document.querySelector('[data-bwx]');if(bx){bx.onclick=()=>{BWX=!BWX;bx.classList.toggle('on',BWX);bwCap()};bwCap()}

/* ===================== 10. 매니폴드 게이지 ===================== */
const GG={ok:[.42,.5,'<b class="pn">정상</b>저압·고압 모두 초록 구간. 저압 배관은 차갑고 이슬, 고압 배관은 뜨거워요.'],
 low:[.18,.24,'<b class="pn">냉매 부족</b>돌릴 냉매가 적으니 <b>양쪽 다 낮아요</b>. 사이트글라스에 <b>기포</b>. → 새는 곳부터 찾아요.'],
 high:[.72,.82,'<b class="pn">과충전·응축기 냉각 불량</b>냉매가 너무 많거나 열을 못 버리면 <b>양쪽 다 높아요</b>. → 냉각팬·응축기 막힘도 봐요.'],
 air:[.7,.8,'<b class="pn">공기 유입</b>공기는 액체가 안 돼서 압력만 올려요 → <b>양쪽 높음</b>, 저압 배관이 <b>미지근</b>. → 회수 후 <b>진공</b>부터.'],
 shut:[-.08,.26,'<b class="pn">팽창밸브 막힘</b>냉매가 못 지나가니 압축기가 저압 쪽을 빨아 <b>부압</b>, 고압도 낮아요. 건조기 주변에 <b>이슬</b>. 먼지·수분 결빙, 감온통 가스 누설.'],
 open:[.74,.86,'<b class="pn">팽창밸브가 열린 채 고착</b>냉매가 너무 많이 넘어가 <b>양쪽 높음(특히 고압)</b>, 저압 배관에 <b>서리·이슬</b>이 잔뜩.'],
 comp:[.72,.26,'<b class="pn">압축기 결함</b>제대로 못 누르니 <b>저압은 높고 고압은 낮아요</b>. 두 값이 서로 가까워져요.'],
 flow:[0,.46,'<b class="pn">냉매 비순환</b>운전 중 저압이 <b>부압이 됐다가 정상이 됐다가</b> 해요. 흐름이 막혔다 풀렸다 하는 모습이에요.']};
let GS='ok',cur=[.42,.5];
function drawGauge(s){
  const G=GG[GS];let lo=G[0];if(GS==='flow')lo=Math.sin(s*1.6)>0?.42:-.08;
  cur[0]+=(lo-cur[0])*.08;cur[1]+=(G[1]-cur[1])*.08;
  const dial=(cx,v,col,title)=>{const A=x=>(-120+x*240)*D2R,pt=(x,r)=>[cx+Math.sin(A(x))*r,106-Math.cos(A(x))*r];
    let h=circ(cx,106,76,col,'#fff',9);
    const arc=(a,b,c,w)=>{const p=pt(a,58),q=pt(b,58);return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} A58 58 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}" fill="none" stroke="${c}" stroke-width="${w||9}"/>`};
    h+=arc(-.12,0,PUR)+arc(.02,.33,'#e3e7ef')+arc(.34,.58,GRN)+arc(.59,1,'#f4c7c7');
    const z=pt(0,44);h+=T(z[0],z[1]+4,'0',INK,11)+T(pt(-.1,73)[0]+6,197,'부압',PUR,11);
        const n=pt(clamp(v,-.12,1),56);h+=line(cx,106,n[0].toFixed(1),n[1].toFixed(1),INK,4)+circ(cx,106,6,INK,INK);
    h+=T(cx,142,title,col,15);return h};
  return dial(92,cur[0],BLUE,'저압')+dial(268,cur[1],RED,'고압');
}
player('f_gauge',drawGauge);
pick('gg',v=>{GS=v;$('ggInfo').innerHTML=GG[v][2]});if($('ggInfo'))$('ggInfo').innerHTML=GG.ok[2];

/* ===================== 10-2. 냉매 양: 응축기 안이 이렇게 달라요 (어드바이저 카드) ===================== */
const AM={low:{f:.08,p:[.18,.22],c:'<b class="pn">냉매 부족</b><br>액체로 채워진 자리가 거의 없고, 돌 냉매 자체가 적어요. <b>저압·고압이 둘 다 낮고</b> 덜 시원해요. 사이트글라스에 기포가 보여요.'},
 ok:{f:.3,p:[.42,.5],c:'<b class="pn">정상</b><br>응축기 위쪽은 기체(열을 버리는 곳), 아래쪽 조금은 액체예요. 열 버릴 면적이 충분해서 압력이 초록 구간에 있어요.'},
 high:{f:.78,p:[.72,.82],c:'<b class="pn">냉매가 너무 많음</b><br>응축기 안에 <b>액체가 꽉 차서</b> 기체가 열을 버릴 자리가 줄어요. 열을 못 버리니 <b>저압·고압이 둘 다 높아지고</b> 오히려 덜 시원해요. (응축기 막힘·공기 혼입도 같은 모습이라 회수해서 양을 재요)'}};
let AS='ok',AF=.3,AP=[.42,.5];
function drawAmt(s){
  const G=AM[AS];AF+=(G.f-AF)*.06;AP[0]+=(G.p[0]-AP[0])*.06;AP[1]+=(G.p[1]-AP[1])*.06;
  const X=44,Y=58,W=160,H=190,gh=H*(1-AF),lh=H*AF;let g='';
  g+=T(X+W/2,26,'응축기 안쪽 (옆에서 본 모습)',INK,15);
  g+=`<rect x="${X}" y="${Y}" width="${W}" height="${gh.toFixed(1)}" fill="#fde2d8"/>`;
  g+=`<rect x="${X}" y="${(Y+gh).toFixed(1)}" width="${W}" height="${lh.toFixed(1)}" fill="#fbd38d"/>`;
  for(let i=1;i<9;i++)g+=line(X+4,Y+i*H/9,X+W-4,Y+i*H/9,'#ffffff',2.2);
  g+=box(X,Y,W,H,INK,'none',6,3);
  // 기체 점(위에서 아래로 천천히) / 액체 점(아래에서 모여 있음)
  let gd='',ld='';
  for(let k=0;k<14;k++){const col=k%5,x=X+16+col*34,t=((s*.12+k*.173+col*.31)%1),y=Y+8+t*(gh-14);
    if(gh>26&&y<Y+gh-6)gd+=`<circle cx="${x}" cy="${y.toFixed(1)}" r="4.2"/>`}
  for(let k=0;k<12;k++){const col=k%5,x=X+16+col*34+Math.sin(s*.8+k)*3,row=Math.floor(k/5),y=Y+H-12-row*18+Math.cos(s*.7+k)*2;
    if(lh>(Y+H-y)+4)ld+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2"/>`}
  g+=`<g fill="${RED}">${gd}</g><g fill="${BLUE}">${ld}</g>`;
  // 들어오는 곳 / 나가는 곳
  g+=line(X+W/2,Y-18,X+W/2,Y,RED,5)+TL(X+W/2-10,Y-6,'뜨거운 기체 입구',RED,12,'end');
  g+=line(X+W/2,Y+H,X+W/2,Y+H+18,BLUE,5)+TL(X+W/2,Y+H+34,'액체로 나가요',BLUE,12);
  // 열 버리는 화살표: 기체 구간 높이에 비례
  const n=Math.max(0,Math.round(gh/H*6));
  for(let i=0;i<n;i++){const yy=Y+18+i*(gh-30)/Math.max(1,n-1||1);const sh=Math.sin(s*1.6+i)*3;
    g+=svgArrowH(X-2+sh,yy,-34,ORG,3)}
  g+=TL(X-30,Y+H+54,'← 바깥바람에 열을 버려요',ORG,12,'start');
  // 영역 이름
  if(gh>36)g+=TL(X+W/2,Y+gh/2+4,'기체: 열을 버리는 곳',RED,13);
  if(lh>36)g+=TL(X+W/2,Y+gh+lh/2+4,'액체: 꽉 찬 자리',BLUE,13);
  // 압력 막대 2개
  const bar=(x,v,col,t)=>{const bh=150,by=Y+10;let b='';
    b+=box(x,by,30,bh,INK,'#fff',5,2.5);
    b+=`<rect x="${x+2}" y="${(by+bh*(1-.58)).toFixed(1)}" width="26" height="${(bh*.24).toFixed(1)}" fill="#bbf7d0"/>`;
    const hh=bh*clamp(v,.03,1);b+=`<rect x="${x+2}" y="${(by+bh-hh).toFixed(1)}" width="26" height="${(hh-2).toFixed(1)}" rx="3" fill="${col}"/>`;
    b+=T(x+15,by+bh+22,t,col,14);return b};
  g+=bar(232,AP[0],BLUE,'저압')+bar(288,AP[1],RED,'고압');
  g+=TL(274,Y-2,'압력',INK,13)+TL(274,Y+14,'(초록 = 정상)','#16a34a',11);
  return g;
}
function initAmt(){if(!$('f_amt')||$('f_amt').dataset.on)return;$('f_amt').dataset.on=1;
  player('f_amt',drawAmt);
  pick('am',v=>{AS=v;$('c_amt').innerHTML=AM[v].c});$('c_amt').innerHTML=AM.ok.c}
window.hvacAmt=initAmt;

/* ===================== 10-3. 히터: 냉각수가 모자라면 (어드바이저 카드) ===================== */
const HM={ok:{h:.96,t:.7,r:1,w:'따뜻한 바람',c:'<b class="pn">정상</b><br>냉각수가 가득 차서, 엔진에서 데워진 물이 가장 높은 곳(히터코어)까지 올라와요. 그 열로 바람이 데워져요.'},
 low:{h:.2,t:.18,r:.42,w:'미지근한 바람',c:'<b class="pn">냉각수 부족</b><br>물이 모자라면 <b>가장 높은 곳인 히터코어부터 비어요</b>. 윗부분이 공기로 차서 뜨거운 물이 덜 닿고, 바람이 잘 안 데워져요. 보조 탱크 수위가 MIN 아래예요. 줄어든 물은 어딘가로 새고 있다는 뜻이라 새는 곳을 찾아야 하고, 계속 타면 과열 위험도 있어요.'}};
let HS2='ok',HF2=.96,HT2=.7,HR2=1;
function trunc(p,len){const o=[p[0]];let L=0;for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(L+s<=len){o.push(p[i]);L+=s}else{const f=(len-L)/s;o.push([p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f]);break}}return o}
function drawHtr(s){
  const G=HM[HS2];HF2+=(G.h-HF2)*.06;HT2+=(G.t-HT2)*.06;HR2+=(G.r-HR2)*.06;let g='';
  g+=T(180,16,'냉각수가 도는 길 (옆에서 본 모습)',INK,15);
  const sup=[[90,200],[90,100],[190,100]],ret=[[330,100],[346,100],[346,304],[90,304],[90,280]];
  g+=track(sup,RED,9,.22)+track(ret,BLUE,9,.18);
  // 히터코어
  const cx=190,cy=66,cw=140,ch=68,lh=ch*HF2;
  g+=`<rect x="${cx}" y="${cy}" width="${cw}" height="${(ch-lh).toFixed(1)}" fill="#eef2f7"/><rect x="${cx}" y="${(cy+ch-lh).toFixed(1)}" width="${cw}" height="${lh.toFixed(1)}" fill="#fdba74"/>`;
  for(let i=1;i<7;i++)g+=line(cx+i*cw/7,cy+4,cx+i*cw/7,cy+ch-4,'#ffffff',2);
  g+=box(cx,cy,cw,ch,INK,'none',6,3);
  if(HF2<.9)g+=TL(cx+cw/2,cy+20,'공기',GRY,13);
  g+=TL(cx+cw/2,cy+ch+18,'히터코어 (대시보드 속 · 제일 높은 곳)',INK,11.5);
  // 바람
  const warm=HF2>.6,wc=warm?ORG:'#7aa7d9';
  for(let i=0;i<3;i++){const x=cx+28+i*42,y1=cy-4,y2=cy-24-(warm?4:0);g+=line(x,y1,x,y2+8,wc,3.5)+`<path d="M${x} ${y2} L${x-7} ${y2+10} L${x+7} ${y2+10}Z" fill="${wc}"/>`}
  g+=TL(cx+cw/2,cy-34,'실내로 나오는 바람: '+G.w,warm?ORG:'#3b6fb0',12.5);
  // 엔진
  g+=box(30,200,120,80,INK,'#fee2e2',8,3)+T(90,236,'엔진',INK,16)+T(90,258,'열을 만들어요',RED,12);
  // 보조 탱크
  const tx=176,ty=216,tw=56,th=72,wh=th*HT2;
  g+=`<rect x="${tx}" y="${(ty+th-wh).toFixed(1)}" width="${tw}" height="${wh.toFixed(1)}" fill="#bfdbfe"/>`+box(tx,ty,tw,th,INK,'none',6,3);
  g+=line(tx,ty+th*.2,tx+tw,ty+th*.2,GRN,2,'5 4')+line(tx,ty+th*.78,tx+tw,ty+th*.78,RED,2,'5 4');
  g+=TL(tx+tw+6,ty+th*.2+4,'MAX',GRN,11,'start')+TL(tx+tw+6,ty+th*.78+4,'MIN',RED,11,'start')+TL(tx+tw/2,ty-8,'보조 탱크',INK,12);
  g+=line(150,252,tx,252,BLUE,4);
  // 흐름 점
  g+=dots(trunc(sup,HR2*polyLen(sup)),RED,s*34,HR2<.8?30:20,3.8);
  g+=dots(ret,BLUE,s*34*(.4+.6*HR2),HR2<.8?46:22,3.8);
  // 공기 방울(부족할 때 윗부분)
  if(HF2<.9){for(let k=0;k<4;k++){const t=((s*.15+k*.27)%1);g+=circ(cx+22+k*32,cy+ch*.1+Math.sin(s+k)*2+t*6,4,GRY,'#fff',1.8)}}
  return g;
}
function initHtr(){if(!$('f_htr')||$('f_htr').dataset.on)return;$('f_htr').dataset.on=1;
  player('f_htr',drawHtr);
  pick('hm',v=>{HS2=v;$('c_htr').innerHTML=HM[v].c});$('c_htr').innerHTML=HM.ok.c}
window.hvacHtr=initHtr;

/* ===================== 11. 기체 / 액체 충전 ===================== */
let LIQ=false;
function drawCharge(s){
  const d=s*46;let g='';
  g+=box(10,8,340,34,LIQ?ORG:BLUE,LIQ?'#fff7e0':'#eef4ff',10)+T(180,31,LIQ?'통 거꾸로 · 고압 쪽 · 엔진 끔':'통 똑바로 · 저압 쪽 · 엔진 켬',INK,15);
  // 냉매 통
  g+=`<g transform="translate(64 130)${LIQ?' rotate(180)':''}">${box(-30,-52,60,104,INK,'#fff',14)+`<rect x="-10" y="-66" width="20" height="14" fill="#8a93a3" stroke="${INK}"/>`}</g>`;
  g+=LIQ?`<rect x="37" y="122" width="54" height="57" rx="10" fill="${ORG}" opacity=".55"/>`:`<rect x="37" y="140" width="54" height="39" rx="10" fill="${ORG}" opacity=".55"/>`;
  g+=T(64,234,'냉매 통',INK,13)+T(64,250,LIQ?'아래 액체가 나옴':'위 기체가 나옴','#5b6475',12);
  const path=LIQ?[[64,196],[64,214],[150,214],[232,110],[262,110]]:[[64,64],[64,54],[150,54],[232,170],[262,170]];
  const col=LIQ?ORG:BLUE;
  g+=track(path,col,10,.22)+dots(path,col,d,LIQ?12:30,LIQ?5:4);
  g+=box(262,92,78,36,LIQ?RED:GRY,LIQ?'#fff1f1':'#fff',8)+T(301,115,'고압 포트',LIQ?RED:GRY,13);
  g+=box(262,152,78,36,LIQ?GRY:BLUE,LIQ?'#fff':'#eef4ff',8)+T(301,175,'저압 포트',LIQ?GRY:BLUE,13);
  if(LIQ)g+=line(226,158,246,182,RED,4)+line(246,158,226,182,RED,4)+TL(236,200,'저압 잠금!',RED,13);
  g+=circ(301,226,20,INK,'#fff',2.5)+fan(301,226,16,LIQ?0:s*300,'#cbd5e1')+T(301,262,LIQ?'압축기 정지':'압축기 작동',INK,13);
  return g;
}
player('f_charge',drawCharge);
pick('chg',v=>{LIQ=v==='liq'});

/* ===================== 12. TXV ↔ CCOT: 팬에 물 떨어뜨리기 = 실제 에어컨 ===================== */
let TX='txv',WX='hot';
function drawTxcc(s){
  const cc=TX==='ccot',hot=WX==='hot',cyc=cc&&!hot,u=s%12,on=!cyc||u<8;
  const ft=cyc?Math.floor(s/12)*8+Math.min(u,8):s;   // 흐른 시간(압축기 꺼지면 멈춤)
  let g='';
  const msg=!cc?(hot?'더운 날: 밸브를 크게 → 전부 끓어요':'선선한 날: 밸브를 조금 → 전부 끓어요')
    :hot?'더운 날: 같은 구멍, 전부 끓어요':on?'선선한 날: 같은 구멍 → 액체가 남아요':'너무 차가움 → 압축기 OFF (잠깐 쉬기)';
  g+=box(8,6,344,34,on?(cyc?ORG:GRN):RED,on?(cyc?'#fff7e0':'#eefaf2'):'#fff1f1',10)+T(180,29,msg,INK,15);
  /* --- 비유: 팬 --- */
  g+=T(12,62,'비유: 뜨거운 팬',"#5b6475",14,'start');
  if(!cc){const open=hot?16:6;
    g+=line(90,82,150,82,INK,9)+line(150,82,150,98,INK,9)+line(120,82,120,66,INK,4)+line(120-open,66,120+open,66,RED,6)
      +T(166,80,'손으로 조절',INK,14,'start')+T(166,98,hot?'많이 틀기':'조금만 틀기',RED,14,'start');
  }else{
    g+=box(96,70,60,20,INK,'#e9edf5',5,2)+box(144,90,12,8,INK,'#e9edf5',2,2)
      +T(166,80,'구멍 크기 고정',INK,14,'start')+T(166,98,on?'늘 같은 양':'펌프를 잠깐 끔',on?'#5b6475':RED,14,'start');
  }
  const n=!cc?(hot?5:2):3;
  if(on)for(let i=0;i<n;i++){const p=(s*.8+i/n)%1;g+=`<circle cx="150" cy="${(104+p*48).toFixed(1)}" r="4.5" fill="${CYA}"/>`}
  g+=line(14,162,56,162,INK,7)+box(56,156,190,14,INK,'#4b5563',6,2);
  const fl=(x,h)=>`<path d="M${x} ${196} C${x-9} ${190} ${x-4} ${196-h*.6} ${x} ${196-h} C${x+2} ${196-h*.55} ${x+11} ${188} ${x} 196Z" fill="${ORG}" stroke="${RED}" stroke-width="1.5"/>`;
  const nf=hot?7:3;for(let i=0;i<nf;i++){const x=hot?76+i*25:111+i*40;g+=fl(x,(hot?22:13)+Math.sin(s*6+i*2)*2)}
  const pool=cyc?(on?u/8:Math.max(0,1-(u-8)/4)):0;
  if(!cyc&&on)for(let i=0;i<3;i++){const p=(s*.5+i/3)%1,x=118+i*30;g+=`<path d="M${x} ${150-p*30} q6 -6 0 -12 q-6 -6 0 -12" fill="none" stroke="#94a3b8" stroke-width="2.5" opacity="${(1-p).toFixed(2)}"/>`}
  if(cc){g+=box(262,170,62,28,INK,'#fff',5,2)+T(293,214,'물받이',INK,14);
    if(pool>0)g+=`<ellipse cx="150" cy="155" rx="${(20+pool*76).toFixed(1)}" ry="${(3+pool*3).toFixed(1)}" fill="${CYA}" opacity=".85"/>`;
    const th=cyc?Math.max(0,pool-.35)*30:0;
    if(th>0)g+=`<rect x="264" y="${(196-th).toFixed(1)}" width="58" height="${th.toFixed(1)}" fill="${CYA}" opacity=".8"/>`+track([[244,156],[262,172]],CYA,6,.8);
  }
  /* --- 실제 차 --- */
  g+=line(8,224,352,224,'#d5dbe8',2,'6 5')+T(12,246,'= 실제 에어컨',"#5b6475",14,'start');
  const IN=cc?[[6,300],[118,300]]:[[6,300],[34,300],[70,300],[118,300]];
  g+=track(IN,ORG)+dots(IN,ORG,ft*40,!cc&&!hot?24:14,4.5);
  g+=TL(8,262,'응축기에서',ORG,12,'start');
  if(!cc){g+=box(34,268,36,66,INK,'#fff3d6',10)+`<rect x="37" y="302" width="30" height="29" rx="7" fill="${ORG}" opacity=".6"/>`+TL(62,354,'리시버드라이어',INK,13)+TL(62,371,'받아 두기',ORG,13);
    g+=`<path d="M118 286 L146 314 L146 286 L118 314Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`+TL(132,276,'팽창밸브',INK,13)+TL(134,332,hot?'크게 열림':'조금 열림',RED,13);
  }else{g+=box(116,288,32,24,INK,'#fff')+line(120,294,130,299,INK,3)+line(130,299,144,294,INK,3)+line(120,306,130,301,INK,3)+line(130,301,144,306,INK,3)+TL(132,276,'오리피스',INK,13)+TL(132,332,'크기 고정','#5b6475',13);}
  /* 증발기 */
  const E=[[146,300],[325,300],[325,344],[215,344],[215,386],[190,386]];
  g+=box(190,262,154,140,cyc?'#0b7285':INK,cyc&&(u>5||!on)?'#dff6fb':'#fff',8)+T(267,282,'증발기',INK,14)+track(E,CYA);
  {const L=polyLen(E),sp=cc?20:(hot?18:34),m=Math.round(L/sp);
    for(let k=0;k<m;k++){const d=((ft*42+k*L/m)%L+L)%L,f=d/L,[x,y]=at(E,d),wet=cyc?(f<.55||k%2===0):f<.68;
      g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${wet?5:3.5}" fill="${wet?CYA:BLUE}"/>`}}
  g+=T(267,420,cyc?'덜 끓은 액체가 나감':'다 끓어 기체로 나감',cyc?'#0b7285':BLUE,13);
  /* 돌아가는 길 */
  if(!cc){const R=[[190,386],[166,386],[166,442],[66,442]];
    g+=track(R,BLUE)+dots(R,BLUE,ft*40,hot?20:34,4);
    g+=line(176,378,132,378,'#8a93a3',2,'4 4')+line(132,378,132,338,'#8a93a3',2,'4 4')+box(170,379,18,14,INK,'#fde68a',4,2)
      +TL(124,394,'감온통: 출구',INK,12,'end')+TL(124,410,'온도를 보고 조절',INK,12,'end')+TL(112,466,'기체만',BLUE,13);
  }else{const R1=[[190,386],[166,386],[166,430],[148,430]],R2=[[106,430],[86,430],[86,442],[66,442]];
    g+=track(R1,BLUE)+track(R2,BLUE)+dots(R1,BLUE,ft*40,22,4)+(cyc?dots(R1,CYA,ft*40+11,22,5):'')+dots(R2,BLUE,ft*40,20,4);
    const lv=hot?9:8+pool*34;
    g+=box(106,418,42,58,INK,'#eaf1ff',12)+`<rect x="109" y="${(473-lv).toFixed(1)}" width="36" height="${lv.toFixed(1)}" rx="6" fill="${CYA}" opacity=".85"/>`
      +box(118,408,18,11,on?INK:RED,on?'#fde68a':'#fecaca',3,2)+TL(112,404,'저압 스위치',on?INK:RED,12)
      +TL(166,494,'어큐뮬레이터: 모아 두기','#0b7285',13);
    g+=TL(86,466,'기체만',BLUE,13);
  }
  g+=circ(42,442,24,on?INK:RED,'#fff',2.5)+fan(42,442,19,ft*230,'#cbd5e1')+TL(38,488,on?'압축기 ON':'압축기 OFF',on?INK:RED,13);
  return g;
}
function txCap(){const k=TX+WX;$('c_txcc').innerHTML={
  txvhot:'팬이 뜨거우니 <b>많이 부어도</b> 다 끓어요. 밸브를 크게 열어 냉매를 많이 보내요.',
  txvcool:'팬이 덜 뜨거우니 <b>조금만</b> 부어요. 그래서 고일 일이 없어요.',
  ccothot:'늘 같은 양인데 팬이 뜨거워 <b>다 끓어요</b>. 압축기는 계속 돌아요.',
  ccotcool:'늘 같은 양을 붓는데 팬이 덜 뜨거워 <b>물이 고여요</b> → <b>물받이</b>(어큐뮬레이터)로 받고, 잠깐 <b>그만 부어요</b>(압축기 OFF). 꺼져 있는 동안 실내 바람의 열로 <b>남은 액체가 끓어 기체</b>가 되고, 압력이 오르면 스위치가 닫혀 압축기가 다시 켜져요.'}[k]}
const STP={
 txv:[['압축기','저온·저압 기체 → <b>고온·고압 기체</b>','바깥 공기보다 <b>더 뜨겁게</b> 만들어야 열이 밖으로 빠져요'],
  ['응축기','고온·고압 기체 → <b>고압 액체</b>','바람으로 식혀 열을 버려요 → 다시 액체'],
  ['리시버드라이어 (건조기)','고압 액체 → <b>고압 액체</b> (수분만 제거)','밸브가 크게 열 때 줄 액체를 <b>받아 두고</b>, 수분을 걸러요'],
  ['팽창밸브','고압 액체 → <b>저온·저압 습증기</b>(안개)','좁은 구멍을 지나며 압력 뚝 → <b>온도도 뚝</b>. 출구 온도를 보고 양을 <b>조절</b>'],
  ['증발기','저온·저압 습증기 → <b>저온·저압 기체</b>','실내 바람의 열을 먹고 끓어요 → 바람이 시원해져요 (기체만 압축기로)']],
 ccot:[['압축기','저온·저압 기체 → <b>고온·고압 기체</b>','바깥 공기보다 <b>더 뜨겁게</b> 만들어야 열이 밖으로 빠져요'],
  ['응축기','고온·고압 기체 → <b>고압 액체</b>','바람으로 식혀 열을 버려요 → 다시 액체'],
  ['오리피스 튜브','고압 액체 → <b>저온·저압 습증기</b>(안개)','구멍 크기가 <b>고정</b>이라 양은 조절 못 해요. 압력 뚝 → 온도도 뚝'],
  ['증발기','저온·저압 습증기 → <b>기체</b> (덜 끓으면 액체 섞임)','실내 바람의 열을 먹고 끓어요. 선선한 날은 다 못 끓일 수 있어요'],
  ['어큐뮬레이터','기체+남은 액체 → <b>기체만</b>','액체는 눌러도 줄지 않아 압축기가 부서져요 → <b>모아 두고</b> 기체만 보내요. 수분도 여기서 걸러요']]};
function txSteps(){const L=STP[TX],ccot=TX==='ccot';if(!$('txSteps'))return;
  $('txFlow').innerHTML=L.map((r,i)=>`<span${(ccot?[2,4]:[2,3]).includes(i)?' class="k"':''}>${r[0].split(' ')[0]}</span>`).join('<i>→</i>')+'<i>→ (다시 압축기)</i>';
  $('txSteps').innerHTML='<table class="vt"><tr><th>단계</th><th>들어갈 때 → 나올 때</th><th>왜 이렇게 해요?</th></tr>'+L.map((r,i)=>`<tr><td>${'①②③④⑤'[i]} ${r[0].replace(/ \(/,'<br><small>(')+(r[0].includes('(')?'</small>':'')}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')+'</table>'
  +'<div class="key"><b>압축기에는 기체만</b> 들어가야 해요. 액체는 눌러도 줄지 않아서 압축기가 <b>부서질 수 있어요</b>.</div>'}
player('f_txcc',drawTxcc);
pick('tx',v=>{TX=v;txCap();txSteps()});pick('wx',v=>{WX=v;txCap()});if($('c_txcc')){txCap();txSteps()}

/* ===================== 13. A/C 켬·끔 나란히 ===================== */
function drawAc(s){
  let g='';
  const air=(x,y0,y1,c,wet)=>{let r='';for(let i=0;i<4;i++){const q=(s*.35+i/4)%1,y=y0+(y1-y0)*q;r+=`<circle cx="${x}" cy="${y.toFixed(1)}" r="6" fill="${c}"/>`;if(wet)r+=`<circle cx="${x+13}" cy="${(y+3).toFixed(1)}" r="3.5" fill="${CYA}"/><circle cx="${x-13}" cy="${(y-3).toFixed(1)}" r="3.5" fill="${CYA}"/>`}return r};
  for(const on of [true,false]){
    const o=on?6:184,mid=o+75;
    g+=box(o,4,170,32,on?BLUE:GRY,on?'#eaf1ff':'#eef0f4',9)+T(o+85,26,on?'A/C 켬':'A/C 끔',on?BLUE:'#5b6475',17);
    g+=T(mid,56,'덥고 습한 바람',ORG,14)+air(mid,66,104,ORG,true);
    g+=box(o+35,110,80,54,on?'#0b7285':GRY,on?'#dff6fb':'#eef0f4',8)+T(mid,133,'증발기',on?'#0b7285':GRY,15)+T(mid,154,on?'차가움':'안 차가움',on?'#0b7285':GRY,14);
    if(on){g+=`<rect x="${o+35}" y="157" width="80" height="7" fill="${CYA}" opacity=".55"/>`;
      for(let i=0;i<3;i++){const q=(s*.6+i/3)%1;g+=`<circle cx="${o+22}" cy="${(160+q*84).toFixed(1)}" r="4.5" fill="${CYA}"/>`}
      g+=line(o+35,160,o+24,160,CYA,4)+T(o+24,263,'물 빠짐','#0b7285',13)}
    g+=air(mid,176,248,on?BLUE:ORG,!on)+`<path d="M${mid-10} 252 L${mid} 266 L${mid+10} 252Z" fill="${on?BLUE:ORG}"/>`;
    g+=line(o+115,150,o+140,186,on?CYA:'#c3cad8',5)+circ(o+140,204,19,on?INK:GRY,'#fff',2.5)+fan(o+140,204,15,on?s*260:0,'#cbd5e1')+T(o+140,240,'압축기',on?INK:GRY,13)+T(o+140,257,on?'돌아요':'멈춤',on?BLUE:RED,14);
    g+=box(o,274,170,60,on?BLUE:ORG,on?'#eaf1ff':'#fff4e5',12)+T(o+85,298,on?'시원하고':'덥고 습한',on?BLUE:'#b45309',16)+T(o+85,321,on?'뽀송한 바람':'바람 그대로',on?BLUE:'#b45309',16);
  }
  g+=line(180,40,180,266,'#d5dbe8',2,'6 5');
  return g;
}
player('f_ac',drawAc);
})();
