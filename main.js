const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)]
const header=q('header'),burger=q('.burger')
function toggle(on){header.classList.toggle('open',on);burger.setAttribute('aria-expanded',on)}
burger.onclick=()=>toggle(!header.classList.contains('open'))
all('nav a').forEach(l=>l.onclick=()=>toggle(false))
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const dlg=q('dialog')
q('.close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
all('.reel').forEach(r=>{
const seq=r.dataset.seq.split(',').map(Number), im=q('.slide',r)
let n=0
function show(v){n=(v+seq.length)%seq.length
const f=pictures[seq[n]]
im.src=f.src;im.alt=f.cap
q('.caption',r).textContent=f.cap
q('.counter',r).textContent=String(n+1).padStart(2,'0')+' / '+String(seq.length).padStart(2,'0')
all('[data-k]',r).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===seq[n]))
}
all('[data-step]',r).forEach(b=>b.onclick=()=>show(n+Number(b.dataset.step)))
all('[data-k]',r).forEach(b=>b.onclick=()=>show(seq.indexOf(+b.dataset.k)))
if(q('.zoom',r))q('.zoom',r).onclick=()=>{q('img',dlg).src=im.src;q('img',dlg).alt=im.alt;q('p',dlg).textContent=im.alt;dlg.showModal()}
show(0)})
all('[data-group]').forEach(b=>b.onclick=()=>{all('[data-group]').forEach(k=>k.setAttribute('aria-pressed',k===b));all('[data-cat]').forEach(row=>row.hidden=b.dataset.group!=='5'&&row.dataset.cat!==b.dataset.group)})
const game = document.querySelector('#game-form')
const {teams, date, time, guests} = game.elements
const draft = q('#draft'), feedback = q('#response'), error = q('.error', game)
const tip = feedback.textContent
const clock = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Moscow', year:'numeric', month:'2-digit', day:'2-digit'})
const today = () => clock.format(new Date())
const kickoff = () => Date.parse(date.value+'T'+time.value+':00+03:00')
date.min = date.value = today()
if(kickoff() <= Date.now()) date.stepUp()
function fitDraft(){
  draft.style.height='auto'
  draft.style.height=(draft.scrollHeight+3)+'px'
}
function compose(){
  date.min=today()
  error.hidden=true
  feedback.textContent=tip
  q('#copy span').textContent='Скопировать текст'
  q('#less').disabled=guests.valueAsNumber<=1
  const match=teams.value.trim().replace(/\s+/g,' ')
  const count=guests.valueAsNumber
  teams.setCustomValidity(!match?'Напишите, какой матч или вид спорта вас интересует.':'')
  date.setCustomValidity(!date.value || date.value<date.min?'Укажите сегодняшнюю или будущую дату.':'')
  time.setCustomValidity(!time.value?'Укажите время визита.':kickoff()<=Date.now()?'Выберите будущее время по Мурманску.':'')
  guests.setCustomValidity(!Number.isSafeInteger(count)||count<1?'Укажите целое число гостей от 1.':'')
  const day=date.value?date.value.split('-').reverse().join('.'):'[дата]'
  const who=count===1?'Планирую прийти':'Планируем прийти'
  const seats=count===1?'Будет ли место у экрана?':'Найдётся ли столик на '+(guests.validity.valid?count:'[число гостей]')+' человек с видом на экран?'
  draft.value='Здравствуйте! '+who+' в «Бир Фиш» '+day+' в '+(time.value||'[время]')+'. Покажете «'+(match||'[матч или вид спорта]')+'»? '+seats
  fitDraft()
}
for(const [id,delta] of [['#less',-1],['#more',1]]){
  q(id).onclick=()=>{guests.value=Math.max(1,(Number.isSafeInteger(guests.valueAsNumber)?guests.valueAsNumber:0)+delta);compose()}
}
game.addEventListener('input',compose)
game.addEventListener('change',compose)
game.addEventListener('submit',async e=>{
  e.preventDefault()
  compose()
  const bad=game.querySelector('input:invalid')
  if(bad){
    error.textContent=bad.validationMessage
    error.hidden=false
    bad.focus()
    bad.scrollIntoView({block:'center',behavior:'instant'})
    return
  }
  const text=draft.value
  try{
    await navigator.clipboard.writeText(text)
    if(draft.value!==text)return
    q('#copy span').textContent='Скопировано'
    feedback.textContent='Вставьте текст в чат ВКонтакте и отправьте. Дождитесь ответа бара.'
  }catch{
    draft.focus()
    draft.select()
    draft.setSelectionRange(0,text.length)
    feedback.textContent='Текст выделен. Скопируйте его вручную и отправьте в чат бара.'
  }
})
compose()
window.addEventListener('resize',fitDraft)
document.fonts.ready.then(fitDraft)

