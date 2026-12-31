/* 편의장치 움직이는 그림 (2026-12-28). edu.js 다음에 불러온다.
   그림을 누르거나 ⏸ 버튼을 누르면 그 그림만 진짜로 멈춘다. */
(function(){
const BLUE='#2563eb',RED='#e0582b',ORG='#f59e0b',GRY='#8a93a3',GRN='#16a34a',YEL='#f2b705',INK=COL.ink;
const T=(x,y,t,c,sz,an)=>svgText(x,y,t,{col:c||INK,size:sz||14,bold:true,anchor:an||'middle'});
const TL=(x,y,t,c,sz,an)=>`<text x="${x}" y="${y}" text-anchor="${an||'middle'}" font-size="${sz||13}" font-weight="800" fill="${c||INK}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
const box=(x,y,w,h,c,f,r,sw)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r==null?8:r}" fill="${f||'#fff'}" stroke="${c||INK}" stroke-width="${sw==null?2.5:sw}"/>`;
const line=(x1,y1,x2,y2,c,w,dash)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||INK}" stroke-width="${w||2}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`;
const circ=(x,y,r,c,f,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}" stroke="${c||INK}" stroke-width="${w==null?2:w}"/>`;
function player(id,draw){
  const el=$(id);if(!el)return;let on=true,acc=0,last=0;
  const btn=document.querySelector(`[data-pl="${id}"]`);
  const tg=()=>{on=!on;if(btn)btn.textContent=on?'⏸ 멈춤':'▶ 움직이기'};
  el.style.cursor='pointer';el.addEventListener('click',tg);if(btn)btn.onclick=tg;
  anim(id,t=>{const d=last?Math.min(100,t-last):0;last=t;if(on)acc+=d;el.innerHTML=draw(acc/1000)});
}
function pick(attr,cb){const bs=[...document.querySelectorAll(`[data-${attr}]`)];
  bs.forEach(b=>b.onclick=()=>{bs.forEach(c=>c.classList.toggle('on',c===b));cb(b.dataset[attr])});}
function polyLen(p){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
function at(p,d){for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=s){const f=s?d/s:0;return[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f]}d-=s}return p[p.length-1]}
function dots(p,c,dist,sp,r,n0){const L=polyLen(p);if(L<1)return'';let g='';const n=n0||Math.max(1,Math.round(L/(sp||22)));
  for(let k=0;k<n;k++){const d=((dist+k*L/n)%L+L)%L;const[x,y]=at(p,d);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r||4}"/>`}
  return `<g fill="${c}">${g}</g>`}
const track=(p,c,w,op)=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-opacity="${op==null?.2:op}" stroke-width="${w||8}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ===== 1. 와이퍼 파킹: 스위치를 꺼도 제자리까지 ===== */
let PK='with';
function drawPark(s){
  const P=8,t=s%P,OFF=4.5,DONE=6,SW=3,th0=8,span=164,wth=PK==='with';
  const sweep=u=>th0+span*(0.5-0.5*Math.cos(2*Math.PI*u/SW));
  const peak=th0+span;
  const th=t<OFF?sweep(t):(wth?(t<DONE?sweep(t):th0):peak);
  const sw=t<OFF,contact=wth&&t<DONE,run=wth?t<DONE:t<OFF;
  const px=180,py=215,L=140,rad=a=>a*D2R;
  const ex=px-L*Math.cos(rad(th)),ey=py-L*Math.sin(rad(th));
  let g='';
  g+=`<path d="M30 215 Q180 -10 330 215Z" fill="#e8f1fb" stroke="${INK}" stroke-width="2.5"/>`;
  g+=T(180,92,'앞 유리',GRY,14);
  if(t>=OFF){const kx=px-L*Math.cos(rad(peak)),ky=py-L*Math.sin(rad(peak));
    g+=line(px,py,kx,ky,RED,3,'6 6')+TL(kx-6,ky-14,'스위치 끈 자리',RED,13,'end');}
  g+=line(px,py,ex,ey,INK,7)+circ(px,py,9,INK,'#fff',3);
  g+=T(px,238,'모터',INK,13);
  g+=box(8,6,168,34,sw?GRN:RED,sw?'#eefaf2':'#fff1f1',8,2.5)+T(92,29,'스위치 '+(sw?'켬(ON)':'끔(OFF)'),sw?'#1f7a44':RED,15);
  g+=box(184,6,168,34,wth?(contact?ORG:GRN):GRY,wth?(contact?'#fff7e6':'#eefaf2'):'#f1f3f6',8,2.5)+T(268,29,wth?('파킹 접점 '+(contact?'닫힘':'끊김')):'파킹 접점 없음',wth?(contact?'#b26a00':'#1f7a44'):GRY,15);
  let msg;
  if(t<OFF)msg='스위치가 켜져 있어 계속 움직여요';
  else if(wth)msg=t<DONE?'껐어도 접점이 닫혀 있어 파킹까지 가요':'파킹 도착 → 접점이 끊겨 정지';
  else msg='접점이 없으면 끈 자리에서 그대로 멈춰요';
  g+=T(180,266,msg,(!sw&&(!wth||t<DONE))?RED:'#5b6475',14);
  if(wth&&t>=DONE)g+=TL(60,196,'파킹 위치',GRN,13);
  return g;
}
player('f_park',drawPark);
pick('pk',v=>{PK=v;const c=$('c_pk');if(c)c.innerHTML=v==='with'?'<b>파킹 접점이 있을 때</b>: 스위치를 꺼도 파킹 위치까지 가서 멈춰요':'<b>파킹 접점이 없다면</b>: 스위치를 끄는 순간 그 자리에서 멈춰요 (가정)'});

