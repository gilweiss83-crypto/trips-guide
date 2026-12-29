const $=s=>document.querySelector(s),main=$('main'),pop=$('#pop'),key='miaolab27';
let state={hit:{},miss:{},saved:{},last:null,sound:true,best:null},canStore=true;
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{canStore=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{canStore=false}}
const ids=r=>bank.filter(q=>q.r===r).map(q=>q.id),count=r=>ids(r).filter(id=>state.hit[id]).length,errors=()=>Object.keys(state.miss).map(Number),score=()=>Object.keys(state.hit).length*10;
let ac,run=null,order=[],picked=[],locked=false,current,simOn=false;
function beep(good=1){if(!state.sound)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=good?'sine':'triangle';o.frequency.setValueAtTime(good?430:240,t);o.frequency.exponentialRampToValueAtTime(good?good===2?1280:620:115,t+.15);g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+.27);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+.28)}catch{}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let light=false;
try{light=localStorage.getItem('lab7-mode')==='light'}catch{}
function changeTheme(){light=!light;try{localStorage.setItem('lab7-mode',light?'light':'dark')}catch{}topbar();$('#theme').focus({preventScroll:true})}
function topbar(){
document.body.dataset.mode=light?'day':'night';

$('header').innerHTML=`<button class="brand" onclick="home()" aria-label="מסך הבית"><svg viewBox="0 0 50 50" width="40" height="40" fill="none" stroke="#51f9ed" stroke-width="2.6"><ellipse cx="25" cy="25" rx="23" ry="9" transform="rotate(40 25 25)"/><ellipse cx="25" cy="25" rx="23" ry="9" transform="rotate(-40 25 25)"/><ellipse cx="25" cy="25" rx="9" ry="23"/><circle cx="25" cy="25" r="4" fill="#d2ff34" stroke="none"/></svg><span dir="ltr">LAB<span>07</span></span></button><div class="tools"><button id="theme" class="round" onclick="changeTheme()" title="${light?'מצב כהה':'מצב בהיר'}" aria-label="${light?'מצב כהה':'מצב בהיר'}">${light?'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"/></svg>':'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"/></svg>'}</button><span class="xp" dir="ltr">${icon('bolt')} ${score()} XP</span><button class="round" aria-label="${state.sound?'כיבוי צלילים':'הפעלת צלילים'}" onclick="state.sound=!state.sound;save();beep();topbar()">${icon(state.sound?'sound':'mute')}</button><button class="round" title="איך משחקים?" aria-label="איך משחקים" onclick="help()">?</button>${run?'<button class="round" aria-label="חזרה לבית" onclick="home()">'+icon('home')+'</button>':''}</div>`}
function btn(text,fn,ic='',cls='minor'){return `<button class="${cls}" onclick="${fn}">${ic?icon(ic):''}${text}</button>`}
function modal(title,body){pop.innerHTML='<div class="row"><h2>'+title+'</h2><button class="round" aria-label="סגירה" onclick="pop.close()">'+icon('x')+'</button></div>'+body;pop.showModal();pop.scrollTop=0}
function help(){modal('איך משחקים?',`<p>נעמה, אני פרופסור מיאו! בואי נפעיל את שש המערכות של המעבדה. בכל חדר מחכות עשר משימות. אפשר להתחיל מכל חדר.</p><p>על כל שאלה מקבלים 10 נקודות בפעם הראשונה שפותרים אותה נכון. גם אם טעית, תוכלי לחזור אליה בתיקון טעויות ולקבל את הנקודות. כשתפתרי את כל השאלות בחדר, יידלק הכוכב שלו.</p><p>במבחן המדומה תקבלי 12 שאלות בלי רמזים. ההסברים ייפתחו בסוף. שאלות הבונוס על צפיפות לא נכללות בציון.</p><p>כל ניסויי האש והגזים הם הדמיות בלבד. אין לבצע אותם בבית.</p><p>${canStore?'ההתקדמות נשמרת בדפדפן הזה.':'שמירת ההתקדמות חסומה בדפדפן הזה.'}</p><strong>יום ראשון, 3.1.2027 • זכרי להביא מחשבון!</strong>`)}
function journal(){modal('מחברת המעבדה',rooms.slice(0,6).map((r,i)=>`<details ${i===0?'open':''}><summary>${r} · עמ׳ <bdi>${books[i]}</bdi></summary><p>${notes[i]}</p></details>`).join('')+'<p>למבחן ביום ראשון, 3.1.2027, הביאי מחשבון.</p><details><summary>מקורות לבדיקה נוספת</summary><p><a href="https://www.nist.gov/pml/owm/si-units-volume" target="_blank" rel="noopener">יחידות נפח · NIST</a><br><a href="https://www.nasa.gov/aeronautics/aeronautics-stem/bga/air-properties-definitions/" target="_blank" rel="noopener">הרכב האוויר · NASA</a><br><a href="https://edu.rsc.org/in-search-of-more-solutions/which-gas-is-which/593.article" target="_blank" rel="noopener">זיהוי גזים · RSC</a></p></details>')}
function home(){
run=null;locked=false;topbar();document.body.className='home';let n=rooms.slice(0,6).reduce((a,_,i)=>a+count(i),0),r=rooms.findIndex((_,i)=>i<6&&count(i)<10),resume=state.saved[state.last];
main.innerHTML=`<section class="splash"><div class="scene">${[0,1,2,3,4,5,6].map(i=>'<i style="--j:'+i+'"></i>').join('')}</div><div class="title"><div class="eyebrow">מדעים &nbsp; / &nbsp; כיתה ז׳</div><h1>המעבדה<br><span>של נעמה</span></h1><p>פרופסור מיאו צריך אותך!<br>הפעילי את כל שש מערכות המעבדה.</p>${btn(resume?'המשיכי במשימה':r<0?'למבחן המדומה':'התחילי לשחק',resume?'start('+state.last+')':r<0?'exam()':'start('+r+')','play','primary')}<a class="quick" href="quick.html"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"/></svg>אתגר בזק · 3 שאלות</a><div class="shortcuts">${btn('מבחן מדומה','exam()','exam','link')}${btn('מחברת','journal()','book','link')}${btn('טעויות ('+errors().length+')','review()','redo','link')}</div></div></section>
<section class="map"><div class="row"><h2>חדרי המעבדה</h2><div class="progress"><span>${n} מתוך 60</span><meter aria-label="התקדמות במסלול" min="0" max="60" value="${n}"></meter></div></div>
<div class="rooms">${rooms.slice(0,6).map((name,i)=>`<button class="room" style="--c:${colors[i]}" onclick="start(${i})">${badge(i)}<span>${name}</span><small>${count(i)==10?icon('star')+' הושלם':state.saved[i]?'להמשך · '+count(i)+'/10':count(i)+' מתוך 10'}</small></button>`).join('')}</div>
<div class="row foot">${btn(state.balanced?"אתגר המאזניים ✓":"אתגר המאזניים","balance()","bolt","link")}${btn('בונוס צפיפות · מחוץ למבחן','start(6)','star','link')}<span>${state.best!==null?'שיא במבחן '+state.best+'%':'3.1.2027 · זכרי להביא מחשבון'}</span></div>${canStore?'':'<p>השמירה בדפדפן הזה חסומה.</p>'}</section>`;window.scrollTo(0,0)}
function exam(){modal('מבחן מדומה','<p>12 שאלות, שתיים מכל חדר. תוכלי להיעזר במחשבון. בסוף תראי ציון, פתרונות והסברים. יציאה באמצע מסיימת את הניסיון ללא ציון.</p>'+btn('מתחילים','pop.close();start(7)','play','primary'))}
function review(){if(!errors().length)return modal('תיקון טעויות','<p>אין כרגע שאלות לתיקון. כל שאלה שתטעי בה תופיע כאן עד שתפתרי אותה נכון.</p>');start(8)}
function start(mode,fresh=false){
beep();let seq=mode===7?shuffle(rooms.slice(0,6).flatMap((_,i)=>shuffle(ids(i)).slice(0,2))):mode===8?shuffle(errors()):ids(mode);
run=(!fresh&&mode<7&&state.saved[mode])||{mode,seq,results:[],streak:0};document.body.className='game';render()}
function persist(){if(run.mode<7){state.saved[run.mode]=run;state.last=run.mode}save()}
function render(){
let {mode,seq,results}=run;if(results.length===seq.length)return end();
locked=false;simOn=false;current=bank[seq[results.length]];let q=current,mc=q.kind==='mc',num=q.kind==='num';
order=shuffle(q.ans.map((_,i)=>i));picked=[];if(!mc&&!num&&order.every((v,i)=>v===i))order.reverse();persist();topbar();
let title=mode===7?'מבחן מדומה':mode===8?'תיקון טעויות':rooms[mode];
main.innerHTML=`<section class="panel" style="--c:${colors[q.r]}"><div class="row"><div class="roomtitle">${badge(q.r)}<h2>${title}</h2></div><b>משימה ${results.length+1} מתוך ${seq.length}</b></div><div class="track">${seq.map((_,i)=>'<i class="'+(i<results.length?mode===7||results[i].ok?'won':'lost':i===results.length?'here':'')+'"></i>').join('')}</div>
<div class="task"><aside><div id="illustration">${graphic(q)}</div><div class="meta">${mode===7?rooms[q.r]:run.streak>1?'רצף של '+run.streak+' תשובות נכונות!':'פרופסור מיאו'}<br><small>עמ׳ <bdi>${q.ref}</bdi></small></div>${mode===7?'':'<details class="notecard"><summary>פנקס המעבדה</summary><p>'+notes[q.r]+'</p></details>'}</aside>
<article><h2 tabindex="-1" id="prompt">${q.prompt}</h2><div id="answers">
${mc?order.map((v,i)=>`<button class="opt" data-i="${v}" onclick="answer(${v})"><b>${'אבגד'[i]}</b><span>${q.ans[v]}</span></button>`).join(''):num?`<form onsubmit="event.preventDefault();numeric()"><label class="field"><input type="text" dir="ltr" inputmode="decimal" autocomplete="off" aria-label="תשובה במספרים" placeholder="?" maxlength="14"><strong>${q.ans[1]}</strong></label><small id="validation" role="alert"></small><button class="primary">${mode===7?'אישור':'בדיקה'}</button></form>`:'<div id="sorting"></div>'}</div>
<div id="feedback" aria-live="polite">${mode===7?'':btn('רמז ממיאו','hint()','hint','link')}</div></article></div></section>`;
if(q.kind==='sort')sortUI();window.scrollTo(0,0);$('#prompt').focus({preventScroll:true})}
function simulate(on){simOn=on;beep();$('#illustration').innerHTML=graphic(current,on)}
function hint(){let q=current;$('#feedback').innerHTML='<div class="tip">'+icon('hint')+' '+(q.hint||notes[q.r])+'</div>'}
function sortUI(){let a=current.ans;$('#sorting').innerHTML='<div class="guide">לחצי לפי הסדר. לחיצה חוזרת מבטלת בחירה.</div><div class="pieces">'+order.map(v=>`<button aria-pressed="${picked.includes(v)}" class="piece ${picked.includes(v)?'chosen':''}" onclick="pick(${v})"><b>${picked.includes(v)?picked.indexOf(v)+1:'+'}</b>${a[v]}</button>`).join('')+'</div><button class="primary" onclick="answer(picked)" '+(picked.length===a.length?'':'disabled')+'>'+(run.mode===7?'אישור':'בדיקת הסדר')+'</button>'}
function pick(v){if(locked)return;if(picked.includes(v))picked=picked.filter(i=>i!==v);else picked.push(v);sortUI();beep()}
function numeric(){let s=$('input').value.trim();if(/^\d{1,3}(,\d{3})+$/.test(s)&&Math.abs(Number(s.replaceAll(',',''))-current.ans[0])<1e-8)s=s.replaceAll(',','');s=s.replace(',','.');if(!/^(?:\d+\.?\d*|\.\d+)$/.test(s)){$('#validation').textContent='כתבי מספר בלבד, למשל 2.5';return}answer(Number(s))}
function correct(q,v){return q.kind==='num'?Math.abs(v-q.ans[0])<1e-8:q.kind==='mc'?v===0:v.length===q.ans.length&&v.every(i=>i>=0&&i<v.length)&&new Set(v).size===v.length&&v.every((n,i)=>n===i||(q.id===8&&n>=4&&i>=4))}
function fmt(t){return t.replace(/⟦(.*?)⟧/g,'<bdi dir="ltr">$1</bdi>')}
function desc(q,v){return q.kind==='mc'?q.ans[v]:q.kind==='num'?'<bdi>'+v+'</bdi> '+q.ans[1]:v.map((i,j)=>'<span class="term">'+(j+1)+'. '+q.ans[i]+'</span>').join(' ')}
function solution(q){return desc(q,q.kind==='mc'?0:q.kind==='num'?q.ans[0]:q.ans.map((_,i)=>i))}
function mark({id,ok}){if(ok){state.hit[id]=1;delete state.miss[id]}else state.miss[id]=1}
function answer(v){
if(locked)return;locked=true;let q=current,ok=correct(q,v),res={id:q.id,ok,v};run.results.push(res);run.streak=ok?run.streak+1:0;
if(run.mode===7){beep();return render()}
let gain=ok&&!state.hit[q.id];mark(res);persist();topbar();beep(ok?2:0);if(ok)confetti(12);
document.querySelectorAll('#answers button,#answers input').forEach(b=>{b.disabled=true;if(b.dataset.i==='0')b.classList.add('yes');else if(+b.dataset.i===v)b.classList.add('no')});
let tile=document.querySelectorAll('.track i')[run.results.length-1];tile.className=ok?'won':'lost';
let done=run.results.length===run.seq.length;
$('#feedback').innerHTML=`<div class="reply ${ok?'right':'wrong'}"><div class="avatar"></div><div><strong>${ok?(run.streak>=3?'איזה רצף, נעמה!':'מיאו־לה! תשובה נכונה')+(gain?' <bdi>+10 XP</bdi>':''):'כמעט! בואי נבדוק יחד'}</strong>${ok?'':'<p>התשובה הנכונה היא <b>'+solution(q)+'</b></p>'}<p>${fmt(q.why)}</p></div></div>${btn(done?'לסיכום':'המשימה הבאה','render()','play','primary')}`;
let f=$('#feedback .primary');f.focus({preventScroll:true});if(f.getBoundingClientRect().bottom>innerHeight-15)f.scrollIntoView({block:'end',behavior:'smooth'})}
function end(){
let {mode,seq,results}=run,n=results.filter(x=>x.ok).length,p=Math.round(100*n/seq.length),perfect=n===seq.length;
if(mode===7){results.forEach(mark);state.best=Math.max(state.best||0,p)}
if(mode<7){delete state.saved[mode];if(state.last===mode)state.last=null}save();topbar();beep(2);if(p>=70)confetti(54);
let wrong=results.filter(x=>!x.ok);
main.innerHTML=`<section class="panel finish"><div class="avatar"></div><h1>${perfect?'מושלם, נעמה!':mode===7?'סיימת את המבחן!':'המשימה הושלמה!'}</h1><h2>${n} מתוך ${seq.length} נכונות · ${p}%</h2><p>${perfect?'פרופסור מיאו מצדיע לך!': 'כל טעות היא הזדמנות לניסוי נוסף. פתחי את הפתרונות למטה או נסי שוב.'}</p><div class="actions">${wrong.length?btn('תיקון הסבב','retry()','redo','primary'):mode<5?btn('לחדר הבא','start('+(mode+1)+')','play','primary'):btn('מבחן מדומה','exam()','exam','primary')}${btn('חדרי המעבדה','home()','home')}${mode<7?btn('סיבוב נוסף','start('+mode+',true)','redo'):''}</div><h3>פתרונות והסברים</h3>${results.map(x=>{let q=bank[x.id];return `<details><summary class="${x.ok?'right':'wrong'}">${x.ok?'✓':'✕'} ${q.prompt}</summary><p>ענית <b>${desc(q,x.v)}</b></p>${x.ok?'':'<p>התשובה הנכונה היא <b>'+solution(q)+'</b></p>'}<p>${fmt(q.why)}</p></details>`}).join('')}</section>`;window.scrollTo(0,0)}
function retry(){let seq=run.results.filter(x=>!x.ok).map(x=>x.id);run={mode:8,seq,results:[],streak:0};render()}
function confetti(n){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<n;i++){let a=document.createElement('i');a.className='bit';a.style.cssText='left:'+Math.random()*98+'%;background:'+colors[i%6]+';animation-delay:'+Math.random()*.5+'s';document.body.append(a);setTimeout(()=>a.remove(),2000)}}
home()

