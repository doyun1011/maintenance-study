/* 휠·타이어·얼라인먼트 요약 그림 (edu.js 다음에 불러온다) */
const T=(x,y,t,c,a,s)=>`<text x="${x}" y="${y}" font-size="${s||21}" font-weight="800" text-anchor="${a||'middle'}" fill="${c||COL.ink}" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const put=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
const LN=(x1,y1,x2,y2,c,w,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w||2.5}" stroke-linecap="round"${d?` stroke-dasharray="${d}"`:''}/>`;

/* ---------- 각도 4개 ---------- */
(function(){
  const base=x=>LN(x,8,x,142,COL.bad,2.5,'6 5');
  const body=`<rect x="6" y="52" width="62" height="54" rx="10" fill="${COL.body}"/>`+T(37,87,'차체');
  const tire=(cx,d)=>`<g transform="rotate(${d} ${cx} 78)"><rect x="${cx-19}" y="22" width="38" height="112" rx="12" fill="${COL.tire}"/></g>`;
  put('s_cam',body+tire(122,10)+base(122)+T(170,30,'바깥',COL.L));
  put('s_kp',body+tire(140,0)+base(120)+LN(140,142,92,8,COL.L,6)+T(58,30,'안쪽',COL.L));
  put('s_cas',`<circle cx="100" cy="88" r="52" fill="${COL.tire}"/><circle cx="100" cy="88" r="29" fill="#fff"/>`+base(100)+LN(82,142,128,6,COL.L,6)+T(8,30,'← 앞',null,'start')+T(192,30,'뒤',COL.L,'end'));
  put('s_toe',svgWheel(52,78,9,32,92)+svgWheel(148,78,-9,32,92)+T(100,40,'좁게',COL.L)+T(100,132,'넓게')+T(100,86,'앞 ↑'));
})();

