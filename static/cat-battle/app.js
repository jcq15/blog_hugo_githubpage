'use strict';
const $=id=>document.getElementById(id);
const db=GameStore,pref=db.prefs,levels=BattleLevels;
const t=I18n.t;
const grades={};
const colors=['#f4cf9a','#c6d4b5','#e9ac9f','#f0e5d5','#bed6d7','#d3c5e2','#d8dca6','#f0c4af','#bdc7e5'];
let idx=0,p,s,step=null,stage=0,message='',filter='all',nodes=[],drag=null,blockClick=false;
const number=i=>String(i+1).padStart(2,'0');
const titleFor=i=>t('第 ')+number(i)+t(' 关');
const format=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');

const shapes={
  more:'M12 5h.01m0 7h.01m0 7h.01',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  book:'M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3Zm9 4v13',
  mark:'M4 4h16v16H4z m5 8 2 2 4-4',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10h.01',
  settings:'M4 7h5m4 0h7M4 17h10m4 0h2M10 4v6m5 4v6',
  chevron:'m9 5 7 7-7 7', back:'m14 5-7 7 7 7',
  close:'m6 6 12 12M18 6 6 18', check:'m5 12 4 4L19 6',
  redo:'m17 3 4 5-4 5m4-5h-9a7 7 0 0 0-7 7v3',
  undo:'M7 3 3 8l4 5M3 8h9a7 7 0 0 1 7 7v3',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  cat:'M4 12V4l5 4a9 9 0 0 1 6 0l5-4v8c0 5-3 8-8 8s-8-3-8-8Zm5 1h.01m6 0h.01m-4 3h2',
  speaker:'M3 9h4l5-4v14l-5-4H3zm12 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a18 18 0 0 1 0 20m0-20a18 18 0 0 0 0 20'
};
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[name]}"/></svg>`;
const buttonLabel=(name,label)=>icon(name)+`<span>${t(label)}</span>`;

function modal(content,kind='help'){
  const panel=$('panel');
  panel.dataset.kind=kind;
  $('sheet').innerHTML=content;
  $('sheet').querySelector('h2').id='sheet-title';
  if(!panel.open)panel.showModal();
  $('sheet').scrollTop=0;
}
function closeSheet(){if($('panel').open)$('panel').close()}
$('panel').querySelector('.close').onclick=closeSheet;

