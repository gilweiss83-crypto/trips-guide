const $=s=>document.querySelector(s), main=$('main'),modal=$('#modal'),I=n=>icons[n]||'';
const ico=(path)=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
icons.run=icons.stairs=ico('<circle cx="15.3" cy="4" r="2"/><path d="M5 11l2-4 5 1 3 4h4M12 8l-3 7 6 2-1 5M9 15l-3 4H2"/>');
icons.swim=ico('<circle cx="17" cy="10.4" r="2"/><path d="M3 14q2 2 4 0t4 0 4 0 4 0l2 .6M3 19q2 2 4 0t4 0 4 0 4 0l2 .6M7 14l6-5-4-5-5 3"/>');
icons.gym=ico('<g transform="rotate(-38 12 12)"><path d="M7 12h10M4 7v10m3-12v14M2 10v4M20 7v10m-3-12v14m5-4v4"/></g>');
icons.mat=ico('<path d="M3 18h18M2 14l4-4 5 3 6-7 3 7h2"/><circle cx="21" cy="5" r="1.5"/>');
icons.level=ico('<path d="M5 19v-4m6 4V9m6 10V4" stroke-width="3"/>');
const play=I('play').replace('<svg','<svg class="play"'),check=I('check'),dates=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'],abbr='אבגדהוש';
const at=n=>{let d=new Date;d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d},day=n=>at(n).getDay(),iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),dt=(d,opts={day:'numeric',month:'long'})=>d.toLocaleDateString('he-IL',opts),dateLabel=n=>n===0?'היום':n===1?'מחר':day(n)===6?'שבת':'יום '+dates[day(n)];
const def={weights:[],schedule:Array.from({length:7},(_,i)=>({0:'a',2:'b',4:'c'})[(i-day(0)+7)%7]||''),fav:[],history:[],active:null,rest:90,first:false,custom:{},motion:!matchMedia('(prefers-reduced-motion: reduce)').matches};
let db=def,localOK=true,tab=location.hash==='#abs'?5:0,filter='הכול',timer,monthOffset=0,selected='',temp=null,returnFn=null;
function save(){persist()}
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',3100)}
$('#set').innerHTML=I('cog-6-tooth');$('#saved').innerHTML=I('heart');
icons.abs=ico('<path d="m5 3 2 6-1 11 6 2 6-2-1-11 2-6M12 5v13M9 7h6M9 11h6M9 15h6"/>');const navs=['היום','אימונים','תרגילים','התקדמות','אימון','בטן'],navI=['home','squares-2x2','book-open','chart-bar','','abs'];
function go(t=0,f='הכול'){if(t===5||location.hash==='#abs')history.replaceState(null,'',location.pathname+location.search+(t===5?'#abs':''));modal.close();tab=t;filter=f;selected='';render();scrollTo(0,0)}
function render(){
 if(!who){welcome();return}
 $('nav').innerHTML=[0,1,5,2,3].map(i=>`<button class="${tab===i?'active':''}" ${tab===i?'aria-current="page"':''} onclick="go(${i})">${I(navI[i])}${navs[i]}</button>`).join('');
 if(tab===4){session();return}
 main.innerHTML=(db.active?`<div class="row activeBanner"><b>${plans[db.active.id][0]} · אימון פתוח</b><button class="btn white" onclick="go(4)">להמשך ${play}</button></div>`:'')+(!localOK?'<p class="tip">האחסון בדפדפן חסום. הנתונים לא יישמרו לאחר רענון.</p>':'')+[home,workouts,library,progress,null,corePage][tab]();
 if(tab===2)listMoves();
}
function popup(title,body,foot='',back=null){
 returnFn=back;modal.innerHTML=`<div class="row dhead"><h2>${title}</h2><button class="round" aria-label="סגירה" onclick="closeBox()">${I('x-mark')}</button></div><div class="inside stack">${body}</div>${foot?'<div class="foot">'+foot+'</div>':''}`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function closeBox(){if(returnFn){let f=returnFn;returnFn=null;f()}else modal.close()}
modal.oncancel=e=>{e.preventDefault();closeBox()};modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBox()}};
const meta=(p)=>`<div class="meta"><span>${I('clock')}${p[2]} דק׳</span><span>${I('level')}${p[3]}</span></div>`;
const art=p=>`<div class="art ${p[1]}"></div>`,sq=(a,done=false)=>`<span class="sq ${done?'ok':a}">${I(done?'check':a)}</span>`;
const planDay=n=>db.schedule[day(n)],doneDay=n=>db.history.find(x=>x.date===iso(at(n))&&!x.partial);
function home(){
 let now=new Date,hr=now.getHours(),g=hr<5?'לילה טוב':hr<12?'בוקר טוב':hr<17?'צהריים טובים':'ערב טוב';
 let next=Array.from({length:7},(_,i)=>i).filter(n=>planDay(n)),done=doneDay(0),id=done?'j':planDay(0)||'j',p=plans[id],custom=db.custom[id];
 let subtitle=custom?'אימון מותאם אישית':({a:'5 ק״מ ריצה + אימון כוח לכל הגוף',b:'1,000 מ׳ שחייה + כוח לכל הגוף',c:'משקולות וספסל · כוח ויציבות',j:'יום קל בין האימונים',d:'3 ק״מ ריצה ותרגילי יציבות',e:'אימון לכל הגוף במשקל גוף',f:'1,000 מטר בקצבים משתנים',g:'גב, חזה, ידיים וכתפיים',h:'5 ק״מ ריצה ו־10 דקות בשיפוע',i:'שלושה תרגילים על מזרן',k:'5 ק״מ ריצה וכוח בלי ציוד',l:'1,000 מ׳ שחייה ותרגול יציבות',m:'מוט נמוך ומשקל גוף',n:'אימון ממוקד עם משקולות ופולי',o:'זוג משקולות ומזרן',p:'ארבעה תרגילים קצרים על מזרן',q:'יציבות ותנועה מבוקרת',r:'בטן וליבה למתקדמים',s:'משקולות ופולי',t:'אימון בפארק עם ספסל'})[id];
 let days=Array.from({length:7},(_,n)=>`<button class="day ${n===0?'today':''} ${planDay(n)?'planned':''} ${doneDay(n)?'done':''}" aria-label="${dt(at(n))} ${plans[planDay(n)]?.[0]||'מנוחה'}" onclick="dayView(${n})"><small>${abbr[day(n)]}׳</small>${at(n).getDate()}<i></i></button>`).join('');
 let agenda=next.slice(0,3).map(n=>{
 let item=doneDay(n),pid=item?.id||planDay(n),x=plans[pid];return `<button class="event" onclick="dayView(${n})">${sq(x[1],item)}<span><b>${x[0]}</b><small>${item?item.minutes:x[2]} דקות</small></span><span class="when ${!n?'now':''}">${item?'הושלם':dateLabel(n)}</span></button>`}).join('');
 return `<div class="heading"><h1>${g}, ${userLabel()}</h1><span class="date">${I('calendar-days')}${dt(now,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span></div>
 <div class="lead"><section class="hero ${p[1]==='run'?'':'alt'}">${art(p)}<div><div class="badge">${I(done?'check':'bolt')}${done?'האימון הושלם · שחרור לבחירה':planDay(0)?'האימון של היום':'יום התאוששות'}</div><h2>${p[0]}</h2><p>${subtitle}</p>${meta(p)}<div class="actions"><button class="btn primary white" onclick="preview('${id}')">${play}התחלת אימון</button><button class="glass" aria-label="החלפת האימון היום" title="החלפת האימון" onclick="chooseDay(0)">${I('arrows-right-left')}</button></div></div></section>
 <section class="panel week"><div class="row"><h2>השבוע שלי</h2><button class="text" onclick="schedule()">עריכה ${I('pencil-square')}</button></div><div class="days">${days}</div><div class="agenda">${agenda||'<p class="sub">אפשר להוסיף אימון בלחיצה על יום.</p>'}</div></section></div>
 <div class="titleline"><h2>עוד אימונים בשבילך</h2><button class="text" onclick="go(1)">לכל האימונים</button></div><div class="cards"><article class="tile absTile"><div class="art abs"></div><button class="cover" onclick="go(5)"><h3>בטן וליבה</h3><div class="meta">12 תרגילים · 3 אימונים</div></button></article>${['b','n','d','e'].slice(0,3).map(tile).join('')}</div>
 <div class="titleline"><h2>תרגילים שכדאי להכיר</h2><button class="text" onclick="go(2)">לכל התרגילים</button></div><div class="library">${['chest','lat','curl'].map(moveCard).join('')}</div><button class="text note" onclick="guide()">${I('information-circle')} איך בנויה התוכנית?</button>`
}
function tile(id){let p=plans[id],liked=db.fav.includes(id);return `<article class="tile">${art(p)}<button class="cover" onclick="preview('${id}')"><h3>${p[0]}</h3>${meta(p)}</button><button aria-label="שמירת ${p[0]}" aria-pressed="${liked}" class="heart ${liked?'liked':''}" onclick="favorite('${id}')">${I('heart')}</button></article>`}
function favorite(id){let yes=db.fav.includes(id);db.fav=yes?db.fav.filter(x=>x!==id):[...db.fav,id];save();render();toast(yes?'הוסר מהשמורים':'נוסף לאימונים השמורים')}
function chips(arr){return '<div class="chips">'+arr.map(f=>`<button class="chip ${f===filter?'active':''}" onclick="filter='${f}';render()">${f}</button>`).join('')+'</div>'}
function workouts(){let fs={'הכול':'abcdefghijklmnopqrst','בטן':'pqr','כוח':'abcegkmnost','חדר כושר':'abcgns','בית וחוץ':'dehijkmopqrt','ריצה':'adhk','שחייה':'bfl','עד 30 דק׳':'efijpqrt','ללא ציוד כוח':'defhijklpqr','שמורים':db.fav},items=Array.from(fs[filter]||[]);
return `<div class="heading"><h1>אימונים</h1><button class="text" onclick="schedule()">${I('calendar-days')}התוכנית השבועית</button></div>${chips(Object.keys(fs))}<div class="cards">${items.map(tile).join('')||'<div class="blank panel"><h2>עוד אין אימונים שמורים</h2><p>סמן לב על אימון כדי לחזור אליו מכאן.</p><button class="btn" onclick="go(1)">לכל האימונים</button></div>'}</div><button class="text note" onclick="guide()">${I('information-circle')} עקרונות האימון והמקורות</button>`}
function moveCard(id){let m=moves[id];return `<button class="move" onclick="detail('${id}')"><img loading="lazy" src="moves/${id}.webp?v=5" width="600" height="400" alt=""><span>${m[0]}<small>${m[1]==='בטן'?m[3]+' '+repUnit(id):m[1]+' · '+m[2]}</small></span></button>`}
function library(){return `<div class="heading"><h1>ספריית התרגילים</h1><input id="search" type="search" aria-label="חיפוש תרגיל" oninput="listMoves()" placeholder="חיפוש לפי תרגיל, שריר או ציוד"></div>${chips(['הכול','חזה','גב','רגליים','כתפיים','ידיים','בטן','ללא ציוד'])}<div class="library" id="results"></div>`}
function listMoves(){let q=$('#search').value.trim();$('#results').innerHTML=Object.keys(moves).filter(id=>(filter==='הכול'||moves[id].includes(filter))&&moves[id].slice(0,3).join(' ').includes(q)).map(moveCard).join('')||'<div class="panel blank">אין תוצאות. נסה מילת חיפוש אחרת או הסר את הסינון.</div>'}
function demo(id){return `<div class="demo"><img id="demo" alt="הדגמת ${moves[id][0]}" src="moves/${id}.${db.motion?'gif':'webp'}?v=5"><button class="round" aria-label="${db.motion?'עצירת הדגמה':'ניגון הדגמה'}" onclick="toggleGif(this,'${id}')">${db.motion?I('pause'):play}</button></div>`}
function toggleGif(b,id){let img=$('#demo'),on=img.src.includes('.gif');img.src='moves/'+id+(on?'.webp':'.gif')+'?v=5';b.innerHTML=on?play:I('pause');b.setAttribute('aria-label',on?'ניגון הדגמה':'עצירת הדגמה')}
function detail(id,back=null){let m=moves[id];popup(m[0],demo(id)+`<b>${m[1]} · ${m[2]} · ${m[3]} ${repUnit(id)}</b><p>${m[4]}</p><div class="tip"><b>דגש לטכניקה</b><p>${m[5]}</p></div>`+prior(id),`<button class="btn wide" onclick="closeBox()">${back?'חזרה לאימון':'סגירה'}</button>`,back)}
function dayView(n){const id=planDay(n),done=doneDay(n);popup(dateLabel(n)+' · '+dt(at(n)),(done?`<div class="tip">השלמת את האימון ${plans[done.id][0]} · ${done.minutes} דק׳</div>`:'')+(id?`<h3>${plans[id][0]}</h3><p>${plans[id][6]}</p>`:'<p>יום מנוחה. אפשר לצאת להליכה קלה אם מתחשק לך.</p>'),`<button class="soft" onclick="chooseDay(${n})">${id?'החלפה':'קביעת אימון'}</button><button class="btn wide" onclick="preview('${id||'j'}')">לפרטי האימון</button>`)}
function options(data,sel){return Object.entries(data).map(([k,v])=>`<option value="${k}" ${k==sel?'selected':''}>${v[0]}</option>`).join('')}
function chooseDay(n){popup('בחירת אימון · '+dateLabel(n),`<label>האימון השבועי ביום זה<select id="choose">${options({'':['מנוחה'],...plans},planDay(n))}</select></label><p class="sub">הבחירה תחזור ביום הזה בכל שבוע. היסטוריית האימונים תישמר.</p>`,`<button class="btn wide" onclick="db.schedule[day(${n})]=$('#choose').value;save();modal.close();render();toast('התוכנית עודכנה')">שמירה</button>`)}
function schedule(){
 popup('תכנון שבועי',`<p>בחר אימון קבוע לכל יום. מומלץ להשאיר יום מנוחה בין אימוני כוח לאותם שרירים.</p><div class="line flexwrap">${[2,3,4,5].map(n=>`<button class="soft" onclick="preset(${n})">${n} ימים</button>`).join('')}</div><div id="sched" class="stack">${db.schedule.map((v,i)=>`<div class="row"><label style="min-width:66px" for="day${i}">${dates[i]}</label><select id="day${i}">${options({'':['מנוחה'],...plans},v)}</select></div>`).join('')}</div><div class="tip" id="advice"></div>`,`<button class="btn wide" onclick="db.schedule=weekVals();save();modal.close();render();toast('השבוע שלך עודכן')">שמירת התוכנית</button>`);
 $('#sched').onchange=advice;advice()
}
const weekVals=()=>Array.from($('#sched').querySelectorAll('select'),e=>e.value);
function preset(n){let a={2:'a--b---',3:'a-b-c--',4:'a-fc-h-',5:'a-fc-hj'}[n];[...a].forEach((v,i)=>$('#day'+i).value=v==='-'?'':v);advice()}
function advice(){let a=weekVals(),b=a.map(v=>Boolean(plans[v]?.[5]));$('#advice').textContent=a.filter(Boolean).length+' אימונים בשבוע. '+(b.some((v,i)=>v&&b[(i+1)%7])?'יש ימי כוח רצופים. שים לב לחפיפה בין השרירים ושקול להפריד את הימים.':b.filter(Boolean).length<2?'כדאי לשלב שני ימי כוח לכל הגוף אם זה מתאים לך.':'השאר זמן להתאוששות ושנה את העומס לפי התחושה.')}
function settings(){
 popup(`ההעדפות של ${userLabel()}`,`<button class="soft" onclick="manageProfiles()">ניהול פרופילים ושינוי שם</button><label>סדר האימון המשולב<select id="first"><option value="0">אירובי ואז כוח</option><option value="1" ${db.first?'selected':''}>כוח ואז אירובי</option></select></label><label>מנוחה בין סטים<select id="pause">${[45,60,75,90,120,150,180].map(t=>`<option ${t===db.rest?'selected':''} value="${t}">${t} שניות</option>`).join('')}</select></label><label class="line"><input style="width:20px;margin:0" type="checkbox" id="motion" ${db.motion?'checked':''}>הפעלה אוטומטית של הדגמות</label><button class="soft" onclick="schedule()">${I('calendar-days')}עריכת השבוע שלי</button><button class="soft" onclick="guide()">עקרונות האימון והמקורות</button><p class="sub">ההגדרות והיומן נשמרים בדפדפן הזה במכשיר שלך. מחיקת נתוני האתר תמחק גם אותם. אפשר לייצא את היומן ממסך ההתקדמות.</p>`,`<button class="btn wide" onclick="db.first=$('#first').value==='1';db.rest=+$('#pause').value;db.motion=$('#motion').checked;save();modal.close();render();toast('ההעדפות נשמרו')">שמירת העדפות</button>`)
}
function guide(){popup('איך בנויה התוכנית?',`<h3>איזון בין כוח לסיבולת</h3><p>שלושה אימונים בשבוע משלבים חזה, גב ויד קדמית עם רגליים וליבה. הבסיס הוא ריצת 5 ק״מ והליכה בשיפוע או שחיית 1,000 מ׳, לצד כ־35–40 דקות כוח. מומלץ לאמן את כל קבוצות השרירים הגדולות לפחות פעמיים בשבוע. גוון בין התרגילים בהתאם לציוד ולעייפות.</p><h3>מה עושים קודם?</h3><p>אם המטרה היא כוח ברגליים, אפשר להתחיל בכוח אחרי חימום. ביום שבו איכות הריצה או השחייה חשובה יותר, התחל בהן. אל תיכנס לבריכה כשאתה מותש. אפשר להפריד בין החלקים.</p><h3>איך מתקדמים?</h3><p>התחל ב־5–10 דקות חימום קל ובסט הכנה עם עומס נמוך. בחר משקל שמאפשר לסיים בטכניקה יציבה עם כשתי חזרות נוספות בכוח. אם השלמת את היעד בקלות בשני אימונים רצופים, נסה תוספת קטנה במשקל או בחזרות. אין צורך להגיע לכשל.</p><h3>זמן והתאוששות</h3><p>זמני האימון הם אומדנים. אפשר להאריך מנוחה לפי הצורך. היעד הכללי למבוגרים הוא לפחות 150 דקות אירובי מתון בשבוע או 75 דקות עצימות, או שילוב שקול. הזמן הכולל ביומן כולל גם כוח ומנוחות.</p><div class="tip">התוכנית מיועדת למבוגר בריא. ההדגמות ממחישות את התנועה באופן סכמטי. עצור אם מופיע כאב חד או סחרחורת. אם יש מגבלה רפואית, התייעץ עם איש מקצוע לפני שינוי עומסים.</div>
 <h3>לקריאה נוספת</h3><a href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851" target="_blank" rel="noopener">תרגילי בטן וליבה · Mayo Clinic</a><a href="https://health.clevelandclinic.org/best-core-exercises" target="_blank" rel="noopener">תרגול לפי רמת קושי · Cleveland Clinic</a><a href="https://www.acefitness.org/resources/everyone/exercise-library/76/reverse-crunch/" target="_blank" rel="noopener">כפיפת בטן הפוכה · ACE</a><a target="_blank" rel="noopener" href="https://acsm.org/resistance-training-guidelines-update-2026/">הנחיות אימון כוח לשנת 2026 · ACSM</a><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/28917030/">סקירת מחקרים על סדר אימון משולב</a><a target="_blank" rel="noopener" href="https://www.cdc.gov/physical-activity-basics/guidelines/adults.html">היקף פעילות שבועית · CDC</a><a target="_blank" rel="noopener" href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/strength-training/art-20046031">סרטוני טכניקה נוספים · Mayo Clinic</a>`)}