/* ---------- 복원력: 쇼핑카트 = 자동차 앞바퀴 ---------- */
put('f_cas',(()=>{
  const gy=160;
  let g=LN(6,gy,354,gy,COL.grey,3);
  // 쇼핑카트
  g+=T(78,26,'쇼핑카트');
  g+=`<rect x="30" y="50" width="100" height="26" rx="6" fill="${COL.body}"/>`;
  g+=`<path d="M62 76 L62 92 L96 132" fill="none" stroke="${COL.sub}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  g+=`<circle cx="96" cy="132" r="28" fill="${COL.tire}"/><circle cx="96" cy="132" r="10" fill="#fff"/>`;
  g+=LN(62,44,62,gy,COL.L,4,'7 6');
  g+=`<circle cx="62" cy="${gy}" r="7" fill="${COL.L}"/><circle cx="96" cy="${gy}" r="7" fill="${COL.R}"/>`;
  // 자동차 앞바퀴
  g+=T(262,26,'자동차 앞바퀴');
  g+=`<circle cx="262" cy="104" r="56" fill="${COL.tire}"/><circle cx="262" cy="104" r="28" fill="#fff"/>`;
  g+=LN(289,42,237,gy,COL.L,5,'9 7');
  g+=`<circle cx="237" cy="${gy}" r="7" fill="${COL.L}"/><circle cx="262" cy="${gy}" r="7" fill="${COL.R}"/>`;
  g+=T(54,188,'끄는 점',COL.L,'middle',20)+T(128,188,'닿는 점',COL.R,'middle',20);
  g+=T(210,188,'끄는 점',COL.L,'middle',20)+T(290,188,'닿는 점',COL.R,'middle',20);
  g+=T(180,86,'=',null,'middle',34);
  g+=T(180,216,'← 앞으로 가는 방향',COL.sub,'middle',19);
  return g})());

/* ---------- 최소회전반경 ---------- */
put('f_turn',(()=>{
  const O=[34,262],K=[214,158],A=Math.PI/6,r=20,H=208,R=H+r;
  const pt=(d,ang)=>[O[0]+d*Math.cos(ang),O[1]-d*Math.sin(ang)];
  const To=pt(R,A),bi=Math.atan2(104,100),Ti=pt(Math.hypot(100,104)-r,bi);
  const s=pt(R,0.0),e=pt(R,1.36),rr=pt(R,1.1);
  let g=`<path d="M${s} A${R} ${R} 0 0 0 ${e}" fill="none" stroke="${COL.bad}" stroke-width="4" stroke-dasharray="9 7"/>`;
  g+=`<path d="M${e[0]-15} ${e[1]+1} L${e[0]+3} ${e[1]-9} L${e[0]+2} ${e[1]+11}Z" fill="${COL.bad}"/>`;
  g+=`<rect x="140" y="116" width="72" height="184" rx="22" fill="${COL.body}"/><rect x="150" y="150" width="52" height="28" rx="6" fill="#eef3fb"/><rect x="152" y="258" width="48" height="20" rx="6" fill="#eef3fb"/>`;
  g+=svgWheel(To[0],To[1],-30,20,46,{fill:COL.L})+svgWheel(Ti[0],Ti[1],-46,20,46)+svgWheel(231,262,0,20,46)+svgWheel(119,262,0,20,46);
  g+=LN(O[0],O[1],262,262,COL.grey,2.5,'6 5');
  g+=LN(O[0],O[1],rr[0],rr[1],COL.bad,3.5);
  g+=LN(O[0],O[1],K[0],K[1],COL.L,4)+LN(K[0],K[1],To[0],To[1],COL.warn,6);
  g+=`<circle cx="${O[0]}" cy="${O[1]}" r="7" fill="${COL.ink}"/><circle cx="${K[0]}" cy="${K[1]}" r="6" fill="${COL.warn}"/>`;
  const a1=pt(48,0),a2=pt(48,A);
  g+=`<path d="M${a1} A48 48 0 0 0 ${a2}" fill="none" stroke="${COL.L}" stroke-width="3"/>`;
  g+=T(99,253,'α',COL.L,'middle',24)+T(96,140,'R',COL.bad,'middle',28)+T(172,236,'L÷sinα',COL.L,'middle',21)+T(228,186,'r',COL.warn,'middle',26);
  g+=LN(K[0]+34,158,296,158,COL.grey,1.5)+LN(264,262,296,262,COL.grey,1.5)+svgArrowV(290,210,159,COL.ink)+svgArrowV(290,210,261,COL.ink)+T(300,218,'L',null,'start',26);
  g+=T(258,118,'바깥쪽',COL.L,'start',20)+T(258,142,'앞바퀴',COL.L,'start',20)+T(8,292,'도는 중심',null,'start',20);
  return g})());

/* ---------- 타이어 단면 ---------- */
put('f_tire',(()=>{
  let g=`<path d="M52 234 L84 226 L98 236 L242 236 L256 226 L288 234 L288 252 L52 252Z" fill="#b9c0cc"/>`;
  g+=`<path d="M84 224 L66 214 C30 180 26 110 48 68 Q58 44 86 42 L254 42 Q282 44 292 68 C314 110 310 180 274 214 L256 224 L250 206 C282 176 286 116 270 88 Q264 76 248 74 L92 74 Q76 76 70 88 C54 116 58 176 90 206Z" fill="#454c5a"/>`;
  [112,152,192,232].forEach(x=>g+=`<rect x="${x-6}" y="40" width="10" height="14" fill="#fafbfc"/>`);
  g+=`<path d="M78 210 C44 178 42 112 59 82 Q66 67 88 66 L252 66 Q274 67 281 82 C298 112 296 178 262 210" fill="none" stroke="#6ea8ff" stroke-width="4.5"/>`;
  g+=`<path d="M86 58 L254 58" stroke="#f6a21a" stroke-width="5" stroke-dasharray="9 3"/>`;
  g+=`<path d="M90 206 C58 176 54 116 70 88 Q76 76 92 74 L248 74 Q264 76 270 88 C286 116 282 176 250 206" fill="none" stroke="#35b56f" stroke-width="4"/>`;
  g+=`<circle cx="79" cy="209" r="8" fill="#ffd25e" stroke="#7a5a00" stroke-width="2"/><circle cx="261" cy="209" r="8" fill="#ffd25e" stroke="#7a5a00" stroke-width="2"/>`;
  g+=T(170,30,'트레드')+T(42,44,'숄더',null,'middle',20);
  g+=LN(170,84,170,60,'#b06a00',2)+T(170,104,'벨트','#b06a00');
  g+=LN(92,132,48,132,'#2f6fdb',2)+T(96,139,'카커스','#2f6fdb','start');
  g+=LN(248,118,304,118,COL.ink,2)+T(246,139,'사이드월',null,'end');
  g+=LN(92,170,64,164,'#1c8a50',2)+T(96,177,'이너 라이너','#1c8a50','start');
  g+=LN(116,206,88,209,'#7a5a00',2)+T(120,214,'비드','#7a5a00','start')+T(232,214,'비드','#7a5a00','end');
  g+=T(170,276,'휠(림)',COL.sub,'middle',20);
  return g})());

/* ---------- 레이디얼 ↔ 바이어스 (겉을 벗긴 모습) ---------- */
put('f_rb',(()=>{
  const A=76,B=284,y0=44,y1=214,bl='#2f6fdb',or=COL.R,f=n=>n.toFixed(1);
  let d='',g='';
  [[A,'a'],[B,'b']].forEach(([c,k])=>{
    d+=`<clipPath id="rb_${k}"><rect x="${c-52}" y="${y0}" width="104" height="${y1-y0}" rx="26"/></clipPath>`
      +`<clipPath id="rb_${k}2"><rect x="${c-52}" y="157" width="104" height="57"/></clipPath>`;
  });
  const tread=c=>`<rect x="${c-52}" y="${y0}" width="104" height="54" fill="${COL.tire}"/>`+[-28,0,28].map(x=>LN(c+x,y0,c+x,y0+54,'#8b93a3',5)).join('');
  const bg=c=>`<rect x="${c-52}" y="${y0}" width="104" height="170" fill="#e9eef7"/>`;
  // 레이디얼: 트레드 → 벨트 → 가로 실
  let r=bg(A);for(let y=148;y<y1;y+=10)r+=LN(A-52,y,A+52,y,bl,3);
  r+=`<rect x="${A-46}" y="98" width="92" height="44" fill="#f8cf8b"/>`;
  for(let x=-70;x<60;x+=10)r+=LN(A+x,142,A+x+16,98,'#c9820f',2);
  r+=`<path d="M${A-52} 98H${A-46}V142H${A-52}Z M${A+46} 98H${A+52}V142H${A+46}Z" fill="#e9eef7"/>`+tread(A);
  // 바이어스: 트레드 → 한 겹 → 엇갈린 두 겹 (중심선과 40°)
  const tan=Math.tan(40*Math.PI/180),dx=170*tan;
  let b=bg(B),b2='';for(let x=-52-dx;x<52+dx;x+=14){b+=LN(f(B+x),y1,f(B+x+dx),y0,or,3);b2+=LN(f(B+x),y0,f(B+x+dx),y1,'#b0792a',3)}
  b+=`<g clip-path="url(#rb_b2)">${b2}</g>`+tread(B);
  g+=`<defs>${d}</defs><g clip-path="url(#rb_a)">${r}</g><g clip-path="url(#rb_b)">${b}</g>`;
  [A,B].forEach(c=>g+=`<rect x="${c-52}" y="${y0}" width="104" height="170" rx="26" fill="none" stroke="${COL.tire}" stroke-width="3"/>`+LN(c,36,c,222,COL.bad,3,'7 5')+T(c,240,'중심선',COL.bad,'middle',20));
  // 각도 표시
  g+=LN(A,178,A+48,178,bl,6)+`<path d="M${A} 166H${A+12}V178" fill="none" stroke="${COL.ink}" stroke-width="2.5"/>`+T(A+32,170,'90°',COL.ink,'middle',22);
  const px=47,py=px/tan;
  g+=LN(B,208,f(B+px),f(208-py),or,6)+`<path d="M${B} 166 A42 42 0 0 1 ${f(B+42*Math.sin(40*Math.PI/180))} ${f(208-42*Math.cos(40*Math.PI/180))}" fill="none" stroke="${COL.ink}" stroke-width="2.5"/>`+T(B+22,156,'40°',COL.ink,'middle',22);
  g+=T(A,27,'레이디얼',bl,'middle',24)+T(B,27,'바이어스',or,'middle',24);
  g+=T(180,78,'트레드',null,'middle',20)+T(134,127,'← 벨트','#b06a00','start',20)+T(180,186,'뼈대 실',null,'middle',20);
  g+=T(180,38,'앞에서',COL.sub,'middle',19);
  // 옆에서
  const cy=330,R=70,r1=58,r0=26;
  [A,B].forEach((c,i)=>{
    g+=`<circle cx="${c}" cy="${cy}" r="${R}" fill="${COL.tire}"/><circle cx="${c}" cy="${cy}" r="${r1}" fill="#e9eef7"/>`;
    for(let k=0;k<24;k++){const a=k*Math.PI/12;
      (i?[.75,-.75]:[0]).forEach(t=>g+=LN(f(c+r0*Math.cos(a)),f(cy+r0*Math.sin(a)),f(c+r1*Math.cos(a+t)),f(cy+r1*Math.sin(a+t)),i?(t>0?or:'#b0792a'):bl,2.5));}
    g+=`<circle cx="${c}" cy="${cy}" r="${r0}" fill="#b9c0cc"/>`;
  });
  g+=T(180,337,'옆에서',COL.sub,'middle',19);
  g+=T(A,428,'곧게 뻗음',bl,'middle',21)+T(B,428,'비스듬히 엇갈림',or,'middle',21);
  return g})());

/* ---------- 편평비 구하기 (단면, 폭 200 × 높이 110 실제 비율) ---------- */
put('f_ap',(()=>{
  const hb=COL.L,wo=COL.R;
  const hd=(x,y,dir,c)=>`<path d="${{l:`M${x} ${y}l11 -7v14Z`,r:`M${x} ${y}l-11 -7v14Z`,u:`M${x} ${y}l-7 11h14Z`,d:`M${x} ${y}l-7 -11h14Z`}[dir]}" fill="${c}"/>`;
  let g=`<path d="M56 176 L66 166 L84 166 L92 180 L188 180 L196 166 L214 166 L224 176 L224 192 L56 192Z" fill="#b9c0cc"/>`;
  g+=`<path d="M66 166 C48 150 40 130 40 112 C40 84 48 56 78 56 L202 56 C232 56 240 84 240 112 C240 130 232 150 214 166 L196 166 L192 156 C210 144 220 126 218 106 C216 88 208 80 192 80 L88 80 C72 80 64 88 62 106 C60 126 70 144 88 156 L84 166Z" fill="#454c5a"/>`;
  [96,128,160,192].forEach(x=>g+=`<rect x="${x-9}" y="55" width="10" height="13" fill="#fafbfc"/>`);
  g+=LN(40,30,40,108,wo,2,'5 5')+LN(240,30,240,108,wo,2,'5 5')+LN(48,36,232,36,wo,4)+hd(40,36,'l',wo)+hd(240,36,'r',wo)+T(140,26,'폭 200mm',wo,'middle',22);
  g+=LN(206,56,282,56,hb,2,'5 5')+LN(216,166,282,166,hb,2,'5 5')+LN(272,64,272,158,hb,4)+hd(272,56,'u',hb)+hd(272,166,'d',hb)+T(284,106,'높이',hb,'start',22)+T(284,132,'110mm',hb,'start',22);
  g+=T(140,118,'타이어를 자른 면',COL.sub,'middle',19)+T(140,210,'휠(림)',COL.sub,'middle',19);
  [['110',46,hb],['÷',92],['200',138,wo],['×',184],['100',228],['=',272],['55%',320,COL.ok]].forEach(a=>g+=T(a[1],252,a[0],a[2],'middle',30));
  g+=T(46,278,'높이',hb,'middle',20)+T(138,278,'폭',wo,'middle',20)+T(320,278,'편평비',COL.ok,'middle',20);
  return g})());

/* ---------- 옆면 높이: 턱 밟을 때 · 커브 돌 때 ---------- */
put('f_side',(()=>{
  let g=T(95,24,'옆면 높음',COL.L,'middle',23)+T(265,24,'옆면 낮음',COL.R,'middle',23);
  // 1) 턱을 밟을 때 (옆에서). 바깥 크기는 같고 휠 크기만 다르다
  const gy=196;g+=LN(8,gy,352,gy,COL.grey,3);
  [[95,40,24],[265,58,8]].forEach(([c,rim,dip],i)=>{
    const R=76,cy=gy-R;
    // 턱에 눌려 파인 타이어
    g+=`<path d="M${c-dip*1.1-12} ${gy-5} A${R} ${R} 0 1 1 ${c+dip*1.1+12} ${gy-5} Q${c+dip*.8} ${gy-dip} ${c} ${gy-dip} Q${c-dip*.8} ${gy-dip} ${c-dip*1.1-12} ${gy-5}Z" fill="${COL.tire}"/>`;
    g+=`<circle cx="${c}" cy="${cy}" r="${rim}" fill="#b9c0cc"/><circle cx="${c}" cy="${cy}" r="8" fill="#fff"/>`;
    g+=`<path d="M${c-dip*.8-7} ${gy} Q${c} ${gy-dip*2+4} ${c+dip*.8+7} ${gy}Z" fill="#b0792a"/>`;
  });
  g+=T(95,224,'푹 눌려 충격을 삼켜요',COL.ink,'middle',17)+T(265,224,'충격이 그대로 와요',COL.ink,'middle',17);
  // 2) 커브 돌 때 (뒤에서)
  const y2=372;g+=LN(8,y2,352,y2,COL.grey,3);
  [[95,64,26],[265,30,9]].forEach(([c,h,dx])=>{
    const top=y2-h;
    g+=`<path d="M${c-46+dx} ${top-34}H${c+46+dx}V${top}H${c-46+dx}Z" fill="#b9c0cc"/>`;
    g+=`<path d="M${c-46+dx} ${top-4} Q${c-64+dx*.6} ${(top+y2)/2} ${c-46} ${y2-2} H${c+46} Q${c+60+dx*.6} ${(top+y2)/2} ${c+46+dx} ${top-4}Z" fill="${COL.tire}"/>`;
    g+=LN(c,y2-4,c+dx,top-26,'#ffd23f',4);
  });
  g+=T(180,262,'커브 돌 때 (뒤에서)',COL.sub,'middle',19);
  g+=T(95,402,'많이 휘어 늦게 돌아요',COL.ink,'middle',17)+T(265,402,'덜 휘어 바로 돌아요',COL.ink,'middle',17);
  return g})());

/* ---------- 트레드 무늬 ---------- */
(function(){
  const box=h=>`<rect x="20" y="4" width="80" height="82" rx="10" fill="#5a6170"/>`+h,w='#fff';
  const lug=[14,30,46,62,78].map(y=>LN(22,y,44,y,w,5)+LN(76,y,98,y,w,5)).join('');
  put('t_rib',box([36,52,68,84].map(x=>LN(x,6,x,84,w,5)).join('')));
  put('t_lug',box(lug));
  put('t_rl',box(LN(52,6,52,84,w,5)+LN(68,6,68,84,w,5)+lug.replace(/x2="44"/g,'x2="40"').replace(/x1="76"/g,'x1="80"')));
  put('t_blk',box([0,1,2,3].map(j=>[0,1,2].map(i=>`<rect x="${26+i*25}" y="${9+j*19}" width="18" height="13" rx="3" fill="#fff"/>`).join('')).join('')));
})();

/* ---------- 닳은 모양 ---------- */
(function(){
  const tread=worn=>{let g=`<rect x="14" y="4" width="92" height="92" rx="14" fill="#c9ced8"/>`+worn;for(let x=36;x<100;x+=16)g+=LN(x,6,x,94,'#6b7384',3);return g};
  const b=COL.bad,f=`fill="${b}" opacity=".8"`;
  put('w_c',tread(`<rect x="44" y="4" width="32" height="92" ${f}/>`));
  put('w_s',tread(`<path d="M28 4H36V96H28A14 14 0 0 1 14 82V18A14 14 0 0 1 28 4Z M92 4H84V96H92A14 14 0 0 0 106 82V18A14 14 0 0 0 92 4Z" ${f}/>`));
  put('w_o',tread(`<path d="M92 4H76V96H92A14 14 0 0 0 106 82V18A14 14 0 0 0 92 4Z" ${f}/>`));
  put('w_p',tread([[32,24],[84,30],[44,62],[92,76],[64,40],[28,84]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="10" ry="8" ${f}/>`).join('')));
  put('w_f',tread([20,36,52,68,84].map(x=>[10,28,46,64,80].map(y=>`<path d="M${x-4} ${y+12} L${x+14} ${y+12} L${x+14} ${y}Z" ${f}/>`).join('')).join('')));
  put('w_d',tread([8,40,72].map(y=>`<path d="M14 ${y+16} L106 ${y-6} L106 ${y+10} L14 ${y+32}Z" ${f}/>`).join('')+'').replace(/M14 88 L106 66 L106 82 L14 104Z/,'M14 84 L106 66 L106 82 L40 96 L24 95Z'));
  put('w_l',tread(`<rect x="16" y="34" width="88" height="30" rx="8" ${f}/>`));
})();

