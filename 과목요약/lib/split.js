/* 긴 설명 나누기 (과목요약 공통)
   한 카드(section.card) 안에서 소제목(h3) 묶음이 3개 이상 이어지면 세로로 늘어놓지 않고
   색깔 칸(카드)으로 나눈다. 넓은 화면은 2칸씩 나란히, 좁은 화면(폰)은 한 칸씩 쌓는다.
   7줄이 넘는 점 목록은 넓은 화면에서 두 줄로 나눠 보여 준다.
   내용은 하나도 바꾸지 않고 칸만 나눈다. 이미 .sg 로 나눈 구간은 건드리지 않는다. */
(function(){
  var css='.sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:12px 0}'
  +'.sg>.sc:last-child:nth-child(odd){grid-column:1/-1}'
  +'.sc{border-radius:14px;padding:12px 14px 8px;border:2px solid #d5dbe8;border-left-width:8px;background:#fff;min-width:0}'
  +'.sc>h4{margin:0 0 10px;font-size:20px;line-height:1.45}.sc>h4 small{font-size:16px;font-weight:600;color:#2b3445;margin-left:6px}'
  +'.sc ul,.sc ol{margin:4px 0 6px}.sc>p:last-child{margin-bottom:6px}'
  +'.sc.s1{border-color:#9db8f0;background:#f3f7ff}.sc.s2{border-color:#f0c58a;background:#fff8ee}.sc.s3{border-color:#c9b3f0;background:#f8f3ff}.sc.s4{border-color:#9fd6b2;background:#f2fbf5}'
  +'@media(min-width:700px){ul.l2{column-count:2;column-gap:28px}ul.l2>li{break-inside:avoid}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var OK={UL:1,OL:1,P:1};
  function run(){
    document.querySelectorAll('section.card').forEach(function(sec){
      if(sec.querySelector('.sg'))return;
      var ch=Array.prototype.slice.call(sec.children),blocks=[],i=0;
      while(i<ch.length){
        if(ch[i].tagName==='H3'){
          var b=[ch[i]],j=i+1;
          while(j<ch.length&&OK[ch[j].tagName]&&!ch[j].classList.contains('lead')&&!ch[j].classList.contains('capt')){b.push(ch[j]);j++}
          if(b.length>1)blocks.push({s:i,e:j,els:b});
          i=j;
        }else i++;
      }
      // 맞닿아 이어진 묶음(run)만 골라 3개 이상이면 나눈다
      var k=0;
      while(k<blocks.length){
        var m=k;while(m+1<blocks.length&&blocks[m+1].s===blocks[m].e)m++;
        if(m-k+1>=3){
          var g=document.createElement('div');g.className='sg';
          sec.insertBefore(g,blocks[k].els[0]);
          for(var q=k;q<=m;q++){
            var c=document.createElement('div');c.className='sc s'+((q-k)%4+1);
            var h=blocks[q].els[0],h4=document.createElement('h4');h4.innerHTML=h.innerHTML;c.appendChild(h4);
            blocks[q].els.slice(1).forEach(function(e){c.appendChild(e)});
            h.remove();g.appendChild(c);
          }
        }
        k=m+1;
      }
    });
    document.querySelectorAll('section.card ul').forEach(function(u){
      if(u.children.length>=7&&!u.closest('.io')&&!u.closest('.fx'))u.classList.add('l2');
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