/* ===== 2. 레인센서: 빛이 얼마나 돌아오나 ===== */
let RN='dry',RP='';
const RPT={led:'<b>발광 다이오드</b>: 유리 쪽으로 빛(Beam)을 <b>쏴요</b>.',pd:'<b>수광 다이오드</b>: 유리에서 되돌아온 빛의 <b>양을 재요</b>. 덜 돌아오면 젖었다고 알아요.',fib:'<b>광학섬유</b>: 빛이 지나가는 <b>길(빛 통로)</b>이에요. 발광→유리, 유리→수광으로 안내해요. (교재엔 이름만 나와요 · 쌤 확인)',pad:'<b>커플링 패드</b>: 센서를 유리에 <b>붙이는 투명 패드</b>예요. 사이에 기포가 있으면 빛이 약해져 오작동해요.'};
function drawRain(s){
  const wet=RN==='wet',H=k=>RP===k;
  const path=[[60,200],[180,78],[300,200]];
  let g='';
  g+=box(20,60,320,18,INK,'#dbe9f7',4,2)+TL(24,100,'유리',GRY,13,'start')+TL(24,40,'↑ 바깥',GRY,13,'start');
  g+=box(70,78,220,12,H('pad')?ORG:'#7fb08a',H('pad')?'#ffe9b8':'#e3f3e7',2,H('pad')?3:1.5)+TL(346,106,'커플링 패드',H('pad')?'#b26a00':GRN,12,'end');
  g+=track([[60,200],[110,142]],H('fib')?ORG:BLUE,H('fib')?14:10,H('fib')?.6:.22)+track([[300,200],[250,142]],H('fib')?ORG:BLUE,H('fib')?14:10,H('fib')?.6:.22);
  g+=TL(22,160,'광학섬유',H('fib')?'#b26a00':BLUE,12,'start')+TL(338,160,'광학섬유',H('fib')?'#b26a00':BLUE,12,'end');
  g+=box(44,200,32,26,H('led')?ORG:INK,H('led')?'#ffe9b8':'#fff',4,H('led')?4:2.5)+TL(60,246,'발광 다이오드',H('led')?'#b26a00':BLUE,12.5)+box(284,200,32,26,H('pd')?ORG:INK,H('pd')?'#ffe9b8':'#fff',4,H('pd')?4:2.5)+TL(300,246,'수광 다이오드',H('pd')?'#b26a00':GRN,12.5);
  g+=track(path,YEL,8,.3);
  const up=[[180,78],[225,20]];
  if(wet){
    for(const x of [150,176,204])g+=`<ellipse cx="${x}" cy="62" rx="11" ry="8" fill="#9ec7ee" stroke="${BLUE}" stroke-width="2"/>`;
    g+=track(up,YEL,6,.28);
  }
  g+=dots([path[0],path[1]],YEL,s*60,24,5,6);
  const back=wet?[[180,78],[300,200]]:path.slice(1);
  g+=dots(back,YEL,s*60,wet?44:24,wet?3.2:5,wet?3:6);
  if(wet)g+=dots(up,YEL,s*60,24,4.5,3);
  if(wet)g+=TL(268,34,'새는 빛',RED,13);
  const got=wet?0.4:1;
  g+=T(180,270,'돌아온 빛',INK,13,'middle');
  g+=box(230,254,100,16,GRY,'#fff',4,2)+`<rect x="231" y="255" width="${(98*got).toFixed(0)}" height="14" rx="3" fill="${wet?RED:GRN}"/>`;
  return g;
}
player('f_rain',drawRain);
pick('rp',v=>{RP=v;const c=$('c_rp');if(c)c.innerHTML=RPT[v]||''});
pick('rn',v=>{RN=v;const c=$('c_rn');if(c)c.innerHTML=v==='wet'?'<b>물이 묻음</b>: 전반사가 깨져 빛이 밖으로 <b>샘</b> → 받는 빛 ↓ → 와이퍼를 움직여요':'<b>마른 유리</b>: 빛이 바깥 면에서 <b>전반사</b>로 거의 다 돌아와요 → 와이퍼 대기'});

/* ===== 3. 파워 윈도우 끼임 반전 ===== */
let WN='a';
const WSC={
 a:{obj:150,to:300,txt:'4~250mm에서 끼임 → 300mm까지 내려가요'},
 b:{obj:330,to:380,txt:'250mm 이상에서 끼임 → 50mm만 내려가요'},
 c:{obj:2,to:0,txt:'4mm 이하는 끼임을 검출하지 않아요'}};