/* ---------- 생산 연도 ---------- */
put('f_dot',`<rect x="4" y="6" width="332" height="62" rx="16" fill="${COL.tire}"/><text x="18" y="48" font-size="26" font-weight="700" fill="#cfd5e0">DOT 1K2A 3B</text><rect x="212" y="14" width="112" height="46" rx="23" fill="none" stroke="#ffd25e" stroke-width="4"/><text x="268" y="48" font-size="34" font-weight="900" text-anchor="middle"><tspan fill="#7cc4ff">23</tspan><tspan fill="#ffb27c">24</tspan></text>`
 +LN(250,70,206,92,COL.L,3)+LN(288,70,300,92,COL.R,3)+T(176,114,'23번째 주',COL.L,'middle',22)+T(292,114,'2024년',COL.R,'middle',22));

/* ---------- 홈 깊이 ---------- */
put('f_gr',(()=>{
  const one=(x,mm,lab,c,sub)=>{const base=100,k=8,top=base-mm*k,tw=base-1.6*k;
    let g=`<path d="M${x} ${top} H${x+30} V${base} H${x+74} V${top} H${x+104} V124 H${x}Z" fill="#454c5a"/>`;
    g+=`<rect x="${x+38}" y="${tw}" width="28" height="${1.6*k}" fill="${COL.warn}"/>`;
    return g+T(x+52,22,lab,c,'middle',21)+T(x+52,148,sub,c,'middle',20)};
  return one(4,7.5,'약 8mm',COL.ok,'새 타이어')+one(118,3,'3mm',COL.warn,'교환 준비')+one(232,1.6,'1.6mm',COL.bad,'바로 교환')})());

