// Only a device-local display name and opaque profile ID live in the index.
// History, preferences and paused sessions each use a distinct profile key.
const indexKey='karnaf.profiles.1', oldKey='karnaf.legacy.v1', prefix='karnaf.train.'
let people=[], who=null, previous=null, transient=new Map()
function readLocal(k){
 try{return JSON.parse(localStorage.getItem(k))}catch{return null}
}
function writeLocal(k,x){
 try{localStorage.setItem(k,JSON.stringify(x));return true}catch{return false}
}
function escapeName(n){
 let span=document.createElement('span')
 span.textContent=n
 return span.innerHTML
}
function clean(n){
 return String(n||'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim()
}
function userLabel(){return '<bdi>'+escapeName(who?.name||'')+'</bdi>'}
function initials(name){
 let pieces=name.split(' ')
 return (Array.from(pieces[0])[0]+(pieces.length>1?Array.from(pieces.at(-1))[0]:'')).toUpperCase()
}
function refreshPeople(){
 let saved=readLocal(indexKey)
 if(Array.isArray(saved)&&localOK)people=saved.filter(p=>p&&/^[a-f0-9-]{36}$/.test(p.id)&&typeof p.name==='string'&&clean(p.name))
}
function persist(){
 if(!who)return
 transient.set(who.id,db)
 if(!writeLocal(prefix+who.id,db)){
  if(localOK)toast('לא ניתן לשמור בדפדפן. הנתונים זמינים רק עד לרענון.')
  localOK=false
 }
}
function choosePerson(id,initial=false){
 let person=people.find(p=>p.id===id)
 if(!person)return
 if(who&&db.active&&!db.active.paused){let a=db.active;a.elapsed=elapsed(a);a.restLeft=remaining(a);a.paused=true;persist()}
 modal.close();who=person
 db={...structuredClone(def),...(localOK?readLocal(prefix+id):transient.get(id))||transient.get(id)||{}}
 returnFn=null;temp=null;filter='הכול';selected='';clearTimeout(timer);$('#toast').textContent=''
 document.body.classList.remove('intro')
 $('.avatar').textContent=initials(person.name)
 $('.avatar').setAttribute('aria-label','הפרופיל של '+person.name)
 if(!initial&&location.hash!=='#abs')tab=0
 if(tab===4)tab=0
 persist();render();scrollTo(0,0)
}
function profileForm(renaming=false,first=false){
 let msg=first&&previous?'היומן שכבר קיים בדפדפן הזה ישויך לפרופיל הראשון.':renaming?'שינוי השם שומר על כל האימונים שלך.':'השם והיומן נשמרים בדפדפן הזה בלבד.'
 return `<form class="profileForm" onsubmit="commitPerson(event,${renaming},${first})"><label for="nickname">שם פרטי או כינוי</label>
 <input id="nickname" dir="auto" required maxlength="24" enterkeyhint="done" placeholder="איך לקרוא לך?" autocomplete="given-name" oninput="this.setCustomValidity('')">
 <button class="btn wide" type="submit">${renaming?'שמירת השם':first?'כניסה לאימונים':'יצירת פרופיל'}</button><small>${msg}</small></form>`
}
function commitPerson(event,rename,first){
 event.preventDefault()
 const input=$('#nickname'),name=clean(input.value)
 refreshPeople()
 let error=!/[\p{L}\p{N}]/u.test(name)?'יש להקליד שם או כינוי.':people.some(p=>p.name.toLocaleLowerCase()===name.toLocaleLowerCase()&&(!rename||p.id!==who.id))?'כבר קיים פרופיל בשם הזה. אפשר לבחור כינוי אחר.':''
 if(error){input.setCustomValidity(error);input.reportValidity();return}
 if(rename){
  who.name=name;people=people.map(p=>p.id===who.id?who:p)
  if(!writeLocal(indexKey,people))localOK=false
  $('.avatar').textContent=initials(name);$('.avatar').setAttribute('aria-label','הפרופיל של '+name)
  modal.close();render();toast('השם עודכן');return
 }
 let id=crypto.randomUUID(),profile={id,name}
 let data=first&&!people.length&&previous?previous:structuredClone(def)
 transient.set(id,data)
 people.push(profile)
 let stored=writeLocal(prefix+id,data)&&writeLocal(indexKey,people)
 if(!stored)localOK=false
 if(first&&stored&&previous)previous=null
 choosePerson(id,first)
}
function profileButtons(){
 return people.map((p,i)=>`<button class="profileRow" onclick="choosePerson(people[${i}].id)"><span class="avatar">${escapeName(initials(p.name))}</span><bdi>${escapeName(p.name)}</bdi>${p.id===who?.id?check:''}</button>`).join('')
}
function manageProfiles(){
 refreshPeople()
 popup('הפרופילים שלי',`<div class="accounts">${profileButtons()}</div><button class="soft" onclick="editName(true)">${I('pencil-square')}עריכת השם שלי</button><button class="btn" onclick="editName(false)">${I('plus')}הוספת פרופיל</button><p class="sub">כל פרופיל שומר יומן והעדפות משלו. כל מי שמשתמש באותו דפדפן יכול לפתוח את הפרופילים שבו.</p><button class="text" onclick="settings()">${I('cog-6-tooth')}העדפות אימון</button>`)
}
function editName(rename){
 popup(rename?'עריכת השם':'פרופיל נוסף',profileForm(rename),'',who?manageProfiles:null)
 if(rename)$('#nickname').value=who.name
 $('#nickname').focus()
}
function launch(){
 $('#share').innerHTML=ico('<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>')
 refreshPeople()
 if(people.length===1){choosePerson(people[0].id,true);return}
 if(!people.length)previous=readLocal(oldKey)
 welcome()
}
function welcome(){
 document.body.classList.add('intro')
 let pick=people.length>0
 main.innerHTML=`<section class="welcome"><div class="welcomeArt" role="img" aria-label="קרנף רץ על המסלול"></div>
 <div class="welcomeContent"><div class="brand"><img src="rhino.png" alt="">קרנף</div><h1>${pick?'מי מתאמן היום?':'מתחילים לזוז!'}</h1>
 ${pick?`<div class="accounts">${profileButtons()}</div><button class="soft wide" onclick="editName(false)">${I('plus')}פרופיל נוסף</button><p class="sub">הפרופילים זמינים לכל מי שמשתמש בדפדפן הזה.</p>`:`<p>20 אימונים לחדר הכושר, לבית ולחוץ. נתחיל בשם שלך ונשמור את ההתקדמות לפעם הבאה.</p>${profileForm(false,true)}`}</div></section>`
}
async function shareApp(){
 const url=new URL('./',location.href).href+(tab===5?'#abs':'')
 if(navigator.share){
  try{await navigator.share({title:'קרנף',url});return}catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(url);toast('הקישור הועתק, בלי נתונים אישיים')}
 catch{popup('שיתוף האפליקציה','<p>כל מי שיקבל את הקישור יוכל ליצור פרופיל משלו.</p><input dir="ltr" readonly id="shareURL" aria-label="קישור לשיתוף">');$('#shareURL').value=url;$('#shareURL').select()}
}