function route(){
  closeSheet();closeMenu(false);db.leave();clearHint();drag=null;blockClick=false;
  const hash=location.hash;
  const match=hash.match(/^#(?:play|battle)\/(\d+)$/);
  const view=match?'play':hash==='#levels'||hash==='#battle'?'levels':'home';
  document.body.dataset.view=view;
  document.querySelector('meta[name="theme-color"]').content=view==='home'?'#34232e':'#f7eff3';
  if(view==='levels')$('catalog-link').setAttribute('aria-current','page');
  else $('catalog-link').removeAttribute('aria-current');
  if(view==='home'){p=null;s=null;home()}
  else if(view==='levels'){p=null;s=null;book()}
  else{
    idx=Number(match[1]);if(!levels[idx])idx=0;
    p=levels[idx];s=db.enter(idx);game();if(s.won)result()
  }
  updateAppbar(view);
  scrollTo({top:0,behavior:'instant'});
}
function updateAppbar(view){
  const homeView=view==='home',playing=view==='play';
  $('view-back').href=playing?'#levels':'#home';
  $('view-back').setAttribute('aria-label',t(playing?'返回关卡册':homeView?'双猫阵':'返回首页'));
  $('logo').innerHTML=homeView?catIcon(1):icon('back');
  $('bar-title').textContent=playing?titleFor(idx):t(homeView?'双猫阵':'关卡册');
  $('bar-meta').textContent=playing?grades[p.difficulty]+' · '+p.n+' × '+p.n:'';
  $('overflow').querySelectorAll('[data-board-only]').forEach(item=>{item.hidden=!playing});
}
function closeMenu(restoreFocus=true){
  if($('overflow').hidden)return;
  $('overflow').hidden=true;
  $('menu-toggle').setAttribute('aria-expanded','false');
  if(restoreFocus)$('menu-toggle').focus({preventScroll:true});
}
function toggleMenu(){
  if(!$('overflow').hidden){closeMenu();return}
  $('overflow').hidden=false;
  $('menu-toggle').setAttribute('aria-expanded','true');
  $('catalog-link').focus({preventScroll:true});
}
function coverTiles(){
  const regions=[0,0,1,1,1,0,2,2,1,3,0,2,4,4,3,5,2,4,3,3,5,5,4,4,3];
  const cats={1:1,9:7,12:3,20:8,24:2};
  return `<div class="cover-tiles" aria-hidden="true">${regions.map((r,i)=>
    `<span class="cover-tile" style="--tile:${colors[r]};--left:${i%5&&regions[i-1]!==r?2:0}px;--top:${i>=5&&regions[i-5]!==r?2:0}px">${cats[i]?catIcon(cats[i]):[5,16,22].includes(i)?'<i></i>':''}</span>`
  ).join('')}</div>`;
}
function home(){
  const done=Object.keys(db.completed).length;
  const game=db.games[db.recent];
  const resume=game && !game.won;
  const target=resume ? db.recent : Math.max(0,levels.findIndex((_,i)=>!db.completed[i]));
  $('main').innerHTML=`<section class="home">
    <div class="home-art">${coverTiles()}</div>
    <div class="home-copy">
      <h1>${t('双猫阵')}</h1>
      <p>${t('每行、每列、每区两只猫。猫与猫不能挨着。')}</p>
      <button class="primary home-cta" type="button"><span>${resume?t('继续'):t('开始游戏')} <small>${titleFor(target)}</small></span>${icon('chevron')}</button>
      <a class="home-catalog" href="#levels">${icon('grid')}${t('关卡册')}<span>${done} / ${levels.length}</span></a>
    </div>
  </section>`;
  $('main').querySelector('.home-cta').onclick=()=>{location.hash='play/'+target};
}
function book(){
  const done=Object.keys(db.completed).length;
  $('main').innerHTML=`<section class="catalog">
    <div class="catalog-title"><h1>${t('关卡册')}</h1><div class="catalog-progress" aria-label="${t('已完成 ')}${done} / ${levels.length}">
      <span>${done} / ${levels.length} ${t('已通关')}</span><progress value="${done}" max="${levels.length}"></progress>
    </div></div>
    <div id="filters" class="filters" role="group" aria-label="${t('难度')}"></div>
    <div id="levels" class="levels"></div>
  </section>`;
  for(const f of ['all',...new Set(levels.map(q=>q.difficulty))]){
    const b=document.createElement('button');
    b.textContent=grades[f]||t('全部');
    b.dataset.filter=f;
    b.setAttribute('aria-pressed',f===filter);
    b.onclick=()=>{
      filter=f;
      $('filters').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',button===b));
      listLevels();
    };
    $('filters').append(b);
  }
  listLevels();
}
function listLevels(){
  $('levels').innerHTML=levels.map((q,i)=>{
    if(filter!=='all'&&filter!==q.difficulty)return '';
    const state=db.completed[i]?'solved':db.games[i]?'started':'new';
    const label=t(state==='solved'?'已通关':state==='started'?'已开始':'未开始');
    return `<a href="#play/${i}" class="ticket" data-state="${state}" aria-label="${titleFor(i)} · ${grades[q.difficulty]} · ${label}">
      <strong>${number(i)}</strong><span>${state==='solved'?icon('check'):state==='started'?'<i class="started-dot"></i>':''}${state==='solved'?format(db.games[i]?.ms||0):grades[q.difficulty]}</span>
    </a>`;
  }).join('');
}
// Touch browsers can suppress the synthetic click immediately after a board swipe.
function toolbarAction(button,action){
  let tap,handledAt=-Infinity;
  button.onpointerdown=e=>{
    if($('overflow').hidden&&e.pointerType==='touch'&&e.isPrimary)tap={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};
  };
  button.onpointercancel=()=>{tap=null};
  button.onpointerup=e=>{
    const start=tap;
    tap=null;
    if(!start||e.pointerId!==start.id||button.disabled)return;
    const stayed=Math.hypot(e.clientX-start.x,e.clientY-start.y)<10;
    if(stayed&&performance.now()-start.at<650&&button.contains(document.elementFromPoint(e.clientX,e.clientY))){
      handledAt=performance.now();
      action();
    }
  };
  button.onclick=e=>{
    const fromTouch=e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents;
    if(fromTouch&&performance.now()-handledAt<650)return;
    action();
  };
}
function game(){
  const teach=Object.keys(db.completed).length===0;
  $('main').innerHTML=`<section class="layout" aria-label="${titleFor(idx)}">
    ${teach?`<div class="quick-rules">
      <p>${t('每行、每列、每区两只猫。猫与猫不能挨着。')} ${t('斜角也不行。')}</p>
      <p class="tap-cycle">${t('点格子切换')} <b>${t('空白 → × → 猫 → 空白')}</b></p>
    </div>`:''}
    <div id="wrap"><div id="board" role="group" aria-label="${t('双猫阵棋盘')}"></div></div>
    <div class="controls">
      <div class="toolbar">
        <div class="score"><span>${icon('clock')}<small id="time"></small></span><span>${icon('cat')}<b id="cats"></b></span></div>
        <button id="undo" aria-label="${t('撤销')}">${icon('undo')}</button>
        <button id="redo" aria-label="${t('重做')}">${icon('redo')}</button>
      </div>
      <div id="hintbox" aria-live="polite"></div><p id="storage" role="status"></p>
    </div>
  </section>`;
  toolbarAction($('undo'),()=>travel('undo'));
  toolbarAction($('redo'),()=>travel('redo'));
  createBoard();draw()
}
function colorRegions(board=p){
  const neighbors=Array.from({length:board.n},()=>new Set());
  board.regions.forEach((r,i)=>{for(const j of [i%board.n?i-1:-1,i-board.n])if(j>=0&&board.regions[j]!==r){neighbors[r].add(board.regions[j]);neighbors[board.regions[j]].add(r)}});
  const assign=[];neighbors.forEach((near,r)=>{const used=new Set([...near].map(k=>assign[k]));assign[r]=colors.map((_,i)=>(i+r)%colors.length).find(k=>!used.has(k))??0});return assign
}
function createBoard(){
  const b=$('board'),n=p.n,rc=colorRegions();b.style.setProperty('--n',n);
  let focusIndex=0;
  nodes=p.regions.map((r,i)=>{
    const cell=document.createElement('button');cell.className='cell';cell.dataset.i=i;cell.tabIndex=i===0?0:-1;
    cell.style.setProperty('--tile',colors[rc[r]]);
    if(i%n)cell.classList.add(p.regions[i-1]===r?'grid-left':'edge-left');
    if(i>=n)cell.classList.add(p.regions[i-n]===r?'grid-top':'edge-top');
    b.append(cell);return cell
  });
  b.onfocusin=e=>{
    const cell=e.target.closest('.cell');
    if(!cell)return;
    nodes[focusIndex].tabIndex=-1;
    focusIndex=+cell.dataset.i;
    cell.tabIndex=0;
  };
  b.onkeydown=e=>{
    const movement={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
    if(!movement||!e.target.classList.contains('cell'))return;
    e.preventDefault();
    const [dr,dc]=movement;
    const r=Math.min(n-1,Math.max(0,Math.floor(focusIndex/n)+dr));
    const c=Math.min(n-1,Math.max(0,focusIndex%n+dc));
    nodes[r*n+c].focus({preventScroll:true});
  };
  b.onclick=e=>{if(blockClick){blockClick=false;return}const c=e.target.closest('.cell');if(c&&!s.won)cycle(+c.dataset.i)};
  b.onpointerdown=e=>{if(!$('overflow').hidden)return;blockClick=false;const c=e.target.closest('.cell');if(!c||!e.isPrimary||e.button!==0||s.won)return;
    drag={pointer:e.pointerId,last:+c.dataset.i,seen:new Set(),next:s.v.slice(),mark:s.v[+c.dataset.i]===-1?0:-1,moved:false};
  };
  function extendDrag(e){
    const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');
    if(!cell)return false;
    const i=+cell.dataset.i;
    if(i===drag.last)return false;
    drag.moved=true;
    const from=drag.last, row=Math.floor(from/n), col=from%n;
    const dy=Math.floor(i/n)-row, dx=i%n-col, distance=Math.max(Math.abs(dy),Math.abs(dx),1);
    for(let h=0;h<=distance;h++){
      const k=Math.round(row+dy*h/distance)*n+Math.round(col+dx*h/distance);
      if(!drag.seen.has(k)){drag.seen.add(k);if(s.v[k]!==1)drag.next[k]=drag.mark}
    }
    drag.last=i;
    return true;
  }
  b.onpointermove=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const moved=drag.moved;
    if(extendDrag(e)){
      if(!moved&&e.pointerType==='mouse')b.setPointerCapture(e.pointerId);
      draw(drag.next);
    }
  };
  b.onpointerup=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    extendDrag(e);
    const gesture=drag;
    drag=null;
    if(gesture.moved){blockClick=true;commit(gesture.next)}
  };
  b.onpointerleave=()=>{if(drag&&!drag.moved)drag=null};
  b.onpointercancel=()=>{if(drag){drag=null;draw()}};
  b.onlostpointercapture=e=>{if(e.target===b&&drag)b.onpointercancel()};
  b.oncontextmenu=e=>e.preventDefault();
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
  $('cats').textContent=v.filter(x=>x===1).length+' / '+(2*p.n);
  $('undo').disabled=!s.undo.length;$('redo').disabled=!s.redo.length;
  $('storage').textContent=db.failed?t("当前浏览器无法保存进度。"):'';
  $('hintbox').textContent=message;if(stage){const b=document.createElement('button');b.textContent=stage===1?t("看看原因"):t("应用这一步");b.onclick=hint;$('hintbox').append(b)}clock()
}
function clock(){if(!s)return;db.tick();$('time').textContent=format(s.ms)}
setInterval(clock,1000);
function cycle(i){const next=s.v.slice();next[i]=s.v[i]===0?-1:s.v[i]===-1?1:0;if(next[i]===1)meow();commit(next)}
function commit(next){clearHint();if(db.edit(next))checkWin(true);draw()}
function travel(dir){clearHint();db.history(dir);checkWin();draw()}
function checkWin(sound=false){if(Battle.complete(p,s.v)){db.tick();s.won=true;db.completed[idx]=true;db.save();result();if(sound)playFinish()}}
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
function result(){
  modal(`<div class="winner" aria-hidden="true">${catIcon(3)}${catIcon(pref.cat)}${catIcon(8)}</div>
    <div class="win-copy"><h2>${t('猫咪全都就位了！')}</h2>
    <p>${titleFor(idx)} · ${grades[p.difficulty]} · <span class="win-time">${icon('clock')}${format(s.ms)}</span></p></div>
    <div class="win-actions">
    ${idx+1<levels.length?`<a class="primary" href="#play/${idx+1}">${t('下一关')}${icon('chevron')}</a>`:''}
    <a class="secondary" href="#levels">${buttonLabel('grid','关卡册')}</a></div>`,'result');
}
let audioContext;
function playFinish(){
  if(!pref.sound||!globalThis.AudioContext)return;
  try{
    audioContext??=new AudioContext();
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
    [440,554.37,659.25].forEach((frequency,index)=>{
      const at=audioContext.currentTime+index*.075;
      const note=audioContext.createOscillator(), volume=audioContext.createGain();
      note.frequency.value=frequency;
      volume.gain.setValueAtTime(.001,at);
      volume.gain.exponentialRampToValueAtTime(.035,at+.028);
      volume.gain.exponentialRampToValueAtTime(.001,at+.19);
      note.connect(volume).connect(audioContext.destination);
      note.start(at);note.stop(at+.2);
    });
  }catch{}
}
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
  const names=['橘猫','黑猫','三花猫','灰猫','白猫','暹罗猫','燕尾服猫','棕猫'];
  modal(`<h2>${t('游戏设置')}</h2>
    <div class="setting-list">
      <label class="setting-row">
        ${icon('mark')}<span>${t('自动排除')}<small>${t('用灰点标出不能放猫的位置')}</small></span>
        <input type="checkbox" id="auto" role="switch" aria-label="${t('自动排除')}">
      </label>
      <label class="setting-row">${buttonLabel('speaker','猫叫声')}<input type="checkbox" id="sound" role="switch"></label>
      <label class="setting-row">${buttonLabel('cat','不同花色混住')}<input type="checkbox" id="mixed" role="switch"></label>
    </div>
    <h3>${t('选一只猫')}</h3>
    <div class="skins">${names.map((name,i)=>`<button type="button" data-cat="${i+1}">${catIcon(i+1)}<span>${t(name)}</span></button>`).join('')}</div>
    `,'settings');
  $('auto').checked=pref.auto;
  $('auto').onchange=e=>{pref.auto=e.target.checked;clearHint();db.save();if(s)draw()};
  const skins=[...$('sheet').querySelectorAll('[data-cat]')];
  const sync=()=>{
    $('mixed').checked=pref.mixed;
    for(const b of skins)b.setAttribute('aria-pressed',!pref.mixed&&pref.cat===+b.dataset.cat);
    if(s)draw();
  };
  $('mixed').onchange=e=>{pref.mixed=e.target.checked;db.save();sync()};
  $('sound').checked=pref.sound;
  $('sound').onchange=e=>{pref.sound=e.target.checked;db.save();if(pref.sound)meow();else voice.pause()};
  skins.forEach(b=>b.onclick=()=>{pref.mixed=false;pref.cat=+b.dataset.cat;db.save();sync()});
  sync();
}
function about(){
  modal(`<h2>${t('关于')}</h2>
    <div class="about-title">${catIcon(1)}<strong>${t('双猫阵')}</strong></div>
    <p>${t('一款给每行、每列和每个分区安置两只猫的逻辑游戏。')}</p>
    <dl class="about-author"><dt>${t('作者')}</dt><dd>${t('作者信息待补充')}</dd></dl>
    <p class="credit">${t('叫声来自 Dan Crosby 录下的家猫 Silas。')} <a href="https://commons.wikimedia.org/wiki/File:Meow.ogg" target="_blank" rel="noopener">${t('录音原档')}</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></p>`,'about');
}
async function init(){
  await db.ready;
  document.documentElement.lang=I18n.lang;
  document.title=t('双猫阵');
  $('catalog-link').innerHTML=buttonLabel('grid','关卡册');
  $('catalog-link').onclick=()=>closeMenu(false);
  $('menu-toggle').innerHTML=icon('more');
  $('menu-toggle').setAttribute('aria-label',t('更多'));
  $('menu-toggle').onclick=toggleMenu;
  $('rules').innerHTML=buttonLabel('help','基本规则');
  $('guide').innerHTML=buttonLabel('book','图解技巧');
  $('again').innerHTML=buttonLabel('reset','重开本关');
  $('rules').onclick=()=>{closeMenu();modal(basicRules())};
  $('guide').onclick=()=>{closeMenu();modal(techGuide())};
  $('again').onclick=()=>{closeMenu();if(s)confirmRestart()};
  document.addEventListener('click',e=>{
    if($('overflow').hidden||e.target.closest('#overflow,#menu-toggle'))return;
    closeMenu(false);
    if(e.target.closest('.cell,.toolbar')){e.preventDefault();e.stopPropagation()}
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('overflow').hidden){e.preventDefault();closeMenu()}});
  $('catalog-link').setAttribute('aria-label',t('关卡册'));
  $('config').innerHTML=buttonLabel('settings','设置');
  $('about').innerHTML=buttonLabel('info','关于');
  $('about').onclick=()=>{closeMenu();about()};
  $('language-label').innerHTML=buttonLabel('globe','中文 / English');
  $('config').setAttribute('aria-label',t('设置'));
  const close=document.querySelector('.close');
  close.innerHTML=icon('close');
  close.setAttribute('aria-label',t('关闭'));
  Object.assign(grades,{Easy:t('入门'),Medium:t('进阶'),Hard:t('挑战'),Unrated:t('未评级')});

  const language=$('language');
  for(const [id,locale] of Object.entries(I18n.locales)){
    const other=I18n.locales[id==='en'?'zh-CN':'en'];
    const option=new Option(locale.name+(other?' / '+other.name:''),id);
    option.lang=id;
    language.add(option);
  }
  language.value=I18n.lang;
  language.onchange=async()=>{pref.lang=language.value;await db.save();location.reload()};
  $('config').onclick=()=>{closeMenu();settings()};
  addEventListener('hashchange',route);
  route();

  Platform.wire({
    async back(){
      if($('panel').open){closeSheet();return true}
      if(!$('overflow').hidden){closeMenu();return true}
      if(p){location.replace('#levels');return true}
      if(document.body.dataset.view==='levels'){location.replace('#home');return true}
      await db.save();
      return false;
    },
    active(isActive){
      db.setForeground(isActive);
      if(!isActive)voice.pause();
    }
  });
}
init();