/* ---------- 때울 수 있는 자리 ---------- */
put('f_fix',`<rect x="4" y="8" width="62" height="76" rx="12" fill="#f3b7b7"/><rect x="66" y="8" width="54" height="76" fill="#f3b7b7"/><rect x="120" y="8" width="100" height="76" fill="#b7e3c8"/><rect x="220" y="8" width="54" height="76" fill="#f3b7b7"/><rect x="274" y="8" width="62" height="76" rx="12" fill="#f3b7b7"/>`
 +[66,120,220,274].map(x=>LN(x,8,x,84,'#fff',3)).join('')
 +`<g font-size="21" font-weight="800" text-anchor="middle"><text x="35" y="53" fill="#8d1f1f">옆면</text><text x="93" y="53" fill="#8d1f1f">어깨</text><text x="170" y="53" fill="#0f6a38">바닥</text><text x="247" y="53" fill="#8d1f1f">어깨</text><text x="305" y="53" fill="#8d1f1f">옆면</text></g>`
 +T(62,112,'교환',COL.bad)+T(170,112,'때움',COL.ok)+T(278,112,'교환',COL.bad));

/* ---------- 차체 진동 (움직이는 그림) ---------- */
const VIB=(()=>{
  const gy=126,ground=LN(6,gy,194,gy,COL.grey,3);
  const wheel=(x,y)=>`<circle cx="${x}" cy="${y}" r="18" fill="${COL.tire}"/><circle cx="${x}" cy="${y}" r="7" fill="#fff"/>`;
  const bodyS=`<path d="M22 92 Q20 72 42 70 L62 70 L80 46 L126 46 L146 70 L168 73 Q180 76 178 92Z" fill="${COL.L}"/><path d="M72 69 L84 52 L102 52 L102 69Z M108 52 L123 52 L136 69 L108 69Z" fill="#dbe8ff"/>`;
  const bodyF=`<path d="M56 96 V70 Q58 58 70 56 L78 36 Q80 32 86 32 H114 Q120 32 122 36 L130 56 Q142 58 144 70 V96Z" fill="${COL.L}"/><path d="M80 54 L86 38 H114 L120 54Z" fill="#dbe8ff"/><circle cx="68" cy="74" r="5" fill="#fff3b0"/><circle cx="132" cy="74" r="5" fill="#fff3b0"/>`;
  const wf=(x,y,rot)=>`<rect x="${x-9}" y="${y-18}" width="18" height="36" rx="6" fill="${COL.tire}"/>`;
  const arc=(a)=>`<path d="${a}" fill="none" stroke="${COL.R}" stroke-width="4" stroke-linecap="round"/>`;
  const ud=x=>svgArrowV(x,70,44,COL.R)+svgArrowV(x,70,96,COL.R);
  const s=(t,p)=>Math.sin(t/1000*Math.PI*2/(p||3.6));
  return {
    v_bo:t=>ground+wheel(52,108)+wheel(148,108)+`<g transform="translate(0 ${(-8*s(t)-4).toFixed(1)})">${bodyS}</g>`+ud(190),
    v_pi:t=>ground+wheel(52,108)+wheel(148,108)+`<g transform="rotate(${(7*s(t)).toFixed(2)} 100 88)">${bodyS}</g>`+ud(10)+ud(190),
    v_ro:t=>ground+wf(62,108)+wf(138,108)+`<g transform="rotate(${(9*s(t)).toFixed(2)} 100 96)">${bodyF}</g>`+arc('M60 24 A58 58 0 0 1 140 24')+`<path d="M60 30 L52 16 L68 18Z M140 30 L148 16 L132 18Z" fill="${COL.R}"/>`,
    v_ya:t=>svgCar(100,78,16*s(t),COL.L,1,1.15)+arc('M46 34 A66 66 0 0 1 154 34')+`<path d="M46 42 L36 28 L54 28Z M154 42 L164 28 L146 28Z" fill="${COL.R}"/>`,
    v_ho:t=>{const y=-9-9*s(t);return ground+LN(62,108+y,138,108+y,COL.sub,8)+wf(62,108+y)+wf(138,108+y)+bodyF+ud(22)+ud(178)},
    v_tr:t=>{const a=9*s(t);return ground+`<g transform="rotate(${a.toFixed(2)} 100 100) translate(0 -8)">${LN(62,108,138,108,COL.sub,8)+wf(62,108)+wf(138,108)}</g>`+bodyF+svgArrowV(22,70,44,COL.R)+svgArrowV(178,70,96,COL.R)},
    v_wi:t=>{const a=24*s(t);return ground+`<circle cx="100" cy="78" r="46" fill="${COL.tire}"/><circle cx="100" cy="78" r="28" fill="#fff"/><g transform="rotate(${a.toFixed(1)} 100 78)"><rect x="50" y="71" width="100" height="14" rx="7" fill="${COL.L}"/><circle cx="100" cy="78" r="13" fill="${COL.sub}"/></g>`+arc('M54 22 A66 66 0 0 1 146 22')+`<path d="M54 30 L46 16 L62 17Z M146 30 L154 16 L138 17Z" fill="${COL.R}"/>`},
    // 정적 불균형(옆에서): 무거운 점이 위에 오면 바퀴가 들린다
    b_st:t=>{const a=t/1000*Math.PI*2/4,y=-7+-7*Math.cos(a),cy=82+y;
      return ground+`<circle cx="100" cy="${cy.toFixed(1)}" r="44" fill="${COL.tire}"/><circle cx="100" cy="${cy.toFixed(1)}" r="27" fill="#e6e9ef"/><circle cx="100" cy="${cy.toFixed(1)}" r="5" fill="${COL.sub}"/>`
      +[0,1,2,3,4].map(i=>{const b=a+i*Math.PI*2/5+.6;return LN(100,cy,(100+26*Math.sin(b)).toFixed(1),(cy-26*Math.cos(b)).toFixed(1),COL.grey,4)}).join('')
      +`<circle cx="${(100+34*Math.sin(a)).toFixed(1)}" cy="${(cy-34*Math.cos(a)).toFixed(1)}" r="10" fill="${COL.bad}" stroke="#fff" stroke-width="2"/>`+ud(22)+ud(178)},
    // 동적 불균형(위에서): 안쪽·바깥쪽 무거운 점이 서로 반대편
    b_dy:t=>{const a=t/1000*Math.PI*2/4,c=Math.cos(a),u=Math.sin(a);
      const dot=(x,y,up)=>`<circle cx="${x}" cy="${y.toFixed(1)}" r="10" fill="${COL.bad}" stroke="#fff" stroke-width="2" opacity="${up?1:.35}"/>`;
      return `<g transform="rotate(${(-11*c).toFixed(2)} 100 82)">${svgWheel(100,82,0,56,104)+dot(120,82-38*c,u>=0)+dot(80,82+38*c,u<0)}</g>`
      +arc('M52 34 A70 70 0 0 1 148 34')+`<path d="M52 42 L42 28 L60 28Z M148 42 L158 28 L140 28Z" fill="${COL.R}"/>`}
  };
})();
/* ---------- 무게추 자리 (앞에서) ---------- */
(function(){
  const w=LN(20,78,180,78,COL.grey,5)+`<rect x="68" y="14" width="64" height="128" rx="16" fill="${COL.tire}"/>`;
  const d=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="#fff" stroke-width="2"/>`;
  put('b_s2',w+d(100,34,COL.bad)+d(100,122,'#4b8bff')+T(140,40,'무거움',COL.bad,'start',20)+T(140,130,'무게추',COL.L,'start',20));
  put('b_d2',w+d(118,34,COL.bad)+d(82,122,COL.bad)+d(82,34,'#4b8bff')+d(118,122,'#4b8bff')+T(140,40,'무거움',COL.bad,'start',20)+T(140,130,'무게추',COL.L,'start',20));
})();
/* ---------- 바깥쪽 등속 조인트 '딱딱' (위: 위에서 본 바퀴 / 아래: 관절 속 쇠구슬) ---------- */
VIB.f_cvo=t=>{
  const P=26000,u=((t%P)+P)%P;                         // 0~12초 똑바로, 13~25초 끝까지 꺾고 출발
  const a=u<12000?0:u<13000?(u-12000)/1000:u<25000?1:1-(u-25000)/1000;
  const turned=u>=12500&&u<25500;
  const ph=t/2600*Math.PI*2,sn=Math.sin(ph);           // 바퀴 한 바퀴 = 2.6초
  const off=105*a*sn,hit=a>.85&&Math.abs(sn)>.9,side=sn>0?1:-1;
  const sh=hit?(Math.sin(t/25)*2.5).toFixed(1):0;
  let g=T(180,28,turned?'핸들 끝까지 꺾고 출발':'똑바로 갈 때',turned?COL.bad:COL.ok,'middle',22);
  // 위: 위에서 본 앞바퀴 (왼쪽 = 차 안쪽)
  const J=[226,108],th=-32*a;
  g+=`<g transform="translate(${sh} 0)">`;
  g+=`<rect x="28" y="${J[1]-8}" width="${J[0]-40}" height="16" rx="5" fill="#8fb4f5"/>`;
  if(turned)g+=`<path d="M60 ${J[1]+24} H120" stroke="${COL.R}" stroke-width="5" stroke-linecap="round"/><path d="M116 ${J[1]+16} L132 ${J[1]+24} L116 ${J[1]+32}Z" fill="${COL.R}"/>`+T(90,J[1]+56,'엔진 힘',COL.R,'middle',20);
  let w=`<rect x="${J[0]}" y="${J[1]-7}" width="42" height="14" rx="4" fill="#8fb4f5"/><rect x="${J[0]+34}" y="${J[1]-58}" width="40" height="116" rx="12" fill="${COL.tire}"/>`;
  const sp=24,mv=((t/2600*116)%sp+sp)%sp;
  for(let k=-3;k<=3;k++){const y=J[1]-58+6+((k*sp+mv)%116+116)%116;if(y<J[1]+52)w+=LN(J[0]+40,y,J[0]+68,y,'#5b6475',3)}
  g+=`<g transform="rotate(${th.toFixed(1)} ${J[0]} ${J[1]})">${w}</g>`;
  g+=`<circle cx="${J[0]}" cy="${J[1]}" r="17" fill="${hit?COL.bad:'#6b9bf0'}" stroke="#fff" stroke-width="3"/>`;
  g+=`</g>`;
  g+=LN(J[0]-8,J[1]+20,200,178,COL.ink,2)+T(150,196,'바깥쪽 관절',COL.ink,'middle',20);
  g+=T(40,72,'차 안쪽',COL.sub,'start',18)+T(352,72,'바퀴',COL.sub,'end',18);
  // 아래: 관절 속 (홈을 펼친 모습)
  const y=300,c=180;
  g+=T(180,226,'관절 속: 쇠구슬과 홈',COL.sub,'middle',19);
  g+=`<rect x="34" y="${y-44}" width="292" height="20" rx="5" fill="#8a92a3"/>`;
  g+=`<path d="M34 ${y+24} H62 Q70 ${y+38} 82 ${y+38} Q94 ${y+38} 100 ${y+24} H260 Q266 ${y+38} 278 ${y+38} Q290 ${y+38} 298 ${y+24} H326 V${y+48} H34Z" fill="#8a92a3"/>`;
  [81,279].forEach(x=>g+=`<path d="M${x-22} ${y+26} Q${x-12} ${y+40} ${x} ${y+40} Q${x+12} ${y+40} ${x+22} ${y+26}" fill="none" stroke="${COL.bad}" stroke-width="4"/>`);
  const by=y+(Math.abs(off)>80?Math.min(12,(Math.abs(off)-80)*.6):0);
  g+=`<circle cx="${(c+off).toFixed(1)}" cy="${by.toFixed(1)}" r="22" fill="${hit?COL.bad:COL.L}"/>`;
  g+=T(80,y+76,'닳은 곳',COL.bad,'middle',18)+T(280,y+76,'닳은 곳',COL.bad,'middle',18);
  if(hit)g+=T(c+side*100,y-50,'딱!',COL.bad,'middle',28);
  g+=T(180,y+112,turned?'구슬이 홈 끝까지 오가요':'구슬이 가운데에 가만히',COL.ink,'middle',20);
  g+=T(180,y+140,turned?'닳은 곳에 걸릴 때마다 "딱딱"':'닳은 곳까지 안 가서 조용해요',turned?COL.bad:COL.ok,'middle',20);
  return g};
let vibOn=true,vibT=0,vibLast=0;
Object.keys(VIB).forEach(k=>{if(!$(k))return;$(k).innerHTML=VIB[k](700);$(k).style.cursor='pointer';
  EDU_AN[k]=t=>{if(!vibOn)return;$(k).innerHTML=VIB[k](t-vibT+700)};EDU_IO.observe($(k))});
function vibToggle(){vibOn=!vibOn;const n=performance.now();if(vibOn)vibT+=n-vibLast;else vibLast=n;
  document.querySelectorAll('.vpause').forEach(b=>b.textContent=vibOn?'⏸ 멈춤':'▶ 움직이기')}
document.querySelectorAll('.vpause').forEach(b=>b.onclick=vibToggle);
Object.keys(VIB).forEach(k=>{if($(k))$(k).onclick=vibToggle});

/* ---------- 증상 카드 그림: 종이컵 · 고르지 않은 타이어 · 디스크 두께 · 등속 조인트 ---------- */
put('f_cone',(()=>{
  let g=T(180,24,'위에서 본 모습 (차이는 과장)',COL.sub,'middle',18);
  [[92,'종이컵',0],[268,'타이어',1]].forEach(([c,n,tire])=>{
    const w=46,s=30,b=56,y=170;                       // 왼쪽이 작은 쪽
    g+=`<path d="M${c-w} ${y-s} L${c+w} ${y-b} V${y+b} L${c-w} ${y+s}Z" fill="${tire?COL.tire:'#f3e3c4'}" stroke="${tire?COL.tire:'#b0792a'}" stroke-width="2.5"/>`;
    if(tire)[-24,0,24].forEach(x=>{const h=(s+b)/2+x*(b-s)/(2*w);g+=LN(c+x,y-h+5,c+x,y+h-5,'#8a92a3',3)});
    g+=LN(c-w,y-s-6,c-w,y-s-28,COL.L,5)+`<path d="M${c-w-8} ${y-s-24} L${c-w} ${y-s-40} L${c-w+8} ${y-s-24}Z" fill="${COL.L}"/>`;
    g+=LN(c+w,y-b-6,c+w,y-b-48,COL.R,5)+`<path d="M${c+w-8} ${y-b-44} L${c+w} ${y-b-60} L${c+w+8} ${y-b-44}Z" fill="${COL.R}"/>`;
    g+=`<path d="M${c} ${y-48} Q${c-2} ${y-88} ${c-30} ${y-108}" fill="none" stroke="${COL.bad}" stroke-width="5" stroke-linecap="round"/><path d="M${c-22} ${y-112} L${c-44} ${y-116} L${c-33} ${y-97}Z" fill="${COL.bad}"/>`;
    g+=T(c-w,y+s+24,'작은 쪽',COL.L,'middle',16)+T(c+w+4,y+b+20,'큰 쪽',COL.R,'middle',16);
    g+=T(c+6,y+(tire?7:7),n,tire?COL.ink:COL.ink,'middle',19);
  });
  return g})());

put('f_rfv',(()=>{
  const gy=176,R=66;let g=LN(8,gy,352,gy,COL.grey,3);
  [[95,50,-1,'말랑한 곳이 닿음'],[265,63,1,'단단한 곳이 닿음']].forEach(([c,h,dn,n])=>{
    const dx=Math.sqrt(R*R-h*h),cy=gy-h;
    g+=`<path d="M${c-dx} ${gy} A${R} ${R} 0 1 1 ${c+dx} ${gy}Z" fill="${COL.tire}"/><circle cx="${c}" cy="${cy}" r="34" fill="#b9c0cc"/><circle cx="${c}" cy="${cy}" r="7" fill="${COL.bad}"/>`;
    g+=dn<0?`<path d="M${c-22} ${cy-58} A62 62 0 0 1 ${c+22} ${cy-58}" fill="none" stroke="#ffd23f" stroke-width="9" stroke-linecap="round"/>`:`<path d="M${c-18} ${gy-7} H${c+18}" stroke="#ffd23f" stroke-width="9" stroke-linecap="round"/>`;
    g+=T(c,gy+24,n,COL.ink,'middle',18)+T(c,gy+48,dn<0?'많이 눌려 내려가요':'덜 눌려 올라가요',dn<0?COL.L:COL.bad,'middle',17);
  });
  g+=LN(95,gy-50,352,gy-50,COL.bad,2,'6 5')+LN(230,gy-63,352,gy-63,COL.bad,2,'6 5');
  g+=T(180,26,'노란색 = 단단한 곳',COL.sub,'middle',18);
  return g})());

put('f_dtv',(()=>{
  const c=x=>Math.cos(2*Math.PI*(x-95)/340),cy=100,hh=x=>17+9*c(x);
  let top='',bot='',gr='';for(let x=10;x<=350;x+=5){top+=`${x===10?'M':'L'}${x} ${(cy-hh(x)).toFixed(1)} `;bot=`L${x} ${(cy+hh(x)).toFixed(1)} `+bot;gr+=`${x===10?'M':'L'}${x} ${(226-24*c(x)).toFixed(1)} `}
  let g=T(180,24,'디스크를 길게 편 모습 (차이는 과장)',COL.sub,'middle',18);
  g+=`<path d="${top}${bot}Z" fill="#b9c0cc" stroke="#6b7384" stroke-width="2"/>`;
  [[95,COL.bad,7],[265,COL.L,4]].forEach(([x,col,w])=>{const h=hh(x);
    g+=`<rect x="${x-34}" y="${cy-h-18}" width="68" height="16" rx="4" fill="#7a5230"/><rect x="${x-34}" y="${cy+h+2}" width="68" height="16" rx="4" fill="#7a5230"/>`;
  });
  g+=T(95,cy+7,'두꺼움',COL.bad,'middle',18)+T(265,cy+6,'얇음',COL.L,'middle',16)+T(180,cy-34,'패드',"#7a5230",'middle',17);
  g+=T(180,176,'잡는 힘',COL.ink,'middle',19)+LN(10,226,350,226,COL.grey,2,'5 5');
  g+=`<path d="${gr}" fill="none" stroke="${COL.bad}" stroke-width="5" stroke-linecap="round"/>`;
  g+=T(95,244,'세게',COL.bad,'middle',20)+T(265,222,'약하게',COL.L,'middle',20)+T(180,288,'오르락내리락 = 떨림',COL.ink,'middle',20);
  return g})());

put('f_cv',(()=>{
  let g='';
  [[92,'새 것',0],[268,'닳은 것',1]].forEach(([c,n,worn])=>{
    const y=120,rY=worn?y+9:y;
    g+=T(c,26,n,worn?COL.bad:COL.ok,'middle',22);
    g+=`<rect x="${c-76}" y="${y-54}" width="152" height="26" rx="5" fill="#8a92a3"/>`;
    g+=worn?`<path d="M${c-76} ${y+28} H${c-30} Q${c-22} ${y+42} ${c} ${y+42} Q${c+22} ${y+42} ${c+30} ${y+28} H${c+76} V${y+60} H${c-76}Z" fill="#8a92a3"/>`:`<rect x="${c-76}" y="${y+28}" width="152" height="32" rx="5" fill="#8a92a3"/>`;
    g+=`<circle cx="${c}" cy="${worn?y+15:y}" r="27" fill="${worn?COL.R:COL.L}"/>`+T(c,(worn?y+15:y)+6,'롤러','#1d2330','middle',16);
    if(worn)g+=`<path d="M${c-34} ${y+30} Q${c-22} ${y+44} ${c} ${y+44} Q${c+22} ${y+44} ${c+34} ${y+30}" fill="none" stroke="${COL.bad}" stroke-width="4"/>`;
    else g+=LN(c+34,y,c+62,y,COL.ok,5)+LN(c-34,y,c-62,y,COL.ok,5)+`<path d="M${c+58} ${y-8} L${c+74} ${y} L${c+58} ${y+8}Z M${c-58} ${y-8} L${c-74} ${y} L${c-58} ${y+8}Z" fill="${COL.ok}"/>`;
    g+=T(c,y+84,worn?'파인 곳에 걸림':'부드럽게 미끄러짐',COL.ink,'middle',18);
    g+=T(c,y+108,worn?'덜컥덜컥 = 떨림':'안 떨림',worn?COL.bad:COL.ok,'middle',18);
  });
  g+=T(180,62,'',COL.sub)+T(56,186,'',COL.sub);
  return g})());

/* ---------- 허브 베어링: 위치 · 단면 · 소리 · 꺾을 때 / 울퉁불퉁 닳음 ---------- */
put('f_hb0',(()=>{
  let g=`<path d="M22 96 Q22 70 56 66 L104 58 L140 28 Q147 22 158 22 H226 Q238 22 246 30 L276 58 L322 66 Q340 70 340 96Z" fill="${COL.body}"/><path d="M122 58 L150 34 Q153 32 158 32 H186 V58Z M196 58 V32 H224 Q231 32 236 37 L256 58Z" fill="#fff"/>`;
  [92,272].forEach(x=>g+=`<circle cx="${x}" cy="98" r="32" fill="${COL.tire}"/><circle cx="${x}" cy="98" r="20" fill="#dfe4ec"/><circle cx="${x}" cy="98" r="9" fill="${COL.bad}"/>`);
  g+=LN(132,90,104,96,COL.bad,3)+LN(232,90,260,96,COL.bad,3)+T(182,94,'허브 베어링',COL.bad,'middle',20);
  return g})());

put('f_hb1',(()=>{
  const ay=176,B='#8fb4f5',B2='#6b9bf0',K='#b9c0cc';let g='';
  // 구동축
  g+=`<rect x="186" y="${ay-9}" width="166" height="18" rx="4" fill="${B}"/>`;
  // 너클(안 돎) + 쇼크 업소버 쪽
  g+=`<rect x="196" y="22" width="24" height="90" rx="6" fill="${K}"/>`;
  [1,-1].forEach(s=>{
    const Y=(a,h)=>s>0?ay-a:ay+a-h;                       // 축에서 위(아래)로 a 만큼 떨어진 곳에서 시작, 두께 h
    g+=`<rect x="112" y="${Y(86,36)}" width="108" height="36" rx="6" fill="${K}"/>`;             // 너클
    g+=`<rect x="114" y="${Y(50,10)}" width="72" height="10" fill="${COL.bad}" opacity=".55"/>`; // 바깥 고리
    g+=`<rect x="114" y="${Y(22,6)}" width="72" height="6" fill="${COL.bad}" opacity=".55"/>`;   // 안쪽 고리
    [131,169].forEach(x=>g+=`<circle cx="${x}" cy="${s>0?ay-31:ay+31}" r="10" fill="${COL.bad}"/>`);
    g+=`<rect x="40" y="${Y(152,54)}" width="64" height="54" rx="14" fill="${COL.tire}"/>`;       // 타이어
    g+=`<rect x="44" y="${Y(102,10)}" width="58" height="10" rx="3" fill="${B2}"/>`;              // 휠 테두리
  });
  g+=`<rect x="58" y="${ay-96}" width="12" height="192" fill="${B2}"/>`;                           // 휠 면
  g+=`<rect x="72" y="${ay-80}" width="9" height="160" fill="${B}"/>`;                             // 디스크
  g+=`<rect x="83" y="${ay-56}" width="15" height="112" rx="3" fill="${B2}"/><rect x="96" y="${ay-16}" width="94" height="32" fill="${B2}"/>`; // 허브
  g+=T(72,56,'타이어',COL.ink,'middle',17)+T(143,ay+7,'허브',COL.ink,'middle',18)+T(160,ay+78,'너클',COL.ink,'middle',18);
  g+=LN(184,ay-31,238,ay-50,COL.bad,3)+T(296,ay-48,'허브 베어링',COL.bad,'middle',21);
  g+=T(292,ay+36,'구동축',COL.ink,'middle',18)+T(288,46,'쇼크 업소버 쪽',COL.sub,'middle',17)+LN(224,42,232,42,COL.sub,2);
  g+=LN(64,ay+2,36,ay+2,COL.ink,2)+T(20,ay+8,'휠',COL.ink,'middle',18);
  g+=LN(78,ay+66,118,ay+118,COL.ink,2)+T(186,ay+136,'브레이크 디스크',COL.ink,'middle',18);
  g+=T(8,345,'← 차 바깥',COL.sub,'start',17)+T(352,345,'차 안쪽 →',COL.sub,'end',17);
  return g})());

put('f_hb2',(()=>{
  let g='';const y=116;
  [[92,'새 것',0],[268,'상한 것',1]].forEach(([c,n,bad])=>{
    g+=T(c,28,n,bad?COL.bad:COL.ok,'middle',22);
    let k=`<circle cx="${c}" cy="${y}" r="64" fill="none" stroke="#b9c0cc" stroke-width="16"/>`;
    if(bad)k+=[70,95,118].map(a=>{const r=a*Math.PI/180;return `<circle cx="${(c+57*Math.cos(r)).toFixed(1)}" cy="${(y+57*Math.sin(r)).toFixed(1)}" r="6" fill="${COL.bad}"/>`}).join('');
    let s=`<circle cx="${c}" cy="${y}" r="22" fill="#eaf1ff" stroke="#6b9bf0" stroke-width="14"/><circle cx="${c}" cy="${y-22}" r="4" fill="#fff"/>`;
    if(bad)s+=[200,232,330].map(a=>{const r=a*Math.PI/180;return `<circle cx="${(c+29*Math.cos(r)).toFixed(1)}" cy="${(y+29*Math.sin(r)).toFixed(1)}" r="5" fill="${COL.bad}"/>`}).join('');
    let b='';for(let i=0;i<8;i++){const r=i*Math.PI/4;b+=`<circle cx="${(c+42.5*Math.cos(r)).toFixed(1)}" cy="${(y+42.5*Math.sin(r)).toFixed(1)}" r="12" fill="#e9edf4" stroke="#5b6475" stroke-width="2.5"/>`}
    const sp=d=>`<animateTransform attributeName="transform" type="rotate" from="0 ${c} ${y}" to="360 ${c} ${y}" dur="${d}s" repeatCount="indefinite"/>`;
    const sh=bad?`<animateTransform attributeName="transform" type="translate" values="0 0;2 -1;-1 2;1 1;-2 0;0 0" dur=".5s" repeatCount="indefinite"/>`:'';
    g+=`<g>${sh}${k}<g>${sp(10)}${s}</g><g>${sp(22)}${b}</g></g>`;
    g+=T(c,212,bad?'파인 곳에서 덜덜':'매끈하게 굴러요',COL.ink,'middle',18)+T(c,237,bad?'"웅~"':'조용해요',bad?COL.bad:COL.ok,'middle',19);
  });
  return g})());
if($('f_hb2'))$('f_hb2').onclick=e=>{const s=e.currentTarget;s.animationsPaused()?s.unpauseAnimations():s.pauseAnimations()};

put('f_hb3',(()=>{
  const gy=182;let g=T(180,24,'오른쪽으로 꺾을 때 (뒤에서 본 모습)',COL.sub,'middle',18)+LN(8,gy,352,gy,COL.grey,3);
  g+=`<g transform="rotate(-6 180 130)"><rect x="104" y="56" width="152" height="96" rx="20" fill="${COL.body}"/><rect x="122" y="66" width="116" height="34" rx="9" fill="#fff"/><rect x="112" y="118" width="22" height="12" rx="4" fill="${COL.bad}"/><rect x="226" y="118" width="22" height="12" rx="4" fill="${COL.bad}"/></g>`;
  [78,256].forEach(x=>g+=`<rect x="${x}" y="122" width="26" height="${gy-122}" rx="8" fill="${COL.tire}"/><circle cx="${x+13}" cy="152" r="9" fill="${COL.bad}"/>`);
  g+=`<rect x="46" y="54" width="18" height="48" fill="${COL.bad}"/><path d="M34 98 L55 124 L76 98Z" fill="${COL.bad}"/>`;
  g+=LN(304,84,304,104,COL.grey,5)+`<path d="M296 102 L304 116 L312 102Z" fill="${COL.grey}"/>`;
  g+=T(91,212,'왼쪽: 무게 실림',COL.bad,'middle',18)+T(91,238,'소리 커짐',COL.bad,'middle',19)+T(270,212,'오른쪽: 가벼움',COL.sub,'middle',18);
  return g})());

put('f_cup',(()=>{
  const wh=(x,y)=>`<circle cx="${x}" cy="${y}" r="24" fill="${COL.tire}"/><circle cx="${x}" cy="${y}" r="13" fill="#dfe4ec"/><circle cx="${x}" cy="${y}" r="3.5" fill="${COL.ink}"/>`;
  let g=T(180,24,'쇼크 업소버 정상: 길에 붙어 가요',COL.ok,'middle',19)+LN(8,96,352,96,COL.grey,3)+LN(20,72,340,72,COL.ok,3,'7 6');
  [60,140,220,300].forEach(x=>g+=wh(x,72));
  g+=T(180,140,'쇼크 업소버 약함: 통통 튀어요',COL.bad,'middle',19)+LN(8,240,352,240,COL.grey,3);
  [60,220].forEach(x=>g+=`<path d="M${x-30} 240 L${x-40} 226 M${x+30} 240 L${x+40} 226 M${x-22} 246 L${x-30} 258 M${x+22} 246 L${x+30} 258" stroke="${COL.bad}" stroke-width="4" stroke-linecap="round"/>`+T(x,264,'쿵',COL.bad,'middle',18));
  g+=`<path d="M60 216 Q100 148 140 186 T220 216 Q260 148 300 186" fill="none" stroke="${COL.bad}" stroke-width="3" stroke-dasharray="7 6"/>`;
  [[60,216],[140,182],[220,216],[300,182]].forEach(p=>g+=wh(p[0],p[1]));
  // 움푹움푹 닳은 타이어
  let d='';const cx=96,cy=342,R=56;for(let a=0;a<=360;a+=3){const r=a*Math.PI/180,m=R-7*Math.pow(Math.max(0,Math.sin(r*7)),1.2);d+=`${a?'L':'M'}${(cx+m*Math.cos(r)).toFixed(1)} ${(cy+m*Math.sin(r)).toFixed(1)}`}
  g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${COL.bad}" stroke-width="2" stroke-dasharray="4 4"/><path d="${d}Z" fill="${COL.tire}"/><circle cx="${cx}" cy="${cy}" r="28" fill="#dfe4ec"/>`;
  g+=T(250,330,'때린 자리만',COL.ink,'middle',20)+T(250,358,'움푹움푹 닳아요',COL.bad,'middle',20)+T(250,382,'(과장한 그림)',COL.sub,'middle',15);
  return g})());