function template(id){
 let p=plans[id];return [p[4],p[5]].map(list=>list.split(' ').filter(Boolean).map(pair=>{let [k,n]=pair.split(':');return {k,n:cardio[k]?1:+n||2}})).flat()
}
function ordered(steps){return [...steps].sort((x,y)=>(!!cardio[x.k]-!!cardio[y.k])*(db.first?1:-1))}
const dose=({k,n})=>cardio[k]?cardio[k][2].toLocaleString('en-US')+' '+cardio[k][1]:(n===1?'סט אחד':n+' סטים')+' · '+moves[k][3]+' '+repUnit(k);
const thumb=k=>cardio[k]?sq(['swim','laps'].includes(k)?'swim':'run'):`<img class="thumb" src="moves/${k}.webp?v=5" width="600" height="400" alt="">`;
function preview(id,keep=false){
 if(!keep)temp={id,steps:structuredClone(db.custom[id]||template(id))};
 let p=plans[id],steps=temp.bonus?[...ordered(temp.steps.filter(x=>!temp.bonus.includes(x.k))),...temp.steps.filter(x=>temp.bonus.includes(x.k))]:ordered(temp.steps),isCustom=JSON.stringify(temp.steps)!==JSON.stringify(template(id)),equip=[...new Set(steps.filter(x=>moves[x.k]).map(x=>moves[x.k][2]).filter(x=>x!=='ללא ציוד'))];
 let rows=steps.map(({k,n})=>`<button class="entry" onclick="previewStep('${k}')">${thumb(k)}<span class="grow"><b>${(moves[k]||cardio[k])[0]}</b><small>${dose({k,n})}</small></span>${cardio[k]?I('information-circle'):play}</button>`).join('');
 popup(p[0],`<p>${temp.bonus?'נוספו תרגילי בטן לסוף האימון הזה בלבד.':isCustom?'זה האימון ששינית. משך האימון תלוי בתרגילים ובמנוחות שבחרת.':p[6]}</p>
 <div class="row"><b>${isCustom?'אימון מותאם':'כ־'+p[2]+' דקות'} · ${steps.length} תחנות</b><button class="text" onclick="editPlan()">${I('pencil-square')}התאמה</button></div>
 ${equip.length?'<small>ציוד לכוח · '+equip.join(' · ')+'</small>':''}
 <div class="line flexwrap ${coreIDs.includes(id)?'hide':''}"><button class="soft" onclick="variants('gym')">חדר כושר</button><button class="soft" onclick="variants('home')">בית וחוץ</button>${steps.some(x=>cardio[x.k])&&steps.some(x=>moves[x.k])?'<button class="text" onclick="db.first=!db.first;save();preview(temp.id,true)">'+I('arrows-right-left')+(db.first?'אירובי קודם':'כוח קודם')+'</button>':''}</div>
 ${!coreIDs.includes(id)&&template('p').some(x=>!temp.steps.some(y=>y.k===x.k))?'<button class="addCore" onclick="bonus()">'+I('plus')+'סיום עם בטן · עד 6 דק׳</button>':temp.bonus?'<button class="soft" onclick="undoBonus()">הסרת תוספת הבטן</button>':''}
 <div>${rows}</div><p class="tip">${coreIDs.includes(id)?'התחל בתנועה קלה וחימום אם זה האימון הראשון שלך היום. נשום ברציפות וקצר את הסט אם הגב מתחיל להתקשת.':'פתח בחימום קל של 5–10 דקות. בתרגילי כוח בחר משקל שיישארו לך איתו כשתי חזרות טובות בסוף כל סט.'} עצור אם מופיע כאב חד.</p>`,`<button class="btn wide" onclick="start()">${play}התחלת אימון</button>`)
}
function previewStep(k){let back=()=>preview(temp.id,true);if(moves[k])detail(k,back);else popup(cardio[k][0],'<p>'+cardio[k][3]+'</p>','',back)}
function variants(place){popup(place==='gym'?'אימונים בחדר הכושר':'אימונים בבית ובחוץ','<div>'+[...(place==='gym'?'nabgcs':'epomkdit')].map(id=>`<button class="entry" onclick="preview('${id}')">${sq(plans[id][1])}<span class="grow">${plans[id][0]}<small>${plans[id][2]} דקות · ${plans[id][3]}</small></span>${play}</button>`).join('')+'</div>','',()=>preview(temp.id,true))}
function editPlan(){if(temp.bonus){temp.steps=temp.steps.filter(x=>!temp.bonus.includes(x.k));delete temp.bonus}
 popup('התאמת האימון',`<p class="sub">אפשר להוסיף ולהסיר תחנות ולבחור מספר סטים. השינויים יישמרו לאימון הזה בלבד.</p><div>${temp.steps.map(({k,n},i)=>`<div class="entry">${thumb(k)}<span class="grow"><b>${(moves[k]||cardio[k])[0]}</b><small>${moves[k]?.[2]||'אירובי'}</small></span>${moves[k]?`<select aria-label="מספר סטים" style="width:70px" onchange="temp.steps[${i}].n=+this.value">${options({1:['1'],2:['2'],3:['3'],4:['4'],5:['5']},n)}</select>`:''}<button aria-label="הסרת תחנה" class="icon" onclick="temp.steps.splice(${i},1);editPlan()">${I('trash')}</button></div>`).join('')}</div><div class="row"><select id="addition" aria-label="תרגיל נוסף">${options(Object.fromEntries(Object.entries({...moves,...cardio}).filter(([k])=>!temp.steps.some(x=>x.k===k))))}</select><button class="soft" onclick="addStep()">${I('plus')}הוספה</button></div><button class="text" onclick="temp.steps=template(temp.id);editPlan()">שחזור האימון המקורי</button>`,`<button class="btn wide" ${temp.steps.length?'':'disabled'} onclick="applyEdit()">שמירה וחזרה לאימון</button>`,()=>preview(temp.id))
}
function addStep(){let k=$('#addition').value;if(k){temp.steps.push({k,n:cardio[k]?1:2});editPlan();modal.scrollTop=modal.scrollHeight}}
function applyEdit(){if(JSON.stringify(temp.steps)===JSON.stringify(template(temp.id)))delete db.custom[temp.id];else db.custom[temp.id]=temp.steps;save();preview(temp.id,true)}
function priorData(k){return db.history.flatMap(h=>h.logs.filter(x=>x.k===k).map(x=>({...x,date:h.date})))}
function prior(k){let a=priorData(k);if(!a.length)return '';let rows=a.filter(x=>x.date===a[0].date),hits=db.history.filter(h=>!h.partial&&h.logs.some(l=>l.k===k)).slice(0,2),ready=!timed(k)&&hits.length===2&&hits.every(h=>h.logs.filter(l=>l.k===k).every(l=>l.v>=moves[k][3]&&l.kg===a[0].kg));return `<p class="sub">בפעם הקודמת (${dt(new Date(a[0].date+'T12:00'))}) · ${rows.map(x=>x.v+(x.kg?' × '+x.kg+' ק״ג':' '+repUnit(k))).join(' / ')}</p>${ready?'<div class="tip">הגעת ליעד החזרות בשני אימונים. אם נשארו לך עוד שתי חזרות בטכניקה טובה, נסה להוסיף חזרה אחת או להעלות מעט את המשקל.</div>':''}`}
function start(){
 if(db.active){popup('כבר יש אימון פתוח','<p>אפשר להמשיך מאיפה שעצרת. כדי להתחיל אימון חדש, סיים את האימון הפתוח או מחק אותו.</p>','<button class="btn wide" onclick="go(4)">חזרה לאימון</button>');return}
 db.active={id:temp.id,steps:temp.bonus?[...ordered(temp.steps.filter(x=>!temp.bonus.includes(x.k))),...temp.steps.filter(x=>temp.bonus.includes(x.k))]:ordered(temp.steps),bonus:temp.bonus||[],i:0,logs:[],since:Date.now(),elapsed:0,restEnd:0,restLeft:0,skips:0,paused:false,draft:null};save();go(4)
}
const elapsed=a=>a.elapsed+(a.paused?0:Date.now()-a.since),remaining=a=>a.paused?a.restLeft:Math.max(0,a.restEnd-Date.now()),clock=t=>[Math.floor(t/60000),Math.floor(t/1000)%60].map(v=>String(v).padStart(2,'0')).join(':');
function pause(){let a=db.active;if(a.paused){a.since=Date.now();a.restEnd=a.restLeft?Date.now()+a.restLeft:0;a.restLeft=0;a.paused=false}else{a.elapsed=elapsed(a);a.restLeft=remaining(a);a.paused=true}save();session()}
function adjust(s){let a=db.active;a.restEnd=s?Date.now()+Math.max(0,remaining(a)+s*1000):0;save();session()}
function session(){
 let a=db.active;if(!a)return go(0);
 let step=a.steps[a.i],p=plans[a.id],top=`<div class="row"><button class="text" onclick="exitSession()">${I('x-mark')}יציאה</button><b>${p[0]}</b><button dir="ltr" aria-label="השהיה או המשך" class="line" onclick="pause()"><span id="total">${clock(elapsed(a))}</span> ${a.paused?play:I('pause')}</button></div><div class="bar"><div style="width:${100*(a.i+(step?a.logs.filter(l=>l.k===step.k).length/step.n:0))/a.steps.length}%"></div></div>`;
 let body='';
 if(!step){saveFinish();return}
 let {k,n}=step,m=moves[k],c=cardio[k],logs=a.logs.filter(l=>l.k===k),j=logs.length+1,last=logs.at(-1)||priorData(k)[0],title=(m||c)[0];
 if(a.paused)body='<div class="rest stack"><h2>האימון מושהה</h2><button class="btn" onclick="pause()">המשך אימון</button></div>';
 else if(remaining(a)>0)body=`<div class="rest stack"><h3>זמן מנוחה</h3><b dir="ltr" class="timer" id="restclock">${clock(remaining(a)+999)}</b><div class="line"><button class="round white" aria-label="פחות 15 שניות" dir="ltr" onclick="adjust(-15)">−15</button><button class="round white" aria-label="עוד 15 שניות" dir="ltr" onclick="adjust(15)">+15</button></div><p>בהמשך · ${title} ${m?'· סט '+j+' מתוך '+n:''}</p><button class="btn" onclick="adjust(0)">סיום מנוחה</button></div>`;
 else body=`<div class="row"><span class="sub">תחנה ${a.i+1} מתוך ${a.steps.length}</span>${m?`<b class="good">סט ${j} מתוך ${n}</b>`:'<b class="good">אירובי</b>'}</div><h2>${title}</h2>
 ${m?demo(k)+`<p>${m[4]}</p><small>${m[5]}</small>${prior(k)}`:`<p class="tip">${c[3]}</p>`}
 <form id="log" class="stack" onsubmit="record(event)">${timed(k)?holdPanel(k,a):`<div class="logging"><label>${m?repUnit(k):'ביצוע בפועל ('+c[1]+')'}<input dir="ltr" id="v" type="number" required inputmode="${m?'numeric':'decimal'}" min="${m?1:.01}" max="${m?500:100000}" step="${m?1:'any'}" oninput="draft()" value="${a.draft?.v??(m?(logs.at(-1)?.v||m[3]):c[2])}"></label>${m&&m[2]!=='ללא ציוד'?`<label>משקל בק״ג<input id="kg" dir="ltr" inputmode="decimal" type="number" min="0" max="600" step="any" placeholder="ללא" oninput="draft()" value="${a.draft?.kg??(last?.kg||'')}"></label>`:`<div class="stack"><b>יעד</b><span>${dose(step)}</span></div>`}</div>
 ${m&&m[2]!=='ללא ציוד'?'<small>בזוג משקולות רשום משקל של משקולת אחת. במשקל גוף השאר ריק.</small>':''}`}
 <div class="actions"><button class="btn wide" type="submit">${check}${m?'סיימתי סט':'סיימתי את התחנה'}</button><button class="soft" type="button" onclick="skip()">דילוג</button></div></form>`;
 main.innerHTML='<div class="session">'+top+'<div class="panel stack">'+body+'</div></div>';updateHold()
}
function draft(){db.active.draft={v:$('#v').value,kg:$('#kg')?.value||''};save()}
function record(e){
 e.preventDefault();let a=db.active,{k,n}=a.steps[a.i];if(timed(k)&&a.hold&&a.hold.end>elapsed(a)){$('#v').value=Math.max(1,+$('#v').value-Math.ceil((a.hold.end-elapsed(a))/1000))}a.hold=null;a.logs.push({k,v:+$('#v').value,kg:+($('#kg')?.value||0)});a.draft=null;
 if(a.logs.filter(l=>l.k===k).length===n)a.i++;
 if(a.i>=a.steps.length){saveFinish();return}
 let sec=coreIDs.includes(a.id)||a.bonus?.includes(k)?(a.id==='r'?45:30):db.rest;a.restEnd=moves[k]?Date.now()+sec*1000:0;save();session();scrollTo(0,0)
}
function skip(){let a=db.active;if(a.i===a.steps.length-1&&!a.logs.length){exitSession();return}popup('דילוג על התחנה','<p>הסטים שכבר רשמת יישמרו. יתר התחנה תסומן כדילוג.</p>',`<button class="btn wide" onclick="modal.close();db.active.i++;db.active.skips++;db.active.hold=null;db.active.draft=null;save();session();scrollTo(0,0)">דילוג על יתר התחנה</button>`)}
function exitSession(){let a=db.active;if(!a.paused)pause();popup('עצרת את האימון',`<p>מספר הביצועים שנשמרו · ${a.logs.length}. השעון מושהה.</p><button class="soft" onclick="go(0)">שמירה להמשך</button>${a.logs.length?'<button class="btn" onclick="saveFinish(true)">סיום ושמירת אימון חלקי</button>':''}<button class="danger" onclick="discard()">מחיקת האימון הנוכחי</button>`,'<button class="btn wide" onclick="modal.close();pause()">חזרה לאימון</button>')}
function discard(){popup('מחיקת האימון?', '<p>הביצועים באימון הפתוח יימחקו. האימונים הקודמים יישארו ביומן.</p>','<button class="danger wide" onclick="db.active=null;save();go(0)">מחיקת האימון</button>')}
function saveFinish(partial=false){
 let a=db.active;if(!a)return;let item={id:a.id,date:iso(new Date),logs:a.logs,minutes:Math.max(1,Math.round(elapsed(a)/60000)),partial:partial||a.skips>0};
 db.history.unshift(item);db.active=null;save();go(3);
 popup(item.partial?'האימון החלקי נשמר':`כל הכבוד, ${userLabel()}!`,`<p>${plans[item.id][0]} · מספר הביצועים ביומן · ${item.logs.length}</p><label>משך האימון בדקות<input type="number" id="duration" min="1" max="1440" value="${item.minutes}"></label><small>אפשר לעדכן את משך האימון בפועל אם לא הפעלת את השעון בזמן.</small>`,`<button class="btn wide" onclick="changeDuration()">סיום</button>`)
}
function changeDuration(){let e=$('#duration');if(!e.value||!e.reportValidity())return;db.history[0].minutes=+e.value;save();modal.close();render()}
setInterval(()=>{let a=db.active;if(tab===4&&a&&!a.paused){if($('#total'))$('#total').textContent=clock(elapsed(a));if($('#restclock')){if(remaining(a)<=0){a.restEnd=0;save();session()}else $('#restclock').textContent=clock(remaining(a)+999)}}},350)

