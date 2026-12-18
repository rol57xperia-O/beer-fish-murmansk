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
const form=q('form')
if(form){
const f=form.elements,statusText=q('[role=status]',form),tip=statusText.textContent
let today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date())
f.day.min=today;f.day.value=today
const now=()=>Date.now()
if(Date.parse(today+'T19:00:00+03:00')<=now())f.day.stepUp()
function change(){
let {day,hour,people,sport,lengthH,msg}=f
const date=day.value.split('-').reverse().join('.')
const past=Date.parse(day.value+'T'+hour.value+':00+03:00')<=now()
hour.setCustomValidity(past?'Выберите будущее время по Мурманску.':sport&&hour.value>='02:00'&&hour.value<'08:00'?'Бар открыт с 08:00 до 02:00.':'')
const start='Здравствуйте! '+date+' в '+hour.value
msg.value=sport?start+' планируем прийти к вам. Покажете '+(sport.value.trim()||'матч')+'? Будет ли столик на '+people.value+' чел.?':start+' хотим забронировать VIP-комнату на '+lengthH.value+' ч. Нас '+people.value+' чел. Свободно ли это время? Сколько будет стоить аренда и входит ли PS5?'
statusText.textContent=tip
}
form.oninput=change;change()
form.onsubmit=async e=>{e.preventDefault();change();if(!form.reportValidity())return
try{await navigator.clipboard.writeText(f.msg.value);statusText.textContent='Скопировано. Вставьте текст в чат с баром и отправьте.'}
catch{f.msg.focus();f.msg.select();statusText.textContent='Текст выделен. Скопируйте его и вставьте в чат с баром.'}}
}
