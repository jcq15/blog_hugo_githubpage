/* Double-star constraints. Board values are 0 unknown, 1 cat, -1 excluded. */
(() => {
  const cache = new WeakMap();
  function model(p) {
    if (cache.has(p)) return cache.get(p);
    const n = p.n, count = n*n;
    const units = Array.from({length:3*n},()=>[]);
    const near = [], touch = [], blocks = [];
    for(let i=0;i<count;i++){
      const r=Math.floor(i/n),c=i%n;
      for(const u of [r,n+c,2*n+p.regions[i]]) units[u].push(i);
      const adj=[];
      for(let y=Math.max(0,r-1);y<=Math.min(n-1,r+1);y++)
        for(let x=Math.max(0,c-1);x<=Math.min(n-1,c+1);x++)
          if(y*n+x!==i) adj.push(y*n+x);
      near.push(adj); touch.push(new Set(adj));
      if(r<n-1 && c<n-1) blocks.push([i,i+1,i+n,i+n+1]);
    }
    const pairs=units.map(unit=>unit.flatMap((a,j)=>unit.slice(j+1).filter(b=>!touch[a].has(b)).map(b=>[a,b])));
    const m={units,near,touch,pairs,blocks,n}; cache.set(p,m);return m;
  }
  function options(m,s,u){
    const fixed=m.units[u].filter(i=>s[i]===1);
    return m.pairs[u].filter(([a,b])=>s[a]!==-1 && s[b]!==-1 && fixed.every(i=>a===i||b===i));
  }
  function validState(p,s){
    return (Array.isArray(s)||ArrayBuffer.isView(s)) && s.length===p.n*p.n && Array.from(s).every(v=>v===-1||v===0||v===1);
  }
  function solve(p,state,limit=2,config={}){
    if((state!=null && !validState(p,state))||limit<1)return [];
    const m=model(p),out=[]; let nodes=0;
    function visit(s){
      if(++nodes>(config.maxNodes??Infinity) || (config.deadline && performance.now()>config.deadline)) throw Error('search-budget');
      let branch;
      for(;;){
        let changed=false;
        for(let i=0;i<s.length;i++) if(s[i]===1) for(const j of m.near[i]){
          if(s[j]===1) return;
          if(!s[j]){s[j]=-1;changed=true;}
        }
        branch=null;
        for(let u=0;u<m.units.length;u++){
          const cells=m.units[u], fixed=cells.filter(i=>s[i]===1),open=cells.filter(i=>!s[i]);
          const need=2-fixed.length;
          if(need<0 || open.length<need) return;
          if(!open.length)continue;
          if(!need || open.length===need){for(const i of open)s[i]=need?1:-1;changed=true;continue;}
          const opts=options(m,s,u); if(!opts.length)return;
          if(opts.length===1){
            for(const i of open)s[i]=opts[0].includes(i)?1:-1;
            changed=true;
          }else if(!branch || opts.length<branch.opts.length)branch={cells,opts};
        }
        if(!changed)break;
      }
      if(!branch){out.push(Array.from(s));return;}
      for(const pair of branch.opts){
        const child=s.slice(); for(const i of branch.cells)child[i]=pair.includes(i)?1:-1;
        visit(child); if(out.length>=limit)return;
      }
    }
    visit(Int8Array.from(state||Array(p.n*p.n).fill(0)));return out;
  }
  function complete(p,s){
    const {units,near}=model(p);
    return validState(p,s) && units.every(cells=>cells.filter(i=>s[i]===1).length===2)
      && s.every((v,i)=>v!==1 || near[i].every(j=>s[j]!==1));
  }
  function hint(p,s) {
    if(!validState(p,s))return null;
    const m=model(p),n=p.n;
    const make=(rule,reason,cells,ids,value,extra={})=>({rule,reason,cells:[...new Set(cells)],changes:ids.map(i=>[i,value]),...extra});
    const label=u=>u<n?'第 '+(u+1)+' 行':u<2*n?'第 '+(u-n+1)+' 列':'选中的区域';
    for(let i=0;i<s.length;i++) if(s[i]===1){
      const a=m.near[i].filter(j=>!s[j]); if(a.length)return make('相邻排除','这只猫周围的八邻格不能再放猫。',[i],a,-1);
    }
    const all=[];
    for(let u=0;u<m.units.length;u++){
      const cells=m.units[u], fixed=cells.filter(i=>s[i]===1),free=cells.filter(i=>!s[i]);
      if(free.length && fixed.length===2)return make('数量已满',label(u)+'已有两只猫，其余格可以排除。',cells,free,-1);
      if(free.length && free.length===2-fixed.length)return make('剩余必填',label(u)+'的空位恰好等于还缺的猫数。',cells,free,1);
    }
    for(let u=0;u<m.units.length;u++){
      const cells=m.units[u],free=cells.filter(i=>!s[i]);
      const opts=options(m,s,u); all.push(opts);
      if(!free.length||!opts.length)continue;
      for(const want of [1,-1]){
        const ids=free.filter(i=>opts.every(pair=>pair.includes(i)===(want===1)));
        if(ids.length)return make('单位组合',label(u)+'共有 '+opts.length+' 种不相邻的双猫组合，它们'+(want===1?'都使用标出的位置。':'都避开标出的位置。'),cells,ids,want,{combinations:opts.length});
      }
    }
    for(let u=0;u<all.length;u++){
      const opts=all[u];if(!opts.length||opts.length===1)continue;
      for(const block of m.blocks){
        if(!opts.every(pair=>pair.some(i=>block.includes(i))))continue;
        const ids=block.filter(i=>!s[i]&&!m.units[u].includes(i));
        if(ids.length)return make('方块容量',label(u)+'的每种组合都在这个 2×2 方块放一只猫。方块最多容纳一只，因此单位以外的方格可以排除。',[...block,...m.units[u]],ids,-1,{block,unit:u});
      }
      for(let v=0;v<all.length;v++){
        if(v===u || Math.floor(u/n)===Math.floor(v/n))continue;
        const other=m.units[v];if(!m.units[u].some(i=>other.includes(i)))continue;
        const lower=Math.min(...opts.map(pair=>pair.filter(i=>other.includes(i)).length));
        if(!lower)continue;
        const outside=other.filter(i=>!m.units[u].includes(i));
        if(lower+outside.filter(i=>s[i]===1).length!==2)continue;
        const ids=outside.filter(i=>!s[i]);
        if(ids.length)return make('交叉计数',label(u)+'在交叠部分至少需要 '+lower+' 只猫；加上另一单位交叠外已放的猫，该单位名额已满。',[...m.units[u],...other],ids,-1,{units:[u,v]});
      }
    }
    for(let u=0;u<all.length;u++){
      const opts=all[u]; if(!opts.length)continue;
      const ids=m.units[u].flatMap(i=>m.near[i]).filter(i=>!s[i]&&opts.every(pair=>pair.some(j=>m.touch[i].has(j))));
      if(ids.length)return make('共同邻格','每种可行放法都至少有一只猫紧挨着标出的排除格。',m.units[u],[...new Set(ids)],-1);
    }
    // A strip of k lines and k complete regions each account for exactly 2k cats.
    for (const offset of [0,n]) {
      for (let width=2;width<=Math.min(4,n-1);width++) {
        for (let start=0;start+width<=n;start++) {
          const strip=m.units.slice(offset+start,offset+start+width).flat();
          const inside=new Set(strip);
          const rooms=m.units.slice(2*n).filter(room=>
            room.some(i=>s[i]!==-1) && room.every(i=>s[i]===-1 || inside.has(i)));
          if (rooms.length!==width) continue;
          const occupied=new Set(rooms.flat());
          const ids=strip.filter(i=>!s[i] && !occupied.has(i));
          if (ids.length) return make('条带计数','第 '+(start+1)+' 至 '+(start+width)+(offset?' 列':' 行')+'共需 '+(2*width)+' 只猫。框内的 '+width+' 个区域用完了这些名额，可以排除条带中其余空格。',strip.filter(i=>occupied.has(i)),ids,-1);
        }
      }
    }
    // Bound each room's contribution using the other rooms' capacities.
    for(const offset of [0,n]) for(let width=2;width<=Math.min(4,n-1);width++){
      for(let start=0;start+width<=n;start++){
        const strip=m.units.slice(offset+start,offset+start+width).flat(), inside=new Set(strip);
        const rooms=all.slice(2*n);
        if(rooms.some(opts=>!opts.length))continue;
        const counts=rooms.map(opts=>opts.map(([a,b])=>Number(inside.has(a))+Number(inside.has(b))));
        const lows=counts.map(c=>Math.min(...c)), highs=counts.map(c=>Math.max(...c));
        const sum=a=>a.reduce((x,y)=>x+y,0), low=sum(lows),high=sum(highs),quota=2*width;
        for(let r=0;r<n;r++){
          const opts=rooms[r].filter((_,i)=>counts[r][i]+low-lows[r]<=quota && counts[r][i]+high-highs[r]>=quota);
          if(!opts.length||opts.length===rooms[r].length)continue;
          for(const value of [1,-1]){
            const ids=m.units[2*n+r].filter(i=>!s[i]&&opts.every(pair=>pair.includes(i)===(value===1)));
            if(ids.length)return make('条带配额','条带需要 '+quota+' 只猫。按其他区域贡献的上下限，去掉无法凑足配额的摆法。',strip,ids,value,{quota});
          }
        }
      }
    }
    // Retain pairs that can coexist with at least one pair in the next line.
    for (const offset of [0,n]) {
      for (let k=0;k<n-1;k++) {
        const u=offset+k,v=u+1;
        for (const [a,b] of [[u,v],[v,u]]) {
          const supported=all[a].filter(pair=>all[b].some(other=>
            pair.every(i=>other.every(j=>!m.touch[i].has(j)))));
          if (!supported.length || supported.length===all[a].length) continue;
          for (const value of [1,-1]) {
            const ids=m.units[a].filter(i=>!s[i] && supported.every(pair=>pair.includes(i)===(value===1)));
            if (ids.length) return make('邻线配对',label(a)+'的两个猫位必须给'+label(b)+'留下两个互不相邻的位置。筛去会堵住邻线的摆法后，剩下 '+supported.length+' 种，标出的格子'+(value===1?'都必须放猫。':'都可以排除。'),[...m.units[a],...m.units[b]],ids,value);
          }
        }
      }
    }
    return null;
  }
  globalThis.Battle={model,solve,hint,complete};
})();