function progress(){
 let hist=db.history,w=hist.filter(x=>x.date>=iso(at(-6))&&x.date<=iso(at(0))),minutes=w.reduce((s,x)=>s+x.minutes,0),sets=w.flatMap(x=>x.logs).filter(l=>moves[l.k]).length,weights=db.weights;
 let weight=weights[0],diff=weights.length>1?(weight.kg-weights[1].kg).toFixed(1):null;
 return `<div class="narrow"><div class="heading"><h1>ההתקדמות שלי</h1>${hist.length||weights.length?'<button class="text" onclick="exportLog()">'+I('arrow-down-tray')+'ייצוא יומן</button>':''}</div><h3 style="margin-bottom:14px">7 הימים האחרונים</h3><div class="stats">${[[w.filter(x=>!x.partial).length,'אימונים מלאים'],[minutes,'דקות אימון'],[sets,'סטים בכוח']].map(([v,k])=>'<div class="panel"><b>'+v+'</b><small>'+k+'</small></div>').join('')}</div>
 <div class="titleline"><h2>מעקב משקל</h2><button class="text" onclick="weigh()">${I('plus')}הוספת מדידה</button></div>
 <div class="panel">${weight?`<div class="row"><h3>${weight.kg} ק״ג</h3><small>${dt(new Date(weight.date+'T12:00'))}</small></div>${diff!==null?`<p>שינוי מהמדידה הקודמת · <bdi>${diff>0?'+':''}${diff}</bdi> ק״ג</p>`:''}<button class="text" onclick="measurements()">לכל המדידות</button>`:'<p class="sub">אפשר לתעד משקל מדי שבוע בתנאים דומים ולעקוב אחרי המגמה.</p>'}</div>
 <div class="titleline"><h2>יומן אימונים</h2></div><div class="panel">${hist.length?hist.map((h,i)=>`<button class="entry" onclick="logInfo(${i})">${sq(plans[h.id][1])}<span class="grow"><b>${plans[h.id][0]}${h.partial?' · חלקי':''}</b><small>${dt(new Date(h.date+'T12:00'))} · ${h.minutes} דק׳</small></span>${I('book-open')}</button>`).join(''):'<div class="blank"><h3>האימון הראשון שלך מחכה</h3><p>כשתסיים אימון יופיעו כאן הסטים, המשקלים והמרחקים שביצעת.</p><button class="btn" onclick="go(1)">בחירת אימון</button></div>'}</div></div>`
}
function weigh(){let w=db.weights.find(x=>x.date===iso(at(0)));popup('מדידה להיום',`<label>משקל בק״ג<input dir="ltr" type="number" id="mass" value="${w?.kg||''}" step=".1" min="20" max="400" inputmode="decimal" required></label><small>נשמרת מדידה אחת ליום בדפדפן הזה.</small>`,`<button class="btn wide" onclick="saveMass()">שמירת מדידה</button>`)}
function saveMass(){let e=$('#mass');if(!e.reportValidity())return;let date=iso(at(0));db.weights=[{date,kg:+e.value},...db.weights.filter(x=>x.date!==date)];save();modal.close();render()}
function measurements(){popup('המדידות שלי',db.weights.map((w,i)=>`<div class="row"><b>${w.kg} ק״ג</b><span>${w.date}</span><button aria-label="מחיקת מדידה" class="icon" onclick="removeLog('weights',${i})">${I('trash')}</button></div>`).join(''))}
function logInfo(i){let h=db.history[i],groups=[...new Set(h.logs.map(l=>l.k))];popup(plans[h.id][0],`<b>${h.date} · ${h.minutes} דק׳</b>`+groups.map(k=>`<div class="entry">${thumb(k)}<span><b>${(moves[k]||cardio[k])[0]}</b><small>${h.logs.filter(l=>l.k===k).map(l=>l.v+' '+(cardio[k]?.[1]||repUnit(k))+(l.kg?' × '+l.kg+' ק״ג':'')).join(' / ')}</small></span></div>`).join(''),`<button class="danger wide" onclick="removeLog('history',${i})">מחיקת האימון</button>`)}
function removeLog(key,i){popup('מחיקת הרשומה?', 'הרשומה תימחק מהיומן שלך.',`<button class="danger wide" onclick="db.${key}.splice(${i},1);save();modal.close();render()">אישור מחיקה</button>`)}
function exportLog(){
 let rows=[['תאריך','אימון','משך בדקות','תרגיל','כמות','יחידה','משקל בק״ג','מצב']];
 for(let h of db.history)h.logs.forEach((l,i)=>rows.push([h.date,plans[h.id][0],i?'':h.minutes,(moves[l.k]||cardio[l.k])[0],l.v,cardio[l.k]?.[1]||repUnit(l.k),l.kg||'',h.partial?'חלקי':'מלא']));
 for(let w of db.weights)rows.push([w.date,'משקל גוף','','','','',w.kg,'']);
 let link=document.createElement('a');link.download='קרנף-'+iso(at(0))+'.csv';link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
let renderedDate=iso(at(0));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&renderedDate!==iso(at(0))){renderedDate=iso(at(0));if(tab!==4&&!modal.open)render()}});
launch();