const MM=[0,4,250,300,400],PX=[0,14,150,180,230];
function mm2px(m){for(let i=1;i<MM.length;i++)if(m<=MM[i])return PX[i-1]+(PX[i]-PX[i-1])*(m-MM[i-1])/(MM[i]-MM[i-1]);return PX[PX.length-1]}
function drawWin(s){
  const sc=WSC[WN],P=12,t=s%P;
  const start=400;let d,state;
  if(t<4){d=start-(start-sc.obj)*(t/4);state=0}
  else if(t<6){d=sc.obj;state=1}
  else if(t<9){const f=(t-6)/3;d=sc.obj+(sc.to-sc.obj)*f;state=2}
  else{d=sc.to;state=3}
  if(WN==='c'){if(t<4){d=start-(start-0)*(t/4)}else{d=0}state=t<4?0:3}
  const top=36,y=top+mm2px(d);
  let g='';
  g+=box(90,top-14,180,14,INK,'#cfd6e2',3,2)+TL(180,top-20,'창틀 끝',INK,13);
  g+=box(90,top,12,250,INK,'#e4e8f0',2,1.5)+box(258,top,12,250,INK,'#e4e8f0',2,1.5);
  g+=`<rect x="104" y="${y}" width="152" height="${(top+250-y).toFixed(0)}" fill="#bcd8f3" fill-opacity=".75" stroke="${BLUE}" stroke-width="2"/>`;
  const oy=top+mm2px(sc.obj);
  if(WN!=='c'||t<4)g+=box(148,oy-18,64,18,'#a9651f','#e7b87a',4,2)+T(180,oy-5,'손',INK,12);
  g+=TL(300,top+4,'0',GRY,12,'start');
  g+=line(280,top,280,top+250,GRY,1.5,'3 4');
  g+=TL(285,top+16,'위',GRY,12,'start')+TL(285,top+248,'아래',GRY,12,'start');
  g+=TL(180,298,Math.round(d)+' mm',INK,15);
  const m=state===1?'끼임 감지!':state===2?'내려가는 중':state===0?'올라가는 중':(WN==='c'?'닫힘 (검출 구간 밖)':'멈춤');
  g+=T(180,318,m,state===1||state===2?RED:'#5b6475',14);
  g+=T(180,338,sc.txt,INK,13);
  return g;
}
player('f_win',drawWin);
pick('wn',v=>{WN=v});

/* ===== 4. 오토 라이트: 밝기 → 전압 → 전조등 ===== */
function drawLight(s){
  const P=16,u=s%P,lux=Math.max(0,Math.min(160,160*(0.5+0.5*Math.cos(2*Math.PI*u/P))));
  const V=0.21+0.0242*lux,TH=45,on=lux<TH;
  let g='';
  const dark=Math.round(210-lux*0.7);
  g+=`<rect x="10" y="8" width="340" height="110" rx="12" fill="rgb(${dark-60},${dark-50},${dark})" stroke="${INK}" stroke-width="2.5"/>`;
  if(lux>60)g+=`<circle cx="310" cy="38" r="${14+lux/20}" fill="#ffd23f" fill-opacity="${Math.min(1,lux/120).toFixed(2)}"/>`;
  g+=box(70,66,120,34,INK,'#9aa7bd',10,2.5)+circ(96,102,10,INK,'#333',2)+circ(164,102,10,INK,'#333',2);
  g+=circ(184,80,9,on?'#b8860b':INK,on?'#fff3a0':'#d5dbe5',2.5);
  if(on)for(let i=0;i<4;i++)g+=`<polygon points="193,80 ${280},${52+i*18} ${280},${62+i*18}" fill="#ffe680" fill-opacity=".45"/>`;
  g+=TL(180,138,on?'어두워서 전조등이 켜져요':'밝아서 꺼져 있어요',on?'#b26a00':'#1f7a44',14);
  g+=T(180,162,'센서 출력 전압 (밝을수록 ↑)',INK,13);
  g+=box(30,172,300,24,INK,'#fff',6,2.5)+`<rect x="32" y="174" width="${(296*V/4.2).toFixed(0)}" height="20" rx="4" fill="${BLUE}"/>`;
  g+=T(180,218,'밝기 '+Math.round(lux)+' Lux → 약 '+V.toFixed(2)+' V',INK,15);
  g+=T(180,240,'50→1.42V · 100→2.63V · 150→3.84V','#5b6475',13);
  return g;
}
player('f_light',drawLight);

