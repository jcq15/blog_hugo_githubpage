/* Compact input history. Derived dots never enter the saved board. */
const GameStore = (() => {
  const key='cat-battle-catalog-'+BattleLevels[0].seed;
  const prefsKey='cat-battle-preferences';
  const preferences=Platform.preferences;
  const native=!!preferences;
  const prefs={auto:true,sound:true,cat:1,mixed:true};
  const games={}, completed={};
  let recent=0, active=null, stamp=null, failed=false, foreground=true;
  let writtenPrefs, writtenGame, canSave=!native;
  function decode(value){try{return JSON.parse(value)||{}}catch{return {}}}
  function read(k){try{return decode(localStorage.getItem(k))}catch{return {}}}
  function restore(saved,settings){
    Object.assign(prefs,saved.prefs,settings);
    Object.assign(games,saved.games);
    Object.assign(completed,saved.completed);
    recent=BattleLevels[saved.recent]?saved.recent:0;
  }
  async function restoreAndroid(){
    const [saved,settings]=await Promise.all([preferences.get({key}),preferences.get({key:prefsKey})]);
    restore(decode(saved.value),decode(settings.value));
    canSave=true;
  }
  const ready=native ? restoreAndroid().catch(()=>{failed=true}) : Promise.resolve();
  if(!native){
    Object.assign(prefs,read('cat-battle-mobile-v1').prefs);
    restore(read(key),read(prefsKey));
  }

  function empty(n){return {v:Array(n*n).fill(0),undo:[],redo:[],ms:0,hints:0,won:false}}
  function tick(){
    const now=performance.now();
    if(active&&stamp!==null)active.ms+=now-stamp;
    stamp=active&&!active.won&&foreground&&!document.hidden?now:null;
  }
  function setForeground(value){foreground=value;return save()}
  function save(){
    tick();
    const settings=JSON.stringify(prefs);
    const catalog=JSON.stringify({games,completed,prefs,recent});
    if(!native){
      try{localStorage.setItem(prefsKey,settings);localStorage.setItem(key,catalog);failed=false}catch{failed=true}
      return;
    }
    if(!canSave)return;
    const writes=[];
    if(settings!==writtenPrefs){
      writtenPrefs=settings;
      writes.push(preferences.set({key:prefsKey,value:settings}).catch(error=>{
        if(writtenPrefs===settings)writtenPrefs=undefined;
        throw error;
      }));
    }
    if(catalog!==writtenGame){
      writtenGame=catalog;
      writes.push(preferences.set({key,value:catalog}).catch(error=>{
        if(writtenGame===catalog)writtenGame=undefined;
        throw error;
      }));
    }
    if(writes.length)return Promise.allSettled(writes).then(results=>{failed=results.some(r=>r.status==='rejected')});
  }
  function enter(i){leave();recent=i;active=games[i]??=empty(BattleLevels[i].n);save();return active}
  function leave(){tick();active=null;stamp=null;save()}
  function edit(next){if(next.every((x,i)=>x===active.v[i]))return false;active.undo.push(active.v);if(active.undo.length>160)active.undo.shift();active.v=next;active.redo=[];save();return true}
  function history(dir){const v=active[dir].pop();if(!v)return;active[dir==='undo'?'redo':'undo'].push(active.v);active.v=v;active.won=false;save()}
  function restart(i){leave();delete games[i];return enter(i)}
  addEventListener('pagehide',save);document.addEventListener('visibilitychange',save);
  return {games,completed,prefs,ready,setForeground,get recent(){return recent},get failed(){return failed},tick,save,enter,leave,edit,history,restart}
})();