let level=0,weights=[];
const puzzles=[
['רובוט שמסתו 0.35 ק״ג',350,[200,100,50,20,10]],
['שקית חמוצים שמסתה 725 גרם',725,[500,200,100,50,20,10,5]],
['ארגז שמסתו 1 ק״ג ו־80 גרם',1080,[500,500,200,100,50,20,10,5]]
];
function balance(i=0){level=i;weights=[];if(!pop.open)modal('אתגר המאזניים','<div id="balance"></div>');drawScale()}
function weigh(j){weights.includes(j)?weights.splice(weights.indexOf(j),1):weights.push(j);beep();drawScale()}
function drawScale(){
let [name,target,blocks]=puzzles[level],value=weights.reduce((sum,i)=>sum+blocks[i],0),delta=value-target,a=Math.sign(delta)*(4+Math.min(Math.abs(delta)/target,1)*9);
let shape=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}"/>`;
let img=`<svg class="scaleGame" viewBox="0 0 340 143" aria-label="מאזני כפות" role="img">${shape(158,73,24,62,'#868be9')}${shape(117,130,106,10,'#adbcff')}<g style="transform:rotate(${a}deg);transform-origin:170px 85px;transition:transform .4s">${shape(53,81,234,8,'#91b2ff')}${[64,276].map((x,i)=>`<g style="transform:rotate(${-a}deg);transform-origin:${x}px 85px;transition:transform .4s">${shape(x-49,77,98,10,'#ffda57')}${i?weights.map((v,j)=>shape(x-40+j%4*20,54-Math.floor(j/4)*23,18,21,colors[v%6])).join(''):shape(x-32,29,64,46,'#44ece1')+shape(x-20,41,40,16,'#152146')+shape(x-15,44,6,10,'#cff83f')+shape(x+9,44,6,10,'#cff83f')}</g>`).join('')}</g><circle cx="170" cy="85" r="10" fill="#c6ff39"/></svg>`;
$('#balance').innerHTML=`<p>סבב ${level+1} מתוך 3 · על הכף השמאלית ${name}. בחרי אבנים בגרמים לכף הימנית. לחיצה חוזרת מסירה אבן.</p>${img}<div class="pieces">${blocks.map((n,j)=>'<button class="piece '+(weights.includes(j)?'chosen':'')+'" aria-pressed="'+weights.includes(j)+'" onclick="weigh('+j+')">'+(weights.includes(j)?'✓ ':'')+n+'</button>').join('')}</div><b aria-live="polite">${delta?value+' גרם · '+(delta>0?'נסי להוריד מסה':'נחוצה עוד מסה'):'איזון מושלם! '+target+' גרם'}</b>${delta?'':'<p><bdi dir="ltr">'+weights.map(j=>blocks[j]).join(' + ')+' = '+value+'</bdi></p>'+btn(level===2?'סיימתי!':'לסבב הבא',level===2?'pop.close()':'balance('+(level+1)+')','star','primary')}`;
if(!delta){beep(2);if(level===2){state.balanced=true;save();if(!run)home()}}}