/* ===== 5. 5핀 릴레이 ===== */
let RL='off';
function drawRelay(s){
  const on=RL==='on';let g='';
  g+=box(20,40,320,200,INK,'#f4f6fa',10,3);
  // 코일 (왼쪽)
  g+=T(80,30,'코일 쪽 (작은 전류)',BLUE,13);
  g+=line(60,60,60,90,INK,3)+line(100,60,100,90,INK,3);
  for(let i=0;i<5;i++)g+=`<ellipse cx="80" cy="${100+i*14}" rx="26" ry="8" fill="none" stroke="${on?RED:GRY}" stroke-width="4"/>`;
  g+=line(60,90,60,100,INK,3)+line(100,90,100,100,INK,3)+line(60,170,60,200,INK,3)+line(100,170,100,200,INK,3);
  g+=TL(60,58,'85',INK,14)+TL(100,58,'86',INK,14);
  g+=TL(80,226,on?'전기 흘러 자석이 돼요':'전기 없음 → 자석 아님',on?RED:'#5b6475',13);
  // 접점 (오른쪽)
  g+=T(260,30,'접점 쪽 (큰 전류)',RED,13);
  g+=circ(210,150,8,INK,'#fff',3)+circ(310,150,8,INK,'#fff',3);
  g+=TL(210,178,'30',INK,14)+TL(310,178,'87',INK,14);
  const ay=on?150:120;
  g+=line(210,150,310,ay,on?RED:GRY,7);
  g+=line(210,150,210,100,INK,3)+line(310,150,310,100,INK,3);
  if(on)g+=dots([[210,100],[210,150],[310,150],[310,100]],RED,s*80,24,4.5);
  g+=TL(260,226,on?'붙어서 큰 전류 통과':'떨어져서 전류 끊김',on?RED:'#5b6475',13);
  return g;
}
player('f_relay',drawRelay);
pick('rl',v=>{RL=v;const c=$('c_rl');if(c)c.innerHTML=v==='on'?'<b>코일 ON</b>: 85↔86에 전기가 흘러 코일이 자석이 되고, 접점 30↔87이 <b>붙어요</b>':'<b>코일 OFF</b>: 접점 30↔87은 <b>떨어져</b> 있어요'});

/* ===== 6. 뒷유리 열선: 가운데 전압이 왜 반인가 ===== */
let DF='ok';
function vcol(v){const f=Math.max(0,Math.min(1,v/12));const r=Math.round(224*f+37*(1-f)),g=Math.round(88*f+99*(1-f)),b=Math.round(43*f+235*(1-f));return `rgb(${r},${g},${b})`}
function drawDF(s){
  let g='';const X0=44,X1=316,Y=112,MID=(X0+X1)/2;
  g+=box(14,34,332,150,INK,'#e8f3fb',12,2.5);
  g+=T(180,26,'뒷유리 열선 한 줄 (+에서 −까지)',INK,13);
  if(DF==='ok'){
    const N=34;for(let i=0;i<N;i++){const a=X0+(X1-X0)*i/N,b=X0+(X1-X0)*(i+1)/N+1;g+=`<rect x="${a.toFixed(1)}" y="${Y-7}" width="${(b-a).toFixed(1)}" height="14" fill="${vcol(12*(1-(i+.5)/N))}"/>`}
    g+=dots([[X0,Y],[X1,Y]],'#fff',s*60,30,3.5);
  }else{
    const bx=DF==='pl'?(X0+MID)/2:(MID+X1)/2;
    g+=line(X0,Y,bx-14,Y,GRY,14)+line(bx+14,Y,X1,Y,GRY,14);
    g+=`<g stroke="${RED}" stroke-width="4" stroke-linecap="round"><line x1="${bx-10}" y1="${Y-18}" x2="${bx+10}" y2="${Y+18}"/><line x1="${bx+10}" y1="${Y-18}" x2="${bx-10}" y2="${Y+18}"/></g>`;
    g+=TL(bx,Y-26,'끊어짐',RED,13);
  }
  g+=circ(X0,Y,12,INK,'#fff',2.5)+TL(X0,Y+5,'+',RED,18)+TL(X0,Y+34,'12V',RED,14);
  g+=circ(X1,Y,12,INK,'#fff',2.5)+TL(X1,Y+5,'−',BLUE,18)+TL(X1,Y+34,'0V',BLUE,14);
  let px=MID,v;
  if(DF==='ok'){const f=0.5-0.5*Math.cos(2*Math.PI*(s%12)/12);px=X0+(X1-X0)*f;v=12*(1-f)}
  else v=DF==='pl'?12:0;
  g+=`<polygon points="${px},${Y-8} ${px-9},${Y-30} ${px+9},${Y-30}" fill="${INK}"/>`;
  g+=TL(px,Y-34,'테스터 리드',INK,12);
  const near=DF==='ok'&&Math.abs(px-MID)<10;
  g+=box(110,146,140,30,near||DF!=='ok'?(v===6||near?GRN:INK):INK,'#fff',8,3);
  g+=T(180,167,(DF==='ok'?v.toFixed(1):v)+' V'+(near?'  ← 가운데 = 반':''),near?GRN:INK,15);
  g+=T(180,208,DF==='ok'?'(+)에서 멀어질수록 전압이 조금씩 내려가요':'교재 기준 값이에요',INK,13);
  g+=T(180,230,DF==='ok'?'한가운데는 12V의 반 = 6V':DF==='pl'?'가운데~(+)가 끊어지면 12V (교재)':'가운데~(−)가 끊어지면 0V (교재)','#5b6475',13);
  return g;
}
player('f_df',drawDF);
pick('df',v=>{DF=v;const c=$('c_df');if(c)c.innerHTML=v==='ok'?'<b>정상</b>: 열선이 한 줄로 이어져 전압이 (+) 12V에서 (−) 0V까지 <b>고르게</b> 내려가요. 한가운데는 <b>6V</b>':v==='pl'?'<b>가운데~(+) 소손</b>: 교재는 이때 <b>12V</b>가 나온다고 해요':'<b>가운데~(−) 소손</b>: 교재는 이때 <b>0V</b>가 나온다고 해요'});

