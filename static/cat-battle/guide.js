/* Small, self-contained examples. A cropped row represents the named unit. */
(() => {
  'use strict';
  const styles = `<style>
    .tech-guide{color:#292e42;text-align:left;line-height:1.55}
    .tech-guide h3{font-size:1.1rem;margin:1.35rem 0 .45rem}
    .tech-guide h4{margin:0;font-size:1rem}.tech-guide p{margin:.35rem 0 .7rem}
    .tech-guide .tech-list{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))}
    .tech-guide article{border:1px solid #c8cac5;border-radius:.7rem;padding:.85rem;background:#fffdf8;min-width:0}
    .tech-guide .mini{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));max-width:calc(var(--cols)*2.9rem);border:1px solid #383c4b;margin:.5rem 0}
    .tech-guide .piece{height:2.25rem;box-sizing:border-box;display:grid;place-items:center;font:600 .82rem/1 system-ui;border:1px solid #b0afa5;background:#f6eedf;color:#34384a}
    .tech-guide .piece.alt{background:#e0eaf0}.tech-guide .piece.mark{box-shadow:inset 0 0 0 2px #368469;background:#d6eadc}
    .tech-guide .piece svg{width:1.9rem;height:1.9rem}.tech-guide .piece.blank{visibility:hidden}
    .tech-guide .diagram-caption{font-size:.86rem;color:#51566b;margin:.2rem 0 0}
    .tech-guide .piece.third{background:#dbc9c7}.tech-guide details{border-top:1px solid #aaa89b}.tech-guide summary{cursor:pointer;padding:.85rem 0;font-weight:bold}.tech-guide article{border:0;border-radius:0;background:none;border-top:1px dashed #ccc8b9;padding:.9rem 0}.tech-guide .diagram-caption{font-size:1rem;max-width:55ch}.tech-guide h2{margin-right:2rem}
    </style>`;
  // Each array element is one square. Asterisk marks an observed deduction.
  // Tilde changes region color; underscore denotes outside the crop.
  function diagram(cols, tokens, caption) {
    const cells=tokens.map(token=>{
      const value=token.replace(/^[~*!]+/,'');
      const cls=['piece',token.includes('~')?'alt':token.includes('!')?'third':'',token.includes('*')?'mark':'',value==='_'?'blank':''].join(' ');
      const content=value==='cat'?globalThis.catIcon(1):value==='_'?'':value;
      return `<span class="${cls}">${content}</span>`;
    }).join('');
    return `<div class="mini" aria-hidden="true" style="--cols:${cols}">${cells}</div><p class="diagram-caption">${caption}</p>`;
  }
  // Diagram labels are shared by all locales. Each caption also works without colour.
  const lessons = [
    [3,'× × × × cat × × × ×','八个方向都要留空','Leave space in all eight directions','猫在正中。上下左右和四个斜角都要划掉。','The centre cat blocks all eight surrounding squares, including the corners.'],
    [5,'cat × cat *× *×','数满两只就收笔','Stop at two','同一行已经有两只猫，右边再远也要划掉。每列、每个色区也各有两个名额。','This row already has two cats. Cross out the rest, however far away. Columns and regions have the same quota.'],
    [5,'× *cat × × *cat','还缺几只，就数几个空位','Count the spaces left','一个色区还缺两只，只剩两个不相邻的空格，两格都要放。','A region needs two more cats. Only two non-touching spaces remain, so fill both.'],
    [3,'*cat × *cat','三格直条，两头放猫','Three in a line','色区只剩这三个连续格，且还缺两只。中间一放就堵死两头，所以只有一种摆法。','These are the last three candidates in a region needing two cats. The middle blocks both ends, so only the ends work.'],
    [5,'*cat × × A B','找出每种摆法都用的格','Find the shared square','只有第 1 格和 A、B 可选。A、B 相邻，最多选一个，所以第 1 格一定有猫。','Only the first square, A and B are available. A and B touch, so every pair includes the first square.'],
    [1,'A A A ~*× ~*×','一个区域占满一列','Lock a column','A 区的两只猫只能落在本列的三个 A 格。列内其他区域全部划掉。把图横过来，同样适用于行。','Both cats in region A must land in this column. Cross out the column outside A. Rotate the argument for a row.'],
    [2,'A B ~*× ~*×','小方块最多一只','One cat per square block','2×2 内任意两格都相邻。若上排 A、B 至少有一只，下排两格都可以划掉。','Every pair in a 2×2 block touches. If A or B must hold a cat, both squares below are blocked.'],
    [6,'A A A ~B ~B ~B A A A ~B *× *×','两行合起来数','Count across a band','图为两行的局部。若 A、B 两区的全部候选都在这两行，它们各用两席，合计四席。这两行里其余区域的格子都划掉。列也一样。','This is part of two rows. If all candidates of regions A and B lie in those rows, their four cats fill both rows. Cross out every other region in the band. Columns work the same way.'],
    [7,'A A A !C !C ~B ~B A A A !C !C ~B ~B','先算上限，再补差额','Subtract the upper bounds','这两行共需四只。假设只有 A、B、C 三区可用，A 整区在带内占两席，B 的带内候选挤在右侧 2×2，至多一只。于是 C 在带内至少有一只。','Two rows need four cats. Suppose only A, B and C have candidates here. A supplies two. B’s candidates fit in the right-hand 2×2, so B supplies at most one. C must supply at least one.'],
    [5,'A B · C D ~*× ~*× _ _ _','不用找准猫，也能排除','Block a shared neighbour','同一色区只剩 A、B、C、D 四格，还缺两只。C、D 相邻至多一只，因此 A、B 至少一只。下排两个叉都同时挨着 A 和 B。中间的点已排除。','A region needs two cats among A, B, C and D. C and D touch, so A or B must hold a cat. Both crossed squares below touch both A and B. The dot is already excluded.'],
    [5,'A · B · · ~× ~× ~× ~× ~C','给邻行留一对位置','Leave room in the next row','若这两行都只能用图中五列，上行选 A、B 后，下一行只剩 C，装不下两只。因此不能同时选 A、B。','If both rows are confined to these five columns, placing cats at A and B leaves only C below. The next row needs two, so reject that pair.']
  ];
  const sections=[
    ['基本规则','Basic rules',0,2],['初级技巧','First techniques',2,7],['高级技巧','Advanced techniques',7,11]
  ];
  const rules = [
    ['每行、每列、每块粗线围起来的区域，都要恰好放两只猫。','Place exactly two cats in each row, each column and each region outlined by thick lines.'],
    ['猫不能挨着另一只猫。上下、左右和斜角相邻都不行。','Cats may not touch horizontally, vertically or diagonally.'],
    ['点空格画叉，再点放猫，再点清空。叉号只帮你记哪些地方不放猫，通关时可以留空。也可以拖动划掉多个格子。','Tap an empty square to cross it out, tap again to place a cat, then tap once more to clear it. Crosses are optional notes. Drag to cross out several squares at once.']
  ];
  globalThis.basicRules=()=>{
    const t=I18n.t;
    return styles+'<section class="tech-guide"><h2>'+t('基本规则')+'</h2><ol>'+rules.map(([zh])=>'<li>'+t(zh)+'</li>').join('')+'</ol>'+
      diagram(3,lessons[0][1].split(' '),t(lessons[0][5]))+'</section>';
  };
  globalThis.techGuide=()=>{
    const t=I18n.t;
    return styles+'<section class="tech-guide"><h2>'+t('图解技巧')+'</h2>'+sections.map(([title,en,start,end],i)=>
      '<details '+(i===0?'open':'')+'><summary>'+t(title)+'</summary>'+lessons.slice(start,end).map(([cols,marks,name,enName,caption,enCaption])=>
        '<article><h4>'+t(name)+'</h4>'+diagram(cols,marks.split(' '),t(caption))+'</article>').join('')+'</details>').join('')+'</section>';
  };
  globalThis.guideEnglish=Object.fromEntries([...rules,...sections.map(([zh,en])=>[zh,en]),...lessons.flatMap(([, ,zh,en,cap,tr])=>[[zh,en],[cap,tr]])]);
})();
