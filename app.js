{
/* ---------- EDIT HERE: salon details and service menu ---------- */
const PHONE = '201150971893';               // WhatsApp number, country code first, no +
const OPEN = 12*60+30, CLOSE = 23*60+30;    // minutes after midnight, Cairo time
const CLOSED_DAY = 5;                       // 0 = Sunday ... 5 = Friday
const MENU = [
  { en:'Hair', ar:'الشعر', items:[
    ['Cut','قص'], ['Blow-dry and styling','سشوار وتصفيف'], ['Colour or highlights','صبغة أو هايلايت'], ['Hair treatment','علاج وترطيب الشعر'] ]},
  { en:'Nails', ar:'الأظافر', items:[
    ['Manicure','مانيكير'], ['Pedicure','باديكير'], ['Gel polish','جيل بوليش'], ['Nail extensions','تركيب أظافر'] ]},
  { en:'Face and skin', ar:'الوجه والبشرة', items:[
    ['Facial cleansing','تنظيف بشرة'], ['Eyebrow shaping','رسم حواجب'], ['Lashes','رموش'], ['Waxing or threading','واكس أو فتلة'] ]},
  { en:'Makeup and occasions', ar:'المكياج والمناسبات', items:[
    ['Soirée makeup','مكياج سواريه'], ['Evening hairstyle','تسريحة سواريه'], ['Bridal hair and makeup','مكياج وتسريحة عروسة'] ]}
];
/* --------------------------------------------------------------- */
const UI = {
  en:{ none:'Nothing chosen yet. Tick a service to start.', open:'Open now until 11:30 pm', later:'Opens today at 12:30 pm', tom:'Closed now, opens tomorrow at 12:30 pm', sat:'Closed now, opens Saturday at 12:30 pm',
    e1:'Choose at least one service.', pick:'Choose a day', e2:'Choose a day.', e6:'Add your name so we know who’s coming.',
    hi:'Hello Eve Beauty Salon, I’d like to book:', d:'Day', t:'Time', n:'Name', o:'Note' },
  ar:{ none:'لسه ما اخترتيش أي خدمة.', open:'فاتحين الآن لحد 11:30 مساءً', later:'بنفتح النهارده الساعة 12:30 ظهرًا', tom:'مغلق الآن، بنفتح بكرة الساعة 12:30 ظهرًا', sat:'مغلق الآن، بنفتح السبت الساعة 12:30 ظهرًا',
    e1:'اختاري خدمة واحدة على الأقل.', pick:'اختاري اليوم', e2:'اختاري يوم الزيارة.', e6:'اكتبي اسمك من فضلك.',
    hi:'أهلًا صالون إيف، حابة أحجز:', d:'اليوم', t:'الساعة', n:'الاسم', o:'ملاحظات' }
};
const $ = id => document.getElementById(id);
const picked = new Set();
const lang = document.documentElement.lang==='ar' ? 'ar' : 'en';   // each language has its own page: / and /ar/

const cairo = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  return { date, mins:+p.hour*60 + +p.minute, wd:weekday(date) };
};
const weekday = s => new Date(s+'T12:00:00Z').getUTCDay();
const loc = () => lang==='ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
const fmtTime = m => new Date(Date.UTC(2024,0,1,0,m)).toLocaleTimeString(lang==='ar'?'ar-EG-u-nu-latn':'en-US',{hour:'numeric',minute:'2-digit',timeZone:'UTC'});
const fmtDay = s => new Date(s+'T12:00:00Z').toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});