/* ===== 7. 전기 점검 기준표: 어디를 어떻게 재는가 ===== */
let VR='m',VQ='ok';
const LOOP=[[52,100],[52,60],[310,60],[310,100],[310,160],[310,200],[52,200],[52,160],[52,100]];
const VROW={
 m:{t:'모듈 공급 전원',how:'a = 모듈 전원 단자, b = 모듈 접지',unit:'V',ok:['13.6','13.5V 이상 → 정상 (강하 0.3V 이내)'],bad:['12.6','13.5V 미만 → 불량 (전압이 너무 깎임)'],
   A:[310,100],B:[310,160],la:[240,125],lb:[240,155],bx:'mod'},
 w:{t:'전원선 저항 (전원을 뺀 뒤)',how:'a = 전원선 한쪽 끝, b = 전원선 반대쪽 끝',unit:'Ω',ok:['0.4','1Ω 이내 → 정상'],bad:['3.2','1Ω 넘음 → 전원선 불량'],
   A:[80,60],B:[165,60],la:[150,110],lb:[200,110],bx:'wire',off:1},
 c:{t:'커넥터 터미널',how:'a = 커넥터 앞쪽 단자, b = 커넥터 뒤쪽 단자',unit:'V',ok:['0.05','0.1V 이내 → 정상'],bad:['0.4','0.2V 넘음 → 수정'],
   A:[195,60],B:[255,60],la:[150,110],lb:[210,110],bx:'con'},
 g:{t:'접지 볼트',how:'a = 볼트 한쪽, b = 볼트 반대쪽',unit:'V',ok:['0.1','0.2V 이내 → 정상'],bad:['0.6','0.2V 넘음 → 접지 불량'],
   A:[150,200],B:[230,200],la:[150,170],lb:[210,170],bx:'gnd'}};
function drawVD(s){
  const R=VROW[VR],bad=VQ==='bad',vals=bad?R.bad:R.ok,col=bad?RED:GRN;let g='';
  g+=T(180,20,R.t,INK,16);
  g+=track(LOOP,R.off?GRY:(bad?RED:BLUE),9,.15);
  if(!R.off)g+=dots(LOOP,bad?ORG:BLUE,s*(bad?35:80),26,3.5);
  const hl=k=>R.bx===k;const bc=k=>hl(k)&&bad?RED:(hl(k)?BLUE:INK);
  g+=box(30,100,44,60,INK,'#fff',6,2.5)+T(52,126,R.off?'전원':'배터리',INK,11)+T(52,146,R.off?'뺌':'13.8V',R.off?RED:INK,12);
  g+=line(80,60,165,60,hl('wire')?(bad?RED:BLUE):INK,hl('wire')?8:5)+T(122,44,'전원선',INK,12);
  g+=box(195,48,60,24,bc('con'),hl('con')&&bad?'#ffe2d6':'#fff',5,hl('con')?3.5:2.5)+T(225,42,'커넥터',INK,12);
  g+=box(150,188,80,24,bc('gnd'),hl('gnd')&&bad?'#ffe2d6':'#fff',5,hl('gnd')?3.5:2.5)+T(190,232,'접지 볼트',INK,12);
  g+=box(286,100,48,60,bc('mod'),'#fff',6,hl('mod')?3.5:2.5)+T(310,135,'모듈',INK,13);
  g+=line(R.la[0],R.la[1],R.A[0],R.A[1],RED,3)+line(R.lb[0],R.lb[1],R.B[0],R.B[1],INK,3);
  g+=circ(R.A[0],R.A[1],11,RED,'#fff',3.5)+T(R.A[0],R.A[1]+5,'a',RED,14);
  g+=circ(R.B[0],R.B[1],11,INK,'#fff',3.5)+T(R.B[0],R.B[1]+5,'b',INK,14);
  g+=box(120,112,120,58,col,'#fff',8,3.5)+T(180,131,R.unit==='V'?'전압계':'저항계','#5b6475',12)+T(180,158,vals[0]+' '+R.unit,col,20);
  g+=T(180,256,vals[1],col,15);
  g+=T(180,276,R.how,'#5b6475',13);
  return g;
}
player('f_vd',drawVD);
function vdCap(){const R=VROW[VR];const c=$('c_vd');if(c)c.innerHTML='<b>'+R.t+'</b>: '+R.how+'. 빨강 리드는 a, 검정 리드는 b에 대요. 숫자는 이해를 돕는 <b>예시 값</b>이고, 정상 기준은 표와 같아요'}
pick('vd',v=>{VR=v;vdCap()});
pick('vq',v=>{VQ=v;vdCap()});

