const paths={
sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1V20',home:'M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9',
x:'M6 6l12 12M18 6L6 18',play:'M6 3l14 9-14 9z',bolt:'M14 2L4 14h7l-1 8 10-13h-7z',
redo:'M3 5v6h6M3 11a9 9 0 1 1 2 7',exam:'M8 5H5v16h14V5h-3M9 3h6v4H9zM8 14l3 3 5-6',
star:'M12 2l3 6.6 7 .8-5.2 5 1.3 7-6.1-3.5-6.1 3.5 1.3-7-5.2-5 7-.8z',
ok:'M4 12l5 5L20 6',hint:'M9 21h6M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8z',list:'M4 6h16M4 12h16M4 18h16'};
function icon(k){return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','bolt','star'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
function badge(i){let color=colors[i];return `<svg class="badge" aria-hidden="true" viewBox="0 0 64 64" fill="${color}" stroke="#080b24" stroke-width="3.1" stroke-linejoin="round" stroke-linecap="round">${[
'<path d="M5 18L32 5l27 13v29L32 60 5 47Z"/><path fill="#c2ffff" d="M5 18L32 5l27 13-27 13Z"/><path d="M32 60V31L59 18v29Z" fill="#1299da"/><path stroke="#aff" d="M12 29v13l10 5"/>',
'<g transform="rotate(22 32 32)"><path fill="#e6f5ff" d="M18 5h28v7h-3v36a11 11 0 0 1-22 0V12h-3Z"/><path d="M22 26h20v22a10 10 0 0 1-20 0Z"/><path d="M21 12h22M34 20h8m-6 9h6m-8 9h8"/><circle cx="29" cy="45" r="3" fill="white" stroke="none"/></g>',
'<circle cx="32" cy="16" r="11"/><circle cx="32" cy="16" r="5" fill="#17214d"/><path d="M16 20h32l11 35H5Z"/><path d="M8 48h48l3 7H5Z" fill="#ee6b28"/><text x="32" y="41" font-family="Arial" font-weight="bold" font-size="17" stroke="none" fill="#13152d" text-anchor="middle">kg</text>',
'<circle cx="32" cy="32" r="23"/><path d="M12 31C-18 56 31 41 48 28Q71 9 51 15" fill="none" stroke="#080b24" stroke-width="10"/><path d="M11 31C-18 56 31 41 48 28Q71 9 53 16" fill="none" stroke="#ffe391" stroke-width="5"/><path d="M19 23q5-8 15-8" stroke="white"/>',
'<path d="M8 48Q-4 39 9 28L16 26C14 6 42 1 46 23Q62 21 60 39L54 48Z"/><path d="M9 36h29c13 0 8-12 2-7M4 44h23c15 0 12 15 3 10" fill="none"/><path d="M22 23q2-8 11-8" stroke="white"/>',
'<path d="M22 5h20v6h-3v15l20 26-4 6H9l-4-6 20-26V11h-3Z" fill="#dcf9ff"/><path d="M17 36q8-5 15 0t15 0l12 16-4 6H9l-4-6Z"/><path d="M24 11h16"/><circle fill="white" cx="24" cy="46" r="4"/><circle fill="white" cx="37" cy="51" r="2"/>',
'<path d="M32 4l9 18 19 2-14 14 4 20-18-10-18 10 4-20L4 24l19-2Z"/>'
][i]}</svg>`}
function graphic(q,on=false){
let k=q.art, s='', label='', c=colors[q.r];
let rect=(x,y,w,h,f,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,t=(x,y,v,size=14,f='white')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${f}" stroke="none" font-weight="bold">${v}</text>`;
function cyl(x,v){let a=rect(x-30,7,60,135,'#a2e8ff26')+rect(x-28,132-v*1.2,56,v*1.2,'#2ec7fc',1)+rect(x-40,142,80,6,'#bdd4ff');
for(let i=0;i<=100;i+=5){let y=132-i*1.2;a+='<path d="M'+(x+29)+' '+y+'h-'+(i%10?10:19)+'" stroke="#e4f8ff"/>';if(i%10===0)a+=t(x+48,y+4,i,12)}
return a}
if(['cube','box'].includes(k)){s='<g stroke="#070d29" stroke-width="3"><path d="M77 48l104 8v79L77 124Z" fill="#48e6fa"/><path fill="#1599dc" d="M181 56l51-27v75l-51 31Z"/><path d="M77 48l104 8 51-27-104-8Z" fill="#c4fdff"/></g>';if(q.id!==0){let v=k==='box'?[6,4,3]:[10,10,10];s+=t(127,150,v[0])+t(223,137,v[1])+t(60,90,v[2])}}
else if(k==='read')s=cyl(140,65)
else if(k==='drop'){label=q.id===15?'הכניסי את הכדור':'הכניסי את האבן';s=cyl(76,40)+cyl(220,on?75:40)+(q.id===15?`<circle cx="${on?220:160}" cy="${on?114:45}" r="16" fill="#ff74a5"/>`:`<path transform="translate(${on?'203,103':'143,27'})" fill="#aa88ee" d="M2 21L0 8 13 0 32 6 35 19 25 26 9 27Z"/>`)+t(67,27,'לפני',12)+t(211,27,on?'אחרי':'לפני',12)}
else if(k==='pour'){label='מזגי מים';s=rect(30,60,122,80,'#a9edff22')+rect(207,10,62,130,'#a9edff22')+(on?rect(209,38,58,100,c):rect(32,88,118,50,c))}
else if(k==='cal'){s='<path d="M139 8h42v50l24 18v66h-90V76l24-18Z" fill="#c7efff40"/><path d="M118 94h84v45h-84Z" fill="#149fee"/>'+t(233,100,'?')}
else if(['scale','a','b','c'].includes(k)){
let d=k==='a'?11:0;s=rect(150,58,20,75,'#90b0ff')+rect(117,132,86,11,'#6884ea')+`<path d="M48 ${74+d}L272 ${74-d}" stroke="#ffb649" stroke-width="7"/>`;
[76,244].forEach((x,i)=>{let y=76+(i?-d:d),w=i&&k==='c'?26:42;s+=rect(x-43,y,86,9,'#ffdf68')+rect(x-w/2,y-w,w,w,c)+rect(x-w/2+4,y-w+5,w-8,5,'#ffffff70')})
if(k==='scale')s+=t(76,63,'?',22,'#121633')+t(244,63,'kg',19,'#121633')}
else if(k==='moon'){s='<circle cx="82" cy="77" r="55" fill="#39b9ff"/><path fill="#9cef87" d="M31 62l26-20 20 12 2 22 20 8-10 36-22-23-4-17Z M115 37l-18 21 27 22 13-7Z"/><circle cx="244" cy="77" r="33" fill="#efe6ff"/><circle cx="230" cy="67" r="9" fill="#b09fda"/><circle cx="254" cy="86" r="11" fill="#b09fda"/>'}
else if(['cup','tilt'].includes(k)){label='הטי את הכוס';s=rect(40,37,240,108,'#2e95ce')+`<g transform="rotate(${on?54:0} 160 85)"><path d="M116 132V49h88v83" fill="#253260" stroke-width="5"/>${rect(130,53,60,9,'white')}${on?'<path d="M119 86l80 46h-80Z" fill="#2e95ce" stroke="none"/>':''}</g>`+(on?'<g fill="#c3f9ff"><circle cx="98" cy="68" r="6"/><circle cx="84" cy="46" r="4"/></g>':'')}
else if(k==='syringe'){label='לחצי על הבוכנה';s=rect(32,66,33,22,'#f591b9')+rect(63,43,181,68,'#ffffff22')+rect(on?150:230,44,13,66,'#ff8aa9')+rect(on?164:244,68,on?120:60,18,'#aaaaeb');for(let i=0;i<15;i++)s+=`<circle cx="${74+(i%5)*(on?16:35)}" cy="${56+Math.floor(i/5)*20}" r="4" fill="#75edff"/>`}
else if(k==='balloons'){['#ff5267','#ffe760','#8ce658'].forEach((f,i)=>{let x=70+90*i,y=36+20*i;s+=`<g class="float" style="animation-delay:-${i}s"><ellipse cx="${x}" cy="${y}" rx="25" ry="31" fill="${f}"/><ellipse cx="${x-10}" cy="${y-13}" rx="5" ry="9" fill="white"/><path d="M${x} ${y+31}q-9 8 0 17" fill="none"/></g>`+t(x,148,'גבא'[i],18)})}
else if(k==='layers'){['#f98a24','#fff27a','#b3bbd8','#37bbef'].forEach((f,i)=>s+=rect(112,15+i*32,96,32,f,1)+t(160,37+i*32,'דגבא'[i],20,'#13152d'))}
else if(k==='flame'||k==='candle'){label=k==='flame'?'בדקי את הגז':'כסי את הנר';s=rect(110,15,100,125,'#a4fcff22')+rect(k==='flame'?156:142,79,k==='flame'?8:36,60,'#ffe8a7')+((k==='flame')===on?'<path class="fire" d="M160 83Q119 72 163 19Q159 41 176 53Q187 76 160 83" fill="#ff9442"/><path d="M160 82Q140 77 162 50Q179 76 160 82" fill="#ffff55"/>':'<circle cx="160" cy="79" r="4" fill="#fa6846"/>');if(k==='candle'&&!on)s=s.replace(rect(110,15,100,125,'#a4fcff22'),'')}
else if(k==='lime'){label='העבירי גז';s=rect(116,12,88,130,'#82b0ff24')+rect(119,59,82,80,on?'#f7faff':'#59cdec70')+'<path d="M50 13h90v98" fill="none" stroke="#95d4ef" stroke-width="7"/>'}
else return '<div class="avatar"></div>';
return `<svg class="diagram" role="img" aria-label="איור למשימה" viewBox="0 0 320 155" stroke="#b5ccf0" stroke-width="1.5">${s}</svg>${label?'<button class="labAction" onclick="simulate('+(!on)+')">'+icon(on?'redo':'play')+(on?'איפוס ההדמיה':label)+'</button>':''}`
}
