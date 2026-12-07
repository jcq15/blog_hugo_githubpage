/* Compact input history. Derived dots never enter the saved board. */
const GameStore = (() => {
  const key='cat-battle-catalog-'+BattleLevels[0].seed;
  function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
  const saved=read(key), previous=read('cat-battle-mobile-v1'), settings=read('cat-battle-preferences');
  const prefs=Object.assign({auto:false,sound:true,cat:1,mixed:true},previous.prefs||{}, saved.prefs, settings);
  const games=saved.games||{}, completed=saved.completed||{};
  let recent=saved.recent??0,active=null,stamp=null,failed=false;
  function empty(n){return {v:Array(n*n).fill(0),undo:[],redo:[],ms:0,hints:0,won:false}}
  function tick(){const now=performance.now();if(active&&stamp!==null)active.ms+=now-stamp;stamp=active&&!active.won&&!document.hidden?now:null}
  function save(){tick();try{localStorage.setItem('cat-battle-preferences',JSON.stringify(prefs));localStorage.setItem(key,JSON.stringify({games,completed,prefs,recent}));failed=false}catch{failed=true}}
  function enter(i){leave();recent=i;active=games[i]??=empty(BattleLevels[i].n);save();return active}
  function leave(){tick();active=null;stamp=null;save()}
  function edit(next){if(next.every((x,i)=>x===active.v[i]))return false;active.undo.push(active.v);if(active.undo.length>160)active.undo.shift();active.v=next;active.redo=[];save();return true}
  function history(dir){const v=active[dir].pop();if(!v)return;active[dir==='undo'?'redo':'undo'].push(active.v);active.v=v;active.won=false;save()}
  function restart(i){leave();delete games[i];return enter(i)}
  addEventListener('pagehide',save);document.addEventListener('visibilitychange',save);
  return {games,completed,prefs,get recent(){return recent},get failed(){return failed},tick,save,enter,leave,edit,history,restart}
})();