/* ===== 8. 키르히호프 두 법칙 ===== */
let KH='k1';
function drawKH(s){
  let g='';
  if(KH==='k1'){
    const IN=[[20,125],[170,125]],A=[[170,125],[230,125],[230,70],[340,70]],B=[[170,125],[230,125],[230,180],[340,180]];
    g+=track(IN,BLUE,10)+track(A,BLUE,6)+track(B,BLUE,8);
    g+=dots(IN,BLUE,s*60,25,5,6)+dots(A,BLUE,s*60,50,4,2)+dots(B,BLUE,s*60,25,4,4);
    g+=circ(170,125,7,INK,'#fff',3);
    g+=TL(80,108,'들어온 전류 3A',BLUE,15)+TL(285,54,'나간 1A',BLUE,15)+TL(285,206,'나간 2A',BLUE,15);
    g+=T(180,236,'3A = 1A + 2A  (들어온 것 = 나간 것)',INK,15);
  }else{
    const L2=[[40,60],[320,60],[320,150],[40,150],[40,60]];
    g+=track(L2,ORG,9,.2)+dots(L2,ORG,s*70,26,4);
    g+=box(14,84,52,40,INK,'#fff',6,2.5)+T(40,102,'전원',INK,12)+T(40,118,'12V',RED,14);
    [[90,2],[170,4],[250,6]].forEach(([x,v])=>{g+=box(x,46,60,28,INK,'#fff',6,2.5)+T(x+30,65,v+'Ω',INK,13);g+=T(x+30,36,'−'+v+'V',BLUE,14)});
    g+=T(180,100,'저항 3개가 전압을 나눠 가져요',INK,13);
    let x0=30;[[2,BLUE],[4,GRN],[6,RED]].forEach(([v,c])=>{const w=v*25;g+=`<rect x="${x0}" y="170" width="${w}" height="24" fill="${c}" fill-opacity=".8"/>`;g+=T(x0+w/2,187,v+'V','#fff',13);x0+=w});
    g+=box(30,170,300,24,INK,'none',3,2);
    g+=T(180,222,'2V + 4V + 6V = 12V (전원 전압)',INK,15);
  }
  return g;
}
player('f_kh',drawKH);
pick('kh',v=>{KH=v;const c=$('c_kh');if(c)c.innerHTML=v==='k1'?'<b>제1법칙(전류)</b>: 갈라지는 자리에 들어온 전류와 나간 전류의 합은 <b>같아요</b>':'<b>제2법칙(전압)</b>: 전압강하를 전부 더하면 <b>전원 전압</b>이에요'});

/* ===== 9. 직렬·병렬 합성 저항 ===== */
let CC='ser';
function drawCC(s){
  let g='';
  if(CC==='ser'){
    const P=[[50,110],[50,70],[310,70],[310,150],[50,150],[50,110]];
    g+=track(P,ORG,8,.2)+dots(P,ORG,s*40,30,4.5);
    g+=box(24,88,52,44,INK,'#fff',6,2.5)+T(50,108,'12V',RED,15)+T(50,125,'전원',INK,11);
    [[100,2],[170,4],[240,6]].forEach(([x,v])=>{g+=box(x,56,60,28,INK,'#fff',6,2.5)+T(x+30,75,v+'Ω',INK,14)});
    g+=T(180,34,'길이 하나 → 저항이 그냥 더해져요',INK,13);
    g+=T(180,190,'2 + 4 + 6 = 12Ω',INK,17);
    g+=T(180,216,'전류 = 12V ÷ 12Ω = 1A',BLUE,16);
  }else{
    const T1=[[50,110],[50,60],[310,60],[310,110]],T2=[[50,110],[50,160],[310,160],[310,110]];
    g+=track(T1,ORG,7,.2)+track(T2,ORG,9,.2)+dots(T1,ORG,s*40,36,4,6)+dots(T2,ORG,s*80,26,4.5,10);
    g+=box(24,88,52,44,INK,'#fff',6,2.5)+T(50,108,'12V',RED,15)+T(50,125,'전원',INK,11);
    g+=box(150,46,60,28,INK,'#fff',6,2.5)+T(180,65,'6Ω',INK,14)+TL(250,52,'2A',BLUE,14);
    g+=box(150,146,60,28,INK,'#fff',6,2.5)+T(180,165,'3Ω',INK,14)+TL(250,152,'4A',BLUE,14);
    g+=T(180,34,'길이 두 갈래 → 전류가 더 잘 흘러요',INK,13);
    g+=T(180,200,'1/R = 1/6 + 1/3 = 1/2  →  2Ω',INK,16);
    g+=T(180,226,'합쳐서 2A + 4A = 6A (12V ÷ 2Ω)',BLUE,15);
  }
  return g;
}
player('f_cc',drawCC);
pick('cc',v=>{CC=v;const c=$('c_cc');if(c)c.innerHTML=v==='ser'?'<b>직렬</b>: 한 줄이라 저항을 <b>더하면</b> 끝이에요. 저항이 커질수록 전류는 줄어요':'<b>병렬</b>: 두 갈래라 합성 저항이 <b>작아져요</b>(작은 쪽보다도 작아요). 전류는 갈래마다 나뉘어 흘러요'});