function corePage(){
 let list=absGroup[filter]||absIDs
 return `<div class="coreHero"><div><h1>בטן וליבה</h1><p>12 תרגילים על מזרן, בלי ציוד מיוחד</p><button class="btn" onclick="preview('p')">${play}אימון של 6 דקות</button></div></div>
 <div class="titleline"><h2>כמה זמן יש לך?</h2><button class="text" onclick="schedule()">${I('calendar-days')}תכנון שבועי</button></div>
 <div class="corePlans">${coreIDs.map((id,i)=>{let p=plans[id];return `<div class="corePlan mode${i}"><button onclick="preview('${id}')"><span class="minutes">${p[2]}<small>דקות</small></span><span class="grow"><h3>${p[0]}</h3><small>${p[3]} · ${(db.custom[id]||template(id)).length} תרגילים</small></span><span class="round">${play}</span></button></div>`}).join('')}</div>
 <div class="titleline"><h2>תרגילי בטן וליבה</h2><span class="sub">${list.length} תרגילים</span></div>
 <div class="chips">${Object.keys(absGroup).map(x=>`<button class="chip ${x===filter?'active':''}" onclick="filter='${x}';render()">${x}</button>`).join('')}</div>
 <div class="library">${list.map(moveCard).join('')}</div><button class="text note" onclick="guide()">${I('information-circle')}הנחיות ומקורות</button>`
}
function holdPanel(k,a){
 return `<div class="hold"><label>שניות<input dir="ltr" id="v" type="number" required min="1" max="300" inputmode="numeric" oninput="db.active.hold=null;draft();updateHold()" value="${a.draft?.v??moves[k][3]}"></label><div class="count"><b dir="ltr" class="timer" id="count">00:00</b><button id="startHold" class="soft" type="button" onclick="holdClick()">התחל ספירה</button></div></div><small>אפשר לשנות את הזמן לפני ההתחלה. בסיום אשר את מספר השניות שביצעת בפועל.</small>`
}
function holdClick(){
 let a=db.active,inp=$('#v');if(!inp.reportValidity())return
 if(a.hold&&a.hold.end>elapsed(a)){a.hold=null;save();updateHold();return}
 draft();a.hold={end:elapsed(a)+1000*(+inp.value)};save();updateHold()
}
function updateHold(){
 let a=db.active,btn=$('#startHold'),inp=$('#v');if(!btn||!a||tab!==4)return;
 let left=a.hold?Math.max(0,a.hold.end-elapsed(a)):(+inp.value*1000||0),on=a.hold&&left>0
 $('#count').textContent=clock(Math.ceil(left/1000)*1000)
 btn.textContent=on?'איפוס':a.hold?'ספירה חוזרת':'התחל ספירה'
 inp.readOnly=!!on
 if(a.hold&&!on&&!a.hold.done){a.hold.done=true;save();toast('הזמן נגמר! אפשר לנוח ולשמור את הסט.')}
}
setInterval(updateHold,250)
function bonus(){
 let base=temp.steps,extras=template('p').filter(x=>!base.some(y=>y.k===x.k))
 if(!extras.length)return
 temp.steps=[...base,...extras];temp.bonus=extras.map(x=>x.k);preview(temp.id,true)
}
function undoBonus(){temp.steps=temp.steps.filter(x=>!temp.bonus.includes(x.k));delete temp.bonus;preview(temp.id,true)}

