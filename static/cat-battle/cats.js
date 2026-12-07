/* Original miniature ink drawings. Outlines and coats stay readable at 30px. */
(() => {
  'use strict';
  const ink = '#403a35', paper = '#f9f3e3', orange = '#d8965c', tabby = '#956147';
  const line = (d, stroke = ink, size = 1.6) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wash = (d, color, opacity = 1) => `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
  const shape = (d, color, size = 2) => `<path d="${d}" fill="${color}" stroke="${ink}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tail = (d, color, width, trim = '') =>
    `<g class="nekosk-tail">${line(d, ink, width+2.8)}${line(d,color,width)}${trim}</g>`;
  const dots = (color) => `<g class="nekosk-eyes" fill="${color}"><ellipse cx="9.3" cy="14.7" rx="1.4" ry="1.8"/><ellipse cx="19" cy="14.5" rx="1.35" ry="1.75"/></g>`;
  function head({color, x, y, angle=0, scale=1, patch='', asleep=false, face=ink}) {
    return `<g transform="translate(${x} ${y}) rotate(${angle} 14 14) scale(${scale})">
      ${shape('M2 11 2.4 2q.2-1.9 2-.6l7.1 5.4q3-.8 6-.2l6-5.1q1.7-1.7 1.7.8l.3 9q2 3.6.1 7.2-3.3 5.6-12.5 5.2Q4 23 1.8 17.2.7 14.5 2 11Z',color,1.8)}
      ${patch}${wash('m4 4.2 4.1 3.6-4.2 1.3zm19.2-.4-3.7 3.6 3.5 1z','#c08d83',.74)}
      ${asleep?line('m6.3 14q2.3 2.3 4.4.5m5.5-.3q2.3 1.9 4.7-.8',face,1.55):dots(face)}
      ${wash('m12.2 16.9 3.5-.2-1.7 2z',face)}${line('m1 15.5-3.5-1M1.5 18l-4.1.1m28-3.6 3.6-1.4m-3.3 3.6 3.9.1',face,.85)}
    </g>`;
  }
  const stripes=wash('m9 7 2 4.4.6-4.8m1 .1 1.5 5.2 1.3-5.4m1.1.2-.4 4.3L19 6.5',tabby);
  const cats = [
    // Orange tabby, seated in three-quarter profile with curled ringed tail.
    () => tail('M36 51q18 3 19-9 .1-4-3-5',orange,4.8,line('m50 48 2.8 3m-1.2-12 3.2.3',tabby,2.3))+
      shape('M19 26q8-5 16 .8 5 4 6.7 11 5 5 4.3 12.7-.7 4.5-7.6 5l-23-.3q-4-1.6-.6-4.8L19 47q-3.7-13.6 0-21Z',orange)+
      wash('M19 32q5 8 9.5.5-1.5 11-3.2 21H20z',paper,.84)+
      line('M36 39q-7 .8-6 9l1 5m-9-12-.8 11m4 1 2-1',tabby,1.4)+
      line('m38 33-4 1.5m6 2-5 1.5',tabby,2.5)+head({x:9,y:8,color:orange,angle:-6,patch:stripes}),
    // Black cat walking, held-high hook tail.
    () => tail('M43 32q9-4.5 9-17 .4-6.5 4-7.5','#383c3b',4.5)+
      shape('M15 29q7-5 18-3 12-1 16 7l-1.8 10.2 4.2 9q.9 3.6-4 2.8l-6.4-9.2-2.7-4.8q-5.5 1.5-11 .4l-6.8 11q-4 4.2-8 .9l5.7-12q-7-2.6-7.2-7.6z','#393c3c')+
      wash('M27 28q10-2 17 2l1 2q-7-2-16-.7z','#777974',.65)+
      head({x:5.6,y:15,color:'#363939',angle:-12,face:'#f4dc9e'}),
    // Calico loaf, stripes of white, soft black and ochre.
    () => tail('M40 46q15 4 16-3','#4e5050',4.5)+
      shape('M9.4 37c1.6-10.6 13.5-15.5 24-14.4 11.1-.8 19 5.6 20.1 14.9.4 7.5-4.6 12.3-12.4 13.2l-24.2-.9q-10.7-.9-7.5-12.8Z',paper)+
      wash('M24.1 24.7q7.6-2.9 13.5-.6 5 2.4 2 7.2-2.2 4.2-8.2 3.9-7.7 1-11.3-4.6z',orange)+
      wash('M44.1 27.2q7 2.8 8.2 9.5.5 6-3.7 8.7-5.6 1.4-7.4-3-3.9-6.2 2.9-15.2z','#52514e')+
      line('M15 48q6-.9 9 1m2 .2q6-2.2 10.4-.9','#aa9781',1.1)+
      head({x:5,y:20,color:paper,angle:-5,patch:wash('m3 3.5 7.9 5q3.5 5-1.5 7.6-4.4 1.4-7.3-3.2z',orange)+wash('m23.6-1.1.4 8.7q1.9 4.8-1.9 6.1-4 1.3-6-3.2-1.9-6 7.5-11.6z','#5b5654')}),
    // Blue-grey cat stretching; shoulders down and rump up.
    () => tail('M43 26q7-1 7.5-9.7.6-4.2 4.2-5.5','#98a4a5',4)+
      shape('M14 37q7.2.2 12.3-4.3l8.9-10.3q5.1-5.6 10.4-2 5.4 3.6 4.1 11.2l1.6 15.7q.5 5-4.4 4.3l-4-12.2-2.4-3.4q-5.6 6.3-15 9L10 52.7q-6.4 2.2-6-1.6l10.2-7.9z','#98a4a5')+
      line('m37 24 3 5m1-7 3 5m1.1 18 1.4 4','#626e73',2)+head({x:4,y:25,color:'#a7afb1',angle:9,scale:.9,asleep:true}),
    // Long-haired white cat, upright with a plume tail.
    () => shape('M35 48q11 3 13.1-7.4.5-6.4 4.7-10.5l-.3 3.5 4-3.8-.3 5.5 2.4-1.1q.5 21.8-17.3 22.1l-6.3-2.8z','#f2efdf')+
      shape('M18.6 25q8.7-3.3 16.7 1L40 33l-1 5 4.4 3.3-1.7 3.1q4.3 10.2-4.4 11.1H15.4q-4.2-.7-1.9-5.2l3.1-6.3-3.3.1 3.1-5.2-3-.8z','#faf6e9')+
      line('m22.5 34 2.4 3.8 2.8-4.2m2.4 11-.8 9m-8.5-7.7-1.7 7.7','#b7aea0',1.35)+
      head({x:12,y:7.8,color:'#fbf7eb',angle:4}),
    // Siamese, seated with mask, dark paws, and tall narrow ears.
    () => tail('M38 51q13 4 16-9.5.7-4.2-1.1-7.6','#70584e',3.6)+
      shape('M22 25q5.5-5.5 13.3-.8l4.1 14.5q9.5 8 5.4 14.6-2.1 3.1-10.6 2H17.6q-3.6-.9-.8-4.6l2.7-5.5z','#d8c3a3')+
      wash('M19 46q2.5 1.8 5.2.6l-1.5 8.2-6.3-.3zM29 47l4.8.3-.6 7.1-5.2.3z','#70584e')+
      line('M37 40q-5.4 2.3-5 7.8','#977e6c',1.4)+
      head({x:13,y:5.5,color:'#e4d2b4',angle:5,face:'#a8d7d5',patch:wash('m2.8 2.4 7.1 5-6.6 3.7zm21.1-.1-6.6 5.6 7.1 3.3zM4.6 13.5q1.2-3.4 5.1-2.8l4 1.5 4.7-1.7q5.6-1.2 5 3.5-1.2 6.5-9.4 8.8Q4 20.4 4.6 13.5Z','#63524e')}),
    // Tuxedo, balanced on the haunches with front paw raised.
    () => tail('M31 52q-11 5-18 0-4-2.8-5-7.3','#44413f',4.2)+
      shape('M23 28q7.1-5.4 13.4-.3l2.7 5.5 4-4.1q2.5-3.2 5.1-1 2.1 1.8.4 5.3l-5.7 7.7-3.5 1.5Q46 55.1 36.8 56H22q-7-1.1-3.9-6.1l4.2-8.2z','#41403e')+
      wash('m24.4 29.5 7-2.6 4.1 7.2-4.4 11.3q-5.5-5.9-6.7-15.9zm16.7 2.6 4.2-4.4q2.5-1.5 3.6 1.1l-2.5 5zM21 51.3l5 .2-.5 3.9h-5.9z',paper)+
      head({x:16.3,y:8,color:'#41403e',angle:13,face:'#e8d7ad',patch:wash('M7 20q5-1.8 7-12.8 1.4 9.4 7 13.3-7.7 5.7-14-.5z',paper)}),
    // Chocolate tabby asleep, nose tucked against the wrapped tail.
    () => shape('M6 38.6C4.3 28.8 11.7 18.3 23 15.8c12.9-3.8 26.1 2 31 12.9q5.5 11.2-2.5 19.6-7 7.6-22.4 6.2Q10 53.7 6 38.6Z','#ad8469')+
      wash('M12 28q6-10 17-11 2 1-1 4.6-10 3.3-15.5 9.9z','#c59e7e',.92)+
      line('m29 17.4 5.5 4m.9-4 5.4 4m.7-2.5 4.2 4.2','#765940',2.15)+
      head({x:9.7,y:26.1,color:'#b89172',angle:-23,scale:.87,asleep:true,patch:stripes})+
      tail('M49.7 37.5q-1.4 14.1-18 13.5-8.1.2-14.9-4.2','#9b735b',5.8,line('m19.4 44.8-2.5 4.2m8-1.4-1.2 4.8','#705541',2.3))
  ];
  const animated = `<style>
    @keyframes nekoInkBlink {0%,41%,48%,100%{transform:scaleY(1)}44%,45%{transform:scaleY(.07)}}
    @keyframes nekoInkTail {0%,66%,100%{transform:rotate(0)}76%{transform:rotate(-5.2deg)}86%{transform:rotate(3.1deg)}94%{transform:rotate(-1.3deg)}}
    .nekosk-eyes{transform-box:fill-box;transform-origin:center;animation:nekoInkBlink 4.6s infinite}
    .nekosk-tail{transform-box:fill-box;transform-origin:30% 85%;animation:nekoInkTail 4.1s ease-in-out infinite}
    @media(prefers-reduced-motion:reduce){.nekosk-eyes,.nekosk-tail{animation:none}}
    </style>`;
  globalThis.catIcon = (index=1) => {
    const draw=cats[Number(index)-1]||cats[0];
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${animated}${draw()}</svg>`;
  };

  function porch() {
    const timber='#a58b72', garden='#91a895', stems='#6d7764';
    return `
      ${wash('M0 79q29-4 52 .8 33 4 63-.2 54-5.7 83 3 44.6 8.5 84 3.2 43.8-6.8 81.6-1.2 29 3.5 65.4-3.3l29-1.8v26.6H0Z',garden,.13)}
      ${wash('M300 85q31-10.4 58.3-3.8l25.3-.7q22.6-5.1 45.6-3l30.8-3v17.7l-159 4.3Z',garden,.12)}
      ${line('m22 75 20.7 1.5m239.8 3.7 12.2-1.1m112.1 1.6 16.9-.9','#b0b8a4',.8)}
      ${wash('M12 123.3 408 100.5l45.5 37.5-339 35.8z','#c7a078',.16)}
      ${wash('m12.1 123.8 395.5-23.5 2.1 2.1L18.4 126z','#d6bca1',.38)}
      ${line('M12 123.7q148.5-8.1 243.9-14.6l151.8-8.8m-382.4 30.5 387.2-25.9m-372.7 34.4 379.6-28.6m-356.7 38.6 365.8-31.5m-332 45.4 347.8-35.8',timber,.85)}
      ${line('m113 172 338.6-35.8m-336.3 39.2 335.4-35.8','#af977f',1.25)}
      ${line('m66 133 34.8-2.1m211.4-14.6 29.8-1.4m-188.6 34.7 48.6-4.1m-76.9 13.8 15.8-1.3','#ac9277',.66)}
      ${wash('M189 119q23.9-9.8 76.4-5.8 24 2.4 24.1 6.3-9.2 7.3-77.8 8.9-34.9-1.3-22.7-9.4Z','#888775',.17)}
      <g transform="translate(185 60) scale(1.52 1.2)">${cats[7]()}</g>
      ${wash('M315 109q9.1-4.5 31.5-2.9 7.2 1.2 5.9 3.8-13 4.5-33.1 3.2z','#818475',.17)}
      ${shape('M317.5 87.5q12.7 2.2 25-.3l-3 18.9q-7.2 5.6-17.9 2.6z','#bea18b',1)}
      ${wash('m320.3 89.5 6.3.6 1.2 18-5-.9z','#d5b7a0',.91)}
      ${shape('M316.2 85.5q13.9-3.5 27.6-1.2l-.6 4.1q-11.3 3.4-26.5 1.8z','#cfb59c',.9)}
      ${line('m320.9 86.2 17.1-1.1','#73665a',1.1)}
      ${line('M330 85.5q-.2-10.8-8.4-17.7m9.6 16.6q7.2-14.3 5.8-29.4m-6.7 29.8q-5.7-19.4-3.4-31m5 29.2q5.9-8.3 15.5-13.1',stems,1.45)}
      ${wash('M323.3 71q-10.7.1-14.4-8.7 12.4-.9 14.4 8.7zm11.4-4.7q-8.7-4-6.7-11.4 8 3.6 6.7 11.4zm2.8-9q-3.7-11 4.2-16.6 4.3 8.8-4.2 16.6zm-10.7 2.2q-7.2-5.9-5.8-15.2 9.5 4.9 5.8 15.2zm9.9 19.1q3.7-10.2 13.6-12.1-1.4 10.6-13.6 12.1z',garden,.92)}
      ${wash('M316.3 66.2q4.7.5 7.1 4.7-4.1-.7-7.1-4.7zm21.2-9.2q1.3-7.2 4.8-12.1-.4 8.8-4.8 12.1zm3.8 17.6q3.2-4.6 7.3-6.3-2.7 5.8-7.3 6.3z','#718974',.7)}
    `;
  }
  globalThis.coverArt = () => `<svg viewBox="0 0 460 190" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${animated}${porch()}</svg>`;
})();