/* ---------- 10~13. 작동 원리 그림 보강 (2026-12-31) ---------- */
const clp=(a,b,x)=>Math.max(a,Math.min(b,x));

/* 10. 와이퍼 링케이지: 모터 회전 → 왕복(좌우) 운동 */
player('f_link',s=>{
  const th=s*2.2,r=26,ll=64,L=122,C=[70,226],Pv=[190,226];
  const pin=[C[0]+r*Math.cos(th),C[1]+r*Math.sin(th)];
  let best=0,bd=1e9;
  for(let a=-170;a<=-10;a+=.5){const ph=a*Math.PI/180,E=[Pv[0]+ll*Math.cos(ph),Pv[1]+ll*Math.sin(ph)],d=Math.abs(Math.hypot(pin[0]-E[0],pin[1]-E[1])-L);if(d<bd){bd=d;best=ph}}
  const E=[Pv[0]+ll*Math.cos(best),Pv[1]+ll*Math.sin(best)];
  let g='';
  g+=`<path d="M30 20H340V150H30Z" fill="#eef3fb" stroke="${GRY}" stroke-width="3"/>`+T(185,44,'앞유리',INK,17);
  // 와이퍼 암 (피벗 중심 → 유리 위쪽으로)
  const wa=(best*180/Math.PI)+ 90;   // 레버 각도를 암 각도로
  g+=`<g transform="translate(190 150) rotate(${(wa*1.0).toFixed(1)})"><rect x="-4" y="-118" width="8" height="118" rx="3" fill="${INK}"/><rect x="-5" y="-118" width="10" height="70" fill="${BLUE}" opacity=".7"/></g>`;
  g+=circ(190,150,7,INK,YEL);
  // 링케이지
  g+=circ(C[0],C[1],r,GRY,'none',3);
  g+=line(C[0],C[1],pin[0],pin[1],RED,8)+line(pin[0],pin[1],E[0],E[1],ORG,7)+line(Pv[0],Pv[1],E[0],E[1],INK,8);
  g+=circ(C[0],C[1],9,INK,INK)+circ(pin[0],pin[1],7,INK,YEL)+circ(E[0],E[1],7,INK,YEL)+circ(Pv[0],Pv[1],8,INK,INK);
  g+=T(C[0],C[1]+54,'모터',INK,17)+T(190,274,'링케이지',ORG,17);
  g+=T(180,310,'링케이지가 회전을 왕복으로 바꿔요',INK,18);
  return g;
});