const drawMenu = () => {
  $('menu').innerHTML = MENU.map((g,i)=>`<fieldset><legend>${g[lang]}</legend>${g.items.map((s,j)=>
    `<label class="opt"><input type="checkbox" id="s${i}-${j}" ${picked.has(i+'-'+j)?'checked':''}>${s[lang==='ar'?1:0]}</label>`).join('')}</fieldset>`).join('');
};
const chosen = () => MENU.flatMap((g,i)=>g.items.filter((s,j)=>picked.has(i+'-'+j)).map(s=>s[lang==='ar'?1:0]));
const drawPicked = () => { const c = chosen(); $('picked').innerHTML = (c.length?c:[UI[lang].none]).map(x=>`<li>${x}</li>`).join(''); };
const LAST = CLOSE-60;                      // latest bookable time
const drawDays = () => {                    // next 90 days, without closed days
  const now = cairo(), keep = $('day').value, out = [];
  for (let i=now.mins<LAST?0:1; i<=90; i++) {
    const d = new Date(Date.parse(now.date+'T12:00:00Z')+i*864e5).toISOString().slice(0,10);
    if (weekday(d)!==CLOSED_DAY) out.push(d);
  }
  $('day').innerHTML = `<option value="">${UI[lang].pick}</option>` + out.map(d=>`<option value="${d}">${fmtDay(d)}</option>`).join('');
  $('day').value = out.includes(keep) ? keep : '';
};
const drawTimes = () => {
  const now = cairo(), keep = +$('time').value, out = [];
  for (let m=OPEN; m<=LAST; m+=30) if ($('day').value!==now.date || m>now.mins) out.push(m);
  $('time').innerHTML = out.map(m=>`<option value="${m}">${fmtTime(m)}</option>`).join('');
  if (out.includes(keep)) $('time').value = keep;
};
const drawStatus = () => {
  const n = cairo(), u = UI[lang], shut = n.wd===CLOSED_DAY;
  const s = shut ? u.tom : n.mins<OPEN ? u.later : n.mins<CLOSE ? u.open : (n.wd+1)%7===CLOSED_DAY ? u.sat : u.tom;
  if ($('open').textContent!==s) $('open').textContent = s;
  $('week').innerHTML = [6,0,1,2,3,4,5].map(d=>{
    const name = new Date(Date.UTC(2024,0,7+d)).toLocaleDateString(loc(),{weekday:lang==='ar'?'long':'short',timeZone:'UTC'});
    return `<li class="${d===CLOSED_DAY?'off':''} ${d===n.wd?'now':''}"${d===n.wd?' aria-current="date"':''}>${name}</li>`;
  }).join('');
};
$('menu').addEventListener('change', e => { const k=e.target.id.slice(1); e.target.checked?picked.add(k):picked.delete(k); drawPicked(); $('msg').textContent=''; });
$('day').addEventListener('change', () => { drawTimes(); $('msg').textContent = ''; });
$('lang').addEventListener('click', () => {   // keep what she already filled in when she changes language
  try {
    localStorage.setItem('eve-lang', lang==='ar'?'en':'ar');
    sessionStorage.setItem('eve-form', JSON.stringify({ picked:[...picked], day:$('day').value, time:$('time').value, name:$('name').value, note:$('note').value }));
  } catch {}
});
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const u = UI[lang], c = chosen(), name = $('name').value.trim(), note = $('note').value.trim();
  const err = !c.length ? [u.e1,'s0-0'] : !$('day').value ? [u.e2,'day'] : !name ? [u.e6,'name'] : null;
  $('msg').textContent = err ? err[0] : '';
  if (err) return $(err[1]).focus();
  const text = [u.hi, ...c.map(x=>'- '+x), '', `${u.d}: ${fmtDay($('day').value)}`, `${u.t}: ${fmtTime(+$('time').value)}`, `${u.n}: ${name}`, ...(note?[`${u.o}: ${note}`]:[])].join('\n');
  const a = Object.assign(document.createElement('a'), { href:`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`, target:'_blank', rel:'noopener' });
  document.body.append(a); a.click(); a.remove();
});

let saved = null;
try { saved = JSON.parse(sessionStorage.getItem('eve-form')); sessionStorage.removeItem('eve-form'); } catch {}
if (saved) { saved.picked.forEach(k => picked.add(k)); $('name').value = saved.name; $('note').value = saved.note; }
drawMenu(); drawPicked(); drawDays();
if (saved) $('day').value = saved.day;
drawTimes();
if (saved && [...$('time').options].some(o => o.value===saved.time)) $('time').value = saved.time;
drawStatus();
setInterval(drawStatus, 60000);
}
