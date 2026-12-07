'use strict';
const $=id=>document.getElementById(id);
const db=GameStore,pref=db.prefs,levels=BattleLevels;
const t=I18n.t;
document.documentElement.lang=I18n.lang;document.title=t('猫独');document.querySelector('nav a').textContent=t('关卡册');$('config').textContent=t('设置');document.querySelector('.close').setAttribute('aria-label',t('关闭'));
const grades={Easy:t("入门"),Medium:t("进阶"),Hard:t("挑战"),Unrated:t("未评级")};
const colors=['#efdfb6','#a5bcc7','#cf977c','#edeae0','#acb797','#cfbabe','#cad6d2','#e0bd85','#bac0c9'];
let idx=0,p,s,step=null,stage=0,message='',filter='all',nodes=[],drag=null,blockClick=false;
const number=i=>String(i+1).padStart(2,'0');
const format=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');
function modal(content){$('sheet').innerHTML=content;if(!$('panel').open)$('panel').showModal()}
function closeSheet(){if($('panel').open)$('panel').close()}
$('panel').querySelector('.close').onclick=closeSheet;
function route(){
  closeSheet();db.leave();clearHint();drag=null;blockClick=false;
  if(location.hash==='#levels'||location.hash==='#battle'){p=null;s=null;book();return}
  const match=location.hash.match(/^#(?:play|battle)\/(\d+)$/);
  idx=match?Number(match[1]):db.recent;if(!levels[idx])idx=0;
  p=levels[idx];s=db.enter(idx);game();if(s.won)result()
}
function book(){
  const done=Object.keys(db.completed).length;
  $('main').innerHTML=("<section class=\"bookhero\"><div><h1>"+t("关卡册")+"</h1><p>"+t("已完成 "))+done+' / '+levels.length+(t(" 关")+"</p><a class=\"primary\" href=\"#play/")+db.recent+'">'+(db.games[db.recent]?t("回到棋盘"):t("开始第一关"))+'</a></div><div class="art">'+coverArt('battle')+'</div></section><div id="filters" class="filters"></div><div id="levels" class="levels"></div>';
  for(const f of ['all',...new Set(levels.map(q=>q.difficulty))]){
    const b=document.createElement('button');b.textContent=grades[f]||t("全部");b.className=f===filter?'chosen':'';b.onclick=()=>{filter=f;book()};$('filters').append(b)
  }
  $('levels').innerHTML=levels.map((q,i)=>filter!=='all'&&filter!==q.difficulty?'':'<a href="#play/'+i+'" class="ticket"><canvas width="48" height="48" data-preview="'+i+'" aria-hidden="true"></canvas><small>'+q.n+' × '+q.n+("</small><b>"+t("第 "))+number(i)+(t(" 关")+"</b><span>")+grades[q.difficulty]+' · '+(db.completed[i]?t("已通关"):db.games[i]?t("已开始"):t("未开始"))+'</span></a>').join('')
  for(const canvas of $('levels').querySelectorAll('canvas')){
    const board=levels[Number(canvas.dataset.preview)], palette=colorRegions(board);
    canvas.width=canvas.height=board.n;
    const ctx=canvas.getContext('2d');
    board.regions.forEach((region,i)=>{
      ctx.fillStyle=colors[palette[region]];
      ctx.fillRect(i%board.n,Math.floor(i/board.n),1,1);
    });
  }
}
function game(){
  $('main').innerHTML=`
    <div class="layout">
      <section class="play">
        <div class="heading">
          <div><h1>${t("第 ")}${number(idx)}${t(" 关")}</h1><p class="meta">${p.n} × ${p.n} / ${grades[p.difficulty]}</p></div>
          <div class="score"><span id="cats"></span><small id="time"></small></div>
        </div>
        <div class="quick-rules">
          <div>
            <p><strong>${t("每行、每列、每个粗线分区各放两只猫。")}</strong></p>
            <p>${t("猫不能相邻，斜角也不行。")}</p>
            <p class="quick-tap">${t("点格子切换")}　${t("空白 → × → 猫 → 空白")}</p>
          </div>
          <button id="rules">${t("基本规则")}</button>
        </div>
        <div id="wrap"><div id="board" role="group" aria-label="${t("猫独棋盘")}"></div></div>
        <div class="toolbar"><button id="undo">${t("↶ 撤销")}</button><button id="redo">${t("↷ 重做")}</button></div>
        <div id="hintbox" aria-live="polite"></div>
        <label class="autoRow"><span><strong>${t("自动排除")}</strong><small>${t("用灰点标出不能放猫的位置")}</small></span><input id="auto" type="checkbox" role="switch"></label>
        <p id="storage" role="status"></p>
      </section>
      <aside><div class="asidebody"><div class="links">
        <button id="guide">${t("图解技巧")}</button><button id="again">${t("重开本关")}</button>
      </div></div></aside>
    </div>`;
  $('auto').checked=pref.auto;$('auto').onchange=e=>{pref.auto=e.target.checked;clearHint();db.save();draw()};
  $('undo').onclick=()=>travel('undo');$('redo').onclick=()=>travel('redo');
  $('rules').onclick=()=>modal(basicRules());
  $('guide').onclick=()=>modal(techGuide('battle'));$('again').onclick=confirmRestart;
  createBoard();draw()
}
function colorRegions(board=p){
  const neighbors=Array.from({length:board.n},()=>new Set());
  board.regions.forEach((r,i)=>{for(const j of [i%board.n?i-1:-1,i-board.n])if(j>=0&&board.regions[j]!==r){neighbors[r].add(board.regions[j]);neighbors[board.regions[j]].add(r)}});
  const assign=[];neighbors.forEach((near,r)=>{const used=new Set([...near].map(k=>assign[k]));assign[r]=colors.map((_,i)=>(i+r)%colors.length).find(k=>!used.has(k))??0});return assign
}
function createBoard(){
  const b=$('board'),n=p.n,rc=colorRegions();b.style.setProperty('--n',n);
  nodes=p.regions.map((r,i)=>{
    const cell=document.createElement('button');cell.className='cell';cell.dataset.i=i;
    cell.style.background=colors[rc[r]];
    if(i%n)cell.style.borderLeft=p.regions[i-1]===r?'1px solid #504a3d33':'2px solid #514e44';
    if(i>=n)cell.style.borderTop=p.regions[i-n]===r?'1px solid #504a3d33':'2px solid #514e44';
    b.append(cell);return cell
  });
  b.onclick=e=>{if(blockClick){blockClick=false;return}const c=e.target.closest('.cell');if(c&&!s.won)cycle(+c.dataset.i)};
  b.onpointerdown=e=>{blockClick=false;const c=e.target.closest('.cell');if(!c||!e.isPrimary||e.button!==0||s.won)return;
    drag={pointer:e.pointerId,first:+c.dataset.i,seen:new Set(),next:s.v.slice(),mark:s.v[+c.dataset.i]===-1?0:-1,moved:false};
  };
  b.onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId)return;
    const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');if(!c)return;
    const i=+c.dataset.i;if(i===drag.first&&!drag.moved)return;
    if(!drag.moved)b.setPointerCapture(e.pointerId);drag.moved=true;
    for(const k of [drag.first,i])if(!drag.seen.has(k)){drag.seen.add(k);if(s.v[k]!==1)drag.next[k]=drag.mark}
    draw(drag.next)
  };
  b.onpointerup=e=>{if(!drag||drag.pointer!==e.pointerId)return;const g=drag;drag=null;if(g.moved){blockClick=true;commit(g.next)}};
  b.onpointerleave=()=>{if(drag&&!drag.moved)drag=null};
  b.onpointercancel=()=>{drag=null;draw()};
}
function autoDots(v){
  const dots=new Set();if(!pref.auto)return dots;
  const m=Battle.model(p);v.forEach((x,i)=>{if(x===1)m.near[i].forEach(j=>dots.add(j))});
  m.units.forEach(unit=>{if(unit.filter(i=>v[i]===1).length===2)unit.forEach(i=>dots.add(i))});return dots
}
function draw(v=s.v){
  const dots=autoDots(v),watch=new Set(step?.cells||[]);
  nodes.forEach((c,i)=>{
    const state=v[i]===1?t("猫咪"):v[i]===-1?t("手动排除"):dots.has(i)?t("自动排除"):t("空白");
    const coat=pref.mixed ? 1+((i*11+Math.floor(i/p.n)*3+idx*5)%8) : pref.cat;
    const signature=state+coat;
    if(c.dataset.paint!==signature){c.innerHTML=v[i]===1?catIcon(coat):v[i]===-1?'<span class="cross">×</span>':dots.has(i)?'<i class="dot"></i>':'';c.dataset.paint=signature;
      c.setAttribute('aria-label',t('第{r}行，第{c}列').replace('{r}',Math.floor(i/p.n)+1).replace('{c}',i%p.n+1)+' '+state)}
    c.classList.toggle('watch',watch.has(i))
  });
  $('cats').textContent=v.filter(x=>x===1).length+' / '+(2*p.n)+t(" 只猫");
  $('undo').disabled=!s.undo.length;$('redo').disabled=!s.redo.length;
  $('storage').textContent=db.failed?t("当前浏览器无法保存进度。"):'';
  $('hintbox').textContent=message;if(stage){const b=document.createElement('button');b.textContent=stage===1?t("看看原因"):t("应用这一步");b.onclick=hint;$('hintbox').append(b)}clock()
}
function clock(){if(!s)return;db.tick();$('time').textContent=format(s.ms)}
setInterval(clock,1000);
function cycle(i){const next=s.v.slice();next[i]=s.v[i]===0?-1:s.v[i]===-1?1:0;if(next[i]===1)meow();commit(next)}
function commit(next){clearHint();if(db.edit(next))checkWin();draw()}
function travel(dir){clearHint();db.history(dir);checkWin();draw()}
function checkWin(){if(Battle.complete(p,s.v)){db.tick();s.won=true;db.completed[idx]=true;db.save();result()}}
function clearHint(){step=null;stage=0;message=''}
function hint(){
  if(stage===2){const next=s.v.slice();step.changes.forEach(([i,v])=>next[i]=v);commit(next);return}
  if(stage===1){stage=2;message=I18n.hint(step);draw();return}
  s.hints++;db.save();
  if(!Battle.solve(p,s.v,1).length){message=t("当前局面无解。可以撤销，或检查已放的猫和手动排除。");draw();return}
  const dots=autoDots(s.v);step=Battle.hint(p,s.v.map((v,i)=>v||(dots.has(i)?-1:0)));
  if(step){message=t("看一看虚线框中的格子。");stage=1}else message=t("已知技巧在这个局面暂时找不到下一步。");draw()
}
function confirmRestart(){modal(("<h2>"+t("重新开始本关？")+"</h2><p>"+t("棋盘和计时将重置，已通关记录会保留。")+"</p><button id=\"reset\" class=\"primary\">"+t("重新开始")+"</button>"));$('reset').onclick=()=>{s=db.restart(idx);clearHint();closeSheet();game()}}
function result(){modal('<div class="winner">'+catIcon(pref.cat)+("</div><h2>"+t("猫咪全都就位了！")+"</h2><p>"+t("第 "))+number(idx)+t(" 关 · ")+p.n+'×'+p.n+' · '+grades[p.difficulty]+("</p><p>"+t("用时 "))+format(s.ms)+("</p><div class=\"links\">")+(idx+1<levels.length?'<a class="primary" href="#play/'+(idx+1)+('">'+t("下一关")+"</a>"):'')+("<a href=\"#levels\">"+t("关卡册")+"</a></div>"))}
const voice=new Audio();
voice.src=voice.canPlayType('audio/ogg; codecs=vorbis')?'audio/silas.ogg':'audio/silas.mp3';
voice.preload='auto';
voice.volume=0.48;
function meow(){
  if(!pref.sound)return;
  voice.currentTime=0;
  voice.play().catch(()=>{});
}
function settings(){
  const names=[t("橘猫"),t("黑猫"),t("三花猫"),t("灰猫"),t("白猫"),t("暹罗猫"),t("燕尾服猫"),t("棕猫")];
  modal(("<h2>"+t("游戏设置")+"</h2><label class=\"autoRow\">"+t("猫叫声")+"<input type=\"checkbox\" id=\"sound\" role=\"switch\"></label><label class=\"autoRow\">"+t("不同花色混住")+"<input type=\"checkbox\" id=\"mixed\" role=\"switch\"></label><h3>"+t("选一只猫")+"</h3><div class=\"skins\">")+names.map((n,i)=>'<button data-cat="'+(i+1)+'" aria-pressed="'+(!pref.mixed&&pref.cat===i+1)+'">'+catIcon(i+1)+n+'</button>').join('')+("</div><p class=\"credit\">"+t("叫声来自 Dan Crosby 录下的家猫 Silas。")+"<a href=\"https://commons.wikimedia.org/wiki/File:Meow.ogg\" target=\"_blank\" rel=\"noopener\">"+t("录音原档")+"</a> · <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 3.0</a></p>"));
  $('mixed').checked=pref.mixed;$('mixed').onchange=e=>{pref.mixed=e.target.checked;db.save();if(s)draw();settings()};
  $('sound').checked=pref.sound;$('sound').onchange=e=>{pref.sound=e.target.checked;db.save();if(pref.sound)meow();else voice.pause()};
  $('sheet').querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{pref.mixed=false;pref.cat=+b.dataset.cat;db.save();if(s)game();settings()})
}
const language=$('language');
for(const [id,locale] of Object.entries(I18n.locales)){
  const other=I18n.locales[id==='en'?'zh-CN':'en'];
  const option=new Option(locale.name+(other?' / '+other.name:''),id);
  option.lang=id;
  language.add(option);
}
language.value=I18n.lang;
language.onchange=()=>{pref.lang=language.value;db.save();location.reload()};
$('logo').innerHTML=catIcon(1);$('logo').after(t('猫独'));$('config').onclick=settings;addEventListener('hashchange',route);route();
