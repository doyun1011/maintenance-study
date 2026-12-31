/* 요약본 ❌ 표시 (과목요약 공통)
   요약 페이지에 <script src="lib/weak.js" data-key="hvac"></script> 한 줄만 넣으면 된다.
   점검 문제(quiz.js)가 같은 브라우저에 저장한 weak 기록을 읽어 data-k 가 붙은 줄에 '❌ N번 틀림 · 이제 알았어요'를 붙인다.
   기록은 이 기기·이 브라우저 안에만 있고 서버로 가지 않는다. */
(function(){
  var sc=document.currentScript,KEY='sumquiz_'+sc.dataset.key;
  var css=document.createElement('style');
  css.textContent='.wk{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 6px;padding:8px 10px;background:#fff0ed;border-left:4px solid #b3261e;border-radius:8px;font-size:17px;line-height:1.5}'
   +'.wk b{color:#8c1d18}.wk button{font:inherit;font-size:17px;padding:6px 12px;border-radius:10px;border:1px solid #8c1d18;background:#fff;color:#8c1d18;cursor:pointer}'
   +'.r.wkrow{background:#fff8f6}'
   +'.wkinfo{margin:0 0 12px;padding:10px 12px;background:#fff0ed;border:1px solid #e8b8b3;border-radius:10px;font-size:17px;line-height:1.6;color:#2b3445}'
   +'@media print{.wk,.wkinfo{display:none}.r.wkrow{background:none}}';
  document.head.appendChild(css);
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
  function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
  function paint(){
    document.querySelectorAll('.wk,.wkinfo').forEach(function(e){e.remove()});
    document.querySelectorAll('.wkrow').forEach(function(e){e.classList.remove('wkrow')});
    var w=load().weak||{},n=0;
    document.querySelectorAll('[data-k]').forEach(function(row){
      var k=row.dataset.k,c=w[k];if(!c||!(c.n>0))return;
      n++;row.classList.add('wkrow');
      var bar=document.createElement('div');bar.className='wk';
      bar.innerHTML='<b>❌ '+c.n+'번 틀림</b>';
      var b=document.createElement('button');b.type='button';b.textContent='이제 알았어요';
      b.onclick=function(){var s=load(),ww=Object.assign({},s.weak);ww[k]={n:0,t:c.t,cleared:Date.now()};s.weak=ww;save(s);paint()};
      bar.appendChild(b);row.after(bar);
    });
    if(n){var box=document.createElement('div');box.className='wkinfo';
      box.textContent='점검 문제에서 틀린 개념이 '+n+'개 있어요. 빨간 줄이 그 개념이에요. 이제 알면 "이제 알았어요"를 눌러 지우세요. 다시 틀리면 또 표시돼요.';
      var wrap=document.querySelector('.wrap');if(wrap)wrap.insertBefore(box,wrap.firstChild)}
  }
  window.addEventListener('storage',paint);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint);else paint();
})();