/* 11. 워셔 + 와이퍼 연동 */
player('f_ws',s=>{
  const u=s%9;let g='';
  const press=u>=0.5&&u<1.5,spray=u>=0.7&&u<2.0;
  const ws=u>=2.0&&u<6.2?(u-2.0)/4.2:-1;                  // 와이퍼 1회
  const ang=ws<0?0:Math.sin(Math.PI*ws)*100;
  g+=`<path d="M40 20H340V170H40Z" fill="#eef3fb" stroke="${GRY}" stroke-width="3"/>`;
  g+=`<g transform="translate(110 170) rotate(${(-ang+50).toFixed(1)})"><rect x="-4" y="-130" width="8" height="130" rx="3" fill="${INK}"/><rect x="-5" y="-130" width="10" height="70" fill="${BLUE}" opacity=".7"/></g><circle cx="110" cy="170" r="7" fill="${YEL}" stroke="${INK}" stroke-width="2"/>`;
  // 노즐과 분사
  g+=`<rect x="210" y="160" width="26" height="14" rx="4" fill="${INK}"/>`+T(223,196,'노즐',INK,17);
  if(spray)for(let i=0;i<8;i++){const k=(((u-.7)*2.2)+i/8)%1,x=223+k*26+(i%3-1)*6,y=160-k*70-(k*k)*-10;g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${BLUE}"/>`}
  // 스위치
  g+=`<rect x="10" y="212" width="90" height="40" rx="10" fill="${press?'#ffe9a8':'#fff'}" stroke="${INK}" stroke-width="3"/>`+T(55,238,'워셔 스위치',INK,16);
  g+=`<text x="150" y="238" font-size="17" font-weight="800" fill="${INK}">${press?'짧게 누름':u<2?'':ws>=0?'와이퍼 1회':'끝'}</text>`;
  return g+T(180,284,u<2?'워셔액이 뿌려져요':ws>=0?'0.3초 뒤 와이퍼가 저속으로 1회 닦아요':'스위치를 놓으면 끝나요',INK,18)+T(180,308,'(그림은 보기 쉽게 느리게 했어요)',COL.sub,16);
});

/* 12. 스마트키 인증 */
player('f_smk',s=>{
  const u=s%12,k=u<4?0:u<9?1:2;let g='';
  const kx=k===0?310-60*(u/4):250;
  // 차
  g+=`<rect x="20" y="110" width="130" height="44" rx="12" fill="${COL.body}" stroke="${INK}" stroke-width="3"/><rect x="48" y="86" width="74" height="30" rx="8" fill="#cfe0ff" stroke="${INK}" stroke-width="3"/><circle cx="50" cy="156" r="14" fill="${COL.tire}"/><circle cx="120" cy="156" r="14" fill="${COL.tire}"/>`;
  g+=`<circle cx="22" cy="126" r="7" fill="${k===2?YEL:'#fff'}" stroke="${INK}" stroke-width="2"/>`;
  g+=T(85,76,'스마트키 유닛',INK,17);
  // 키
  g+=`<rect x="${kx-16}" y="118" width="32" height="48" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${kx}" cy="136" r="5" fill="${RED}"/>`+T(kx,192,'스마트키',INK,17);
  if(k===1){const q=((u-4)/1.6)%1;
    g+=`<circle cx="85" cy="130" r="${(30+q*150).toFixed(1)}" fill="none" stroke="${BLUE}" stroke-width="3" opacity="${(1-q).toFixed(2)}"/>`;
    const q2=((u-4.8)/1.6)%1;g+=`<circle cx="${kx}" cy="142" r="${(10+q2*50).toFixed(1)}" fill="none" stroke="${ORG}" stroke-width="3" opacity="${(1-q2).toFixed(2)}"/>`;}
  const cap=['키를 가지고 차에 다가가요','차가 신호를 보내고 키가 답해요 (인증)','인증이 되면 웰컴 라이트가 켜져요'][k];
  const cp2=['','파란 원: 차 → 키 / 주황 원: 키 → 차','교재: 가까이 가면 조명이 켜져요'][k];
  return g+T(180,236,cap,INK,18)+T(180,262,cp2,COL.sub,16);
});

/* 13. IMS: 저장한 위치로 시트·미러·핸들이 움직여요 */
player('f_ims',s=>{
  const u=s%12,p=u<2?0:u<8?clp(0,1,(u-2)/5):u<10?1:clp(0,1,1-(u-10)/2);
  let g='';const e=p*p*(3-2*p);
  // 레일과 시트 (옆모습)
  g+=`<path d="M40 190H220" stroke="${INK}" stroke-width="6"/>`;
  const sx=90+60*e;                       // 앞으로 이동
  g+=`<g transform="translate(${sx.toFixed(1)} 0)"><rect x="0" y="150" width="60" height="22" rx="6" fill="${BLUE}" stroke="${INK}" stroke-width="3"/><g transform="rotate(${(-8-14*e).toFixed(1)} 6 150)"><rect x="-8" y="86" width="22" height="66" rx="8" fill="${BLUE}" stroke="${INK}" stroke-width="3"/></g></g>`;
  g+=`<path d="M${(150).toFixed(0)} 190V150" stroke="${COL.grey}" stroke-dasharray="4 4" stroke-width="2"/>`+T(155,214,'저장한 위치',COL.sub,16);
  g+=T(120,236,'시트',INK,17);
  // 핸들
  const wa=-30+25*e;
  g+=`<g transform="translate(262 110) rotate(${wa.toFixed(1)})"><rect x="-6" y="-8" width="12" height="64" rx="4" fill="${INK}"/></g><ellipse cx="262" cy="112" rx="8" ry="30" transform="rotate(${wa.toFixed(1)} 262 112)" fill="none" stroke="${INK}" stroke-width="8"/>`;
  g+=T(272,176,'핸들',INK,17,'start');
  // 미러
  const ma=-20+30*e;
  g+=`<g transform="translate(316 80) rotate(${ma.toFixed(1)})"><rect x="-5" y="-26" width="10" height="52" rx="3" fill="#cfe0ff" stroke="${INK}" stroke-width="3"/></g>`+T(316,54,'미러',INK,17);
  // 진행 막대
  g+=`<rect x="40" y="248" width="280" height="12" fill="#eef3fb" stroke="${INK}" stroke-width="2"/><rect x="40" y="248" width="${(280*p).toFixed(1)}" height="12" fill="${GRN}"/>`;
  const cap=u<2?'버튼 한 번을 눌러요':u<8?'저장한 위치로 한꺼번에 움직여요':u<10?'도착! 모두 저장 위치예요':'다른 위치로 돌아가는 중 (다시 반복)';
  return g+T(180,288,cap,INK,18)+T(180,312,'변속 레버가 P가 아니면 멈춰요 (쌤 확인)',COL.sub,16);
});
})();
