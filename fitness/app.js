{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmt=d=>{if(!d)return'';const [y,m,x]=d.split('-');return `${+x}/${+m}/${y}`};
const digits=s=>String(s??'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);

/* ---------- the registration sheet (read only) ---------- */
// لينك سكريبت «اختبار السباحين» على Apps Script. مفيش أي بيانات ولا أرقام سرية في الملف ده.
const API='https://script.google.com/macros/s/AKfycbxx9-iz1eZxyAv3tHHeBituI6FhmTUir68ahHSRHdK3CE_7Vfv3P4QzQqPeTrXXkLOr/exec';
// Columns are found by their title, so moving a column in the sheet does not break the app.
const COLS={ts:/^طابع زمني/,code:/^الكود$/,name:/^اسم اللاعب/,birth:/^تاريخ الميلاد/,branch:/^الفرع المطلوب/,club:/^اسم النادي/,phone:/^رقم موبايل/,cphone:/^رقم هاتف مدرب/,coach:/^اسم مدرب/,source:/^كيف تعرفت/,since:/^منذ متى/,fit:/^هل سبق لك ممارسة/,spec:/^ما تخصصك/,goal:/^ما الهدف/,dist:/^ما المسافات/,injury:/^هل لديك أي إصابة/,injPlace:/^ما مكان الإصابة/,injDate:/^متى حدثت/,rehab:/^هل تم الانتهاء من العلاج/,pain:/^هل تشعر بألم/,painPlace:/^أين تشعر/,painDeg:/^كيف تقي/,painWhen:/^متى يظهر/,doctor:/^هل توجد أي تعليمات/,chronic:/^هل توجد أي أمراض/,meds:/^هل تتناول/};
const phone=p=>{p=String(p??'').trim();return /^1\d{9}$/.test(p)?'0'+p:p};
function readSheet(values){
  const head=(values[0]||[]).map(h=>String(h).replace(/\s+/g,' ').trim()),at={};
  for(const k in COLS)at[k]=head.flatMap((h,i)=>COLS[k].test(h)?[i]:[]);
  if(!at.name.length||!at.code.length)return null;
  const out=[];
  values.slice(1).forEach((r,n)=>{
    const all=k=>[...new Set(at[k].map(i=>String(r[i]??'').trim()).filter(Boolean))],one=k=>all(k)[0]||'';
    const code=digits(one('code')),ts=one('ts').replace(/ص/g,'a').replace(/م/g,'p').replace(/[^\w]/g,'');
    // A new registration may arrive before it has a code, so it is also known by its time stamp.
    const ids=[/^\d+$/.test(code)&&'m'+code,ts&&'t'+ts].filter(Boolean);
    if(!one('name')||!ids.length)return;
    const b=all('birth'),dist=one('dist').replace(/\s*متر/g,'').replace(/المسافات الطويلة/g,'مسافات طويله').split(/\s*[,،]\s*/).filter(Boolean).join('، ');
    const src=one('source'),c=one('chronic'),m=one('meds');
    out.push({ids,n,code,branch:one('branch').replace(/^فرع\s*/,''),f:{name:one('name'),phone:phone(one('phone')),coach:[one('coach'),phone(one('cphone'))].filter(Boolean).join(' - '),
      source:/تواصل/.test(src)?'سوشيال مديا':/ولي/.test(src)?'ولي امر':src,club:one('club'),birth:b.find(x=>/\d{4}/.test(x))||b[0]||'',fit:one('fit'),since:one('since'),spec:one('spec'),goal:one('goal'),dist,
      injury:one('injury'),injPlace:one('injPlace'),injType:'',injDate:one('injDate'),rehab:all('rehab').join('، '),pain:one('pain'),painPlace:one('painPlace'),painDeg:one('painDeg'),
      painWhen:one('painWhen').replace(/أثناء/g,'اثناء').replace(/في الحياه اليوميه( بشكل مستمر)?/g,'في الحياة اليومية').replace(/\s*,\s*/g,'، '),doctor:one('doctor'),chronic:c===m||!m?c:!c?'ادويه: '+m:`امراض: ${c}، ادويه: ${m}`}});
  });
  return out;
}

/* ---------- the tables, worded as on the printed form ---------- */
const E5=['Poor','Good','Very<br>Good','<small>Excellent<br>level</small>','The<br>ideal<br>result'],E4=E5.slice(0,4);
const L=(k,n,...c)=>({k,n,c}),B=(k,n,o)=>({k,n,c:['','','',''],...o}),W=(k,n,o)=>({k,n,w:1,...o});
const P2=[
 {h:'SHOULDER MOBILITY',cols:E5,w:35,rows:[L('elev','SHOULDER &nbsp;ELEVATION (TEST)','70>','70-79','80-89','90-100','100%'),L('apley','APLEY SCRATCH TEST','10CM<','6-10CM','5 CM<','OVERLAP','OVERLAP'),L('sir','INTERNAL ROTATION (IR)','55>','55-64','65-69','70<','70<'),L('ser','EXTERNAL ROTATION (ER)','70>','70-79','80-89','90<','90<')]},
 {h:'NECK FIEXIBILITY',cols:E4,w:44,rows:[B('neck1','Lateral neck stretch'),B('neck2','Tilt head side to side')]},
 {h:'SPINE MOBILITY',cols:E4,w:44,rows:[B('cobra','Cobra Stretch'),B('tspine','T-SPINE')]},
 {h:'QUADRICEPS',cols:E4,w:44,rows:[B('quad','PRONE QUAD')]}];
const P3=[
 {h:'HIP MOBILITY',cols:[...E4,'ON<br>LEG AT<br>A TIME'],w:35,rows:[L('hir','INTERNAL ROTATION','30>','30-34','~35-39','The ideal Result <40','The ideal Result <40'),L('her','EXTERNAL ROTATION','40>','40-44','~45-49','The ideal Result <50','The ideal Result <50'),B('thomas','HIP THOMAS TAST',{prob:1}),L('butter','Putterfly stretch','60>','69-60','79-70','90 ANGLE','90 ANGLE')]},
 {h:'HAMSTRINGS MOBILITY',cols:E5,w:35,rows:[L('sit','SIT &nbsp;AND REACH (HAMISTERING)','-','0','3+','+ 5','+ 5'),L('split','Side Splits &nbsp;Stretch','-','0','5+','+10','+10'),L('pslr','RASSIVE &nbsp;STRAIGHT LEG REISE','60>','60-69','70-79','80 <','80 <')]},
 {h:'ANKLE FIEXIBILITY',cols:[...E4,'The ideal<br>result'],w:35,rows:[L('ankle','ANKLE MOPILITY (TEST)','25>','25-29','30-34','34<','34<'),L('ankflex','Seated ankle flexion stretch','45>','45-49','50-59','70<','70<')]}];
const P4=[
 {h:'SPEED',big:1,cols:['Poor','Good'],w:36,cw:[18,46],rows:[{k:'sprint',n:'50m Sprint run test',c:['','S']}]},
 {h:'POWER TEST',cols:['CONCENTRIC','COUNTERMOVEMENT'],serif:1,w:36,cw:[27,37],rows:[W('sj','SQUAT JAMP'),W('lj','LONG JUMP'),W('chest','SEATED MAD PALL CHEST THROW',{thin:1}),W('over','OVERHEAD MAD BALL THROW',{thin:1})]},
 {h:'MAXIMUM STRENGTH TEST',cols:['WEIGHT','REP'],serif:1,w:54,rows:[W('dead','TRAP BAR DEADLIFT'),W('bench','BENCH PREASS'),W('wpull','WEIGHTED PULL UP')]},
 {h:'ENDURANCE TEST',cols:E4,first:'EXERCISE &nbsp;Time :60 seconds',w:44,rows:[B('pull','PULL-UP EXERCISE'),B('push','PUSH-UP EXERCISE'),B('squat','SQUAT &nbsp;<i>(FAILURE)</i>'),B('burpee','Burpee Exercise'),B('plank','PLANK HOLD <i>(FAILURE)</i>',{thin:1}),B('beep','BEEP TEST',{thin:1})]}];
// Two printed forms: "a" (advanced, متقدم) is test 3.pdf, "b" (beginner, مبتدئ) is test 2.pptx. Page 1 is shared.
const POWER=P4.find(t=>t.h==='POWER TEST');
const LV={
 b:{n:'مبتدئ',pages:[[P2[0],P2[1],{...P2[2],h:'BACK &nbsp;AND ABDOMINAL',rows:P2[2].rows.filter(r=>r.k==='cobra')},P2[3]],P3,[{...POWER,h:'',serif:0,rows:POWER.rows.slice(0,2)},P4.find(t=>t.h==='ENDURANCE TEST')]]},
 a:{n:'متقدم',pages:[P2,P3,P4]}};
const inLevel=(lv,key)=>LV[lv].pages.flat().some(t=>t.rows.some(r=>key===r.k||key.startsWith(r.k+'_')));
const lvOf=t=>LV[t?.lv]?t.lv:'a';
const SPRINT='<b>تحت 12 سنه :</b>8ثواني (ممتاز)<br><b>من 12 الي 15 :</b> 7 ثواني (ممتاز)<br><b>فوق 15 سنه:</b> 6:5 (ممتاز)<br>فيه (زياده ثانيه للبنات)';
const plain=s=>s.replace(/<[^>]*>|&nbsp;/g,' ').replace(/\s+/g,' ').trim();
function table(t){
  const cell=(r,c,i)=>{const v=S.t[r.k],on=v?.c===i,lab=esc(plain(r.n)+' '+plain(t.cols[i]));
    if(c==='')return `<td class="${on?'on':''}"><input id="t-${r.k}-${i}" data-r="${r.k}" data-i="${i}" inputmode="decimal" autocomplete="off" aria-label="${lab}" value="${on?esc(v.x):''}"></td>`;
    return `<td class="${on?'on':''}"><button data-a="mark" data-r="${r.k}" data-i="${i}" aria-pressed="${on}" ${c==='S'?'class="ar"':`class="${c[0]==='~'?'it':/[A-Za-z]{5}/.test(c)?'sm':''}" aria-label="${lab} ${esc(c.replace('~',''))}"`}>${c==='S'?SPRINT:esc(c.replace('~',''))}</button></td>`};
  return `${t.h?`<h2 class="${t.big?'b':''}">${t.h}</h2>`:''}<table class="tt"><colgroup><col style="width:${t.w}%">${t.cols.map((c,i)=>`<col ${t.cw?`style="width:${t.cw[i]}%"`:''}>`).join('')}</colgroup><thead><tr><th ${t.first?'style="font-size:max(14px,3.2cqw)"':''}>${t.first||'EXERCISE'}</th>${t.cols.map(c=>`<th class="${t.serif?'s':''}">${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr><th class="${r.thin?'n':''}">${r.n}</th>${r.w?t.cols.map((c,i)=>`<td><input id="t-${r.k}-${i}" data-w="${r.k}_${i}" autocomplete="off" inputmode="decimal" aria-label="${esc(plain(r.n)+' '+c)}" value="${esc(S.t[r.k+'_'+i])}"></td>`).join(''):r.c.map((c,i)=>cell(r,c,i)).join('')+(r.prob?`<td><textarea id="t-${r.k}-p" data-w="${r.k}_p" placeholder="WRITING THE PROBLEM" aria-label="WRITING THE PROBLEM">${esc(S.t[r.k+'_p'])}</textarea></td>`:'')}</tr>`).join('')}</tbody></table>`;
}
const LOGO='<img class="logo" src="logo.png" alt="Abdalla Gaber Fitness Coach">';
const page=(n,title,body,c='')=>`<section class="page ${c}" id="page-${n}"><div class="in"><h1 ${n>1?'dir="ltr"':''}>${title}</h1>${body}${LOGO}</div></section>`;
const val=k=>S.f[k]??S.base[k]??'';
const inp=(k,label,o='')=>`<input id="f-${k}" data-f="${k}" autocomplete="off" aria-label="${esc(label)}" value="${esc(val(k))}" ${o}>`;
const YN='list="yn"';
const parts=k=>val(k).split(/\s*[,،]\s*/).filter(Boolean);
const opt=(k,o,multi)=>`<button data-a="opt" data-k="${k}" data-v="${o}" data-m="${multi?1:''}" class="${parts(k).includes(o)?'on':''}" aria-pressed="${parts(k).includes(o)}">${o}</button>`;
function page1(){
  const li=(k,l,o='',x='')=>`<li>${l}${x}${inp(k,l,o)}</li>`,W3=['اثناء السباحه','بعد السباحه','اثناء الفتنس','في الحياة اليومية'];
  return page(1,'(أحضر يا سباح)',`<table class="q"><colgroup><col style="width:56%"><col></colgroup>
  <tr class="o"><td><u>اسم السباح كامل:</u>${inp('name','اسم السباح كامل')}<u>رقم تلفون (ولي الأمر):</u>${inp('phone','رقم تلفون ولي الأمر','inputmode="tel" dir="ltr" style="text-align:right"')}<u>اسم ك.السباحه ورقمه:</u>${inp('coach','اسم ك.السباحه ورقمه')}</td>
  <td><u>عرفتنا عن طريق مين؟</u><div class="opts">(${['سباح','سوشيال مديا','ولي امر'].map(o=>opt('source',o)).join('–')})</div>${inp('source','عرفتنا عن طريق مين؟')}<u>نادي اي ؟</u>${inp('club','نادي اي ؟')}</td></tr>
  <tr class="d"><td>تاريخ الميلاد:${inp('birth','تاريخ الميلاد')}</td><td>لعبت فتنس قبل كدا ؟${inp('fit','لعبت فتنس قبل كدا ؟',YN)}</td></tr>
  <tr><td>منذ متي وانتا تمارس السباحه ؟${inp('since','منذ متي وانتا تمارس السباحه ؟')}</td><td>تخصصك أي ؟${inp('spec','تخصصك أي ؟')}</td></tr>
  <tr class="d"><td>ما هوه هدفك!${inp('goal','ما هوه هدفك!')}</td><td>ما االسافات المستهدفه<div class="opts">(${['50','100','200','400','800','مسافات طويله'].map(o=>opt('dist',o,1)).join('/')})</div>${inp('dist','ما االسافات المستهدفه')}</td></tr>
  <tr><td colspan="2"><ul>${li('injury','هل يوجد أصابه سابقه ؟',YN)}${li('injPlace','مكان الاصابه؟')}${li('injType','نوع الاصابه او التشخيص؟')}${li('injDate','تاريخ الاصابه؟')}${li('rehab','هل تم الاعلاج والتأهيل بالكامل؟',YN)}${li('pain','هل يوجد ألم حاليآ؟',YN)}${li('painPlace','مكان الألم !')}${li('painDeg','درجه الألم من 0 إلي 10!','inputmode="numeric"')}
  ${li('painWhen','متي يظهر الألم؟','',`<div class="opts r">(${W3.map(o=>opt('painWhen',o,1)).join('-')})</div>`)}${li('doctor','هل يوجد تعليمات ممنوعه من الطبيب؟',YN)}${li('chronic','هل توجد امراض مزمنه او ادويه منتظمه',YN)}</ul></td></tr>
  <tr class="d"><td><span class="r">ملاحظه :</span><br>في حاله وجود إصابه او ألم مستمر “ قد يتطلب تقرير او موافقه من الطبيب قبل بدء التدريب .</td><td><span class="r">اقر بأن جميع المعلومات المذكوره صحيحه 100%</span><ul>${li('guardian','اسم ولي الامر:')}<li>التوقيع :<canvas id="sig" aria-label="مكان التوقيع"></canvas><button class="clr" data-a="clear">امسح</button></li>${li('signDate','التاريخ:')}</ul></td></tr></table>`,'p1');
}
function signature(){
  const c=$('sig');if(!c)return;const x=c.getContext('2d'),w=c.clientWidth,h=90;c.width=w;c.height=h;x.lineWidth=2.2;x.lineCap=x.lineJoin='round';x.strokeStyle='#0b35d6';
  if(S.sign){const i=new Image;i.onload=()=>{const k=Math.min(w/i.width,h/i.height,1);x.drawImage(i,0,0,i.width*k,i.height*k)};i.src=S.sign}
  let on=false,moved=false;const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]};
  c.onpointerdown=e=>{on=true;moved=false;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...at(e))};
  c.onpointermove=e=>{if(on){moved=true;x.lineTo(...at(e));x.stroke()}};
  c.onpointerup=c.onpointercancel=()=>{if(on&&moved){S.sign=c.toDataURL('image/png');S.df=true}on=false};
}

/* ---------- Masters Test (Masters_Test.pptx): its own pages, the coach picks every rating by hand ---------- */
// A row: k key (all start with m so nothing is shared with مبتدئ/متقدم), n name, d Arabic hint, c cells:
// {p:label} one mark per row ('' = a box that takes a tick or R/L), {w:name} a free box, {x:text} plain text.
const pk=l=>l.map(p=>({p})),bx=(...s)=>s.map(w=>({w})),nb=(...s)=>s.map(w=>({w,num:1})),MR=(k,n,d,c)=>({k,n,d,c});
const MT=(h,heads,cw,rows,o={})=>({m:1,h,heads,cw,rows,...o});
const MX=(html,rows=[])=>({m:1,html,rows});
const MN=k=>({m:1,h:'COACH NOTES',notes:k,rows:[{k}]});
const R4=['TEST','Poor','Good','Very Good','Excellent'],RL=['R','L'],PLF=['TEST','Pain','Limited','Full, no pain'];
const box=(l,c='mbox')=>`<div class="${c}">${l.map(x=>`<p>${x}</p>`).join('')}</div>`;
const ref=(h,heads,rows,ar)=>`<h2 class="${ar?'ar2':''}">${h}</h2><table class="tt mt"><thead><tr>${heads.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th>${r[0]}</th>${r.slice(1).map(x=>`<td class="x">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const ageOf=()=>{const b=digits(val('birth')),y=b.match(/(19|20)\d\d/);if(y)return new Date().getFullYear()-+y[0];const a=b.match(/^\s*(\d{1,2})\s*$/);return a?+a[1]:''};
const SQ=['دكتور قالك إن عندك مشكلة في القلب أو ضغط عالي؟','بتحس بألم أو ضغط في صدرك، في الراحة أو مع المجهود؟','حصلك دوخة شديدة أو إغماء في آخر 12 شهر؟','عندك ضيق نفس مش طبيعي أو ضربات قلب مش منتظمة؟','في دكتور منعك من مجهود أو تمرين معين؟','عندك سكر أو ربو أو صرع أو أي مرض مزمن؟','بتاخد علاج بانتظام؟ (خصوصًا للضغط أو القلب)','عندك خشونة أو غضروف أو هشاشة عظام؟','عملت عملية في آخر 12 شهر؟','للسيدات: في حمل، أو ولادة في آخر 6 شهور؟'];
const AGE_M=[['20-29','<22','22-28','29-35','≥36'],['30-39','<17','17-21','22-29','≥30'],['40-49','<13','13-16','17-24','≥25'],['50-59','<10','10-12','13-20','≥21'],['60-69','<8','8-10','11-17','≥18']];
const AGE_W=[['20-29','<15','15-20','21-29','≥30'],['30-39','<13','13-19','20-26','≥27'],['40-49','<11','11-14','15-23','≥24'],['50-59','<7','7-10','11-20','≥21'],['60-69','<5','5-11','12-16','≥17']];
const STEP_M=[['18-25','>105','90-105','79-89','<79'],['26-35','>107','90-107','81-89','<81'],['36-45','>112','97-112','83-96','<83'],['46-55','>116','98-116','87-97','<87'],['56-65','>112','98-112','86-97','<86'],['65+','>113','97-113','88-96','<88']];
const STEP_W=[['18-25','>117','99-117','85-98','<85'],['26-35','>119','100-119','88-99','<88'],['36-45','>118','103-118','90-102','<90'],['46-55','>120','105-120','94-104','<94'],['56-65','>118','105-118','95-104','<95'],['65+','>122','103-122','90-102','<90']];
const SGB=[['18-29','15-19','14-20','39-53','23-32','45'],['30-39','15-21','13-19','38-55','25-32','45'],['40-49','14-18','13-19','42-56','22-31','42'],['50-59','12-18','12-18','38-48','22-29','41'],['60-69','13-17','11-17','32-44','21-27','32'],['70-79','10-16','11-16','27-41','18-24','22']];
const DOT=[{p:'●',cl:'cr dot'},{p:'●',cl:'cy dot'},{p:'●',cl:'cg dot'},{w:'N'}];
LV.m={n:'Masters Test',titles:['SAFETY CHECK','UPPER BODY MOBILITY','LOWER BODY MOBILITY','FITNESS TEST','AGE STANDARDS','MASTERS REPORT'],pages:[
 [MT('',['السؤال','نعم','لا','التفاصيل'],[50,12,12,26],SQ.map((q,i)=>MR('mS'+(i+1),`${i+1}. ${q}`,'',[{p:'نعم',cl:'cr'},{p:'لا'},{w:'d'}])),{rtl:1,foot:['نعم في أي سؤال من 1 لـ 5: مفيش تست غير بموافقة دكتور','نعم في أي سؤال من 6 لـ 10: الكابتن يراجع ويعدّل التست أو يطلب رأي دكتور'],alert:'mA1'}),
  MT('قياسات قبل التست',['القياس','النتيجة','نكمل ولا نقف؟'],[32,30,38],[MR('mHr','النبض في الراحة','',[{w:'v',num:1},{x:'نكمل لو 99 أو أقل'}]),MR('mBp','ضغط الدم','',[{w:'v'},{x:'نكمل لو أقل من 160 على 90'}]),MR('mWh','الوزن / الطول','',[{w:'v'},{x:'للمتابعة'}]),MR('mWaist','محيط الوسط','',[{w:'v',num:1},{x:'للمتابعة'}])],{rtl:1,ar:1,foot:['أعلى من الحد: يرتاح 5 دقايق ونقيس تاني. لسه عالي؟ مفيش تست ويراجع دكتور'],alert:'mA2'}),
  MX(`<h2 class="ar2">نوقف التست فورًا لو حصل</h2><div class="mbox"><ul><li>ألم أو ضغط في الصدر</li><li>دوخة أو زغللة أو غثيان</li><li>ضيق نفس شديد أو ضربات قلب غريبة</li><li>ألم في مفصل من 4 من 10 أو أكتر</li></ul><p class="r">ألم صدر مش بيروح أو إغماء: كلم الإسعاف 123</p></div>`),
  MX(()=>`<h2 class="ar2">إقرار</h2><div class="mbox"><p>المعلومات اللي كتبتها صحيحة، وهبلغ الكابتن بأي تغيير في صحتي</p><p>الاسم: <span class="pen">${esc(val('name'))}</span></p><p>التاريخ:</p><input id="t-mDecl_date" data-w="mDecl_date" autocomplete="off" aria-label="تاريخ الإقرار" value="${esc(S.t.mDecl_date)}"><p style="margin-top:8px">التوقيع:</p><canvas id="sig" aria-label="مكان التوقيع"></canvas><button class="clr" data-a="clear">امسح</button></div>`,[{k:'mDecl'}])],
 [MX(box(['إحماء 5 دقايق الأول. رقم لليمين (R) ورقم للشمال (L)، ولو في ألم اكتب P'],'mtip')),
  MT('SHOULDER MOBILITY',[...R4,...RL],[30,11,11,11,11,13,13],[
   MR('mElev','SHOULDER ELEVATION','رفع الدراع لفوق (النسبة %)',[...pk(['<70','70-79','80-89','90-100']),...bx(...RL)]),
   MR('mApley','APLEY SCRATCH TEST','المسافة بين الإيدين ورا الضهر (سم)',[...pk(['>10','6-10','≤5','Overlap']),...bx(...RL)]),
   MR('mIr','INTERNAL ROTATION (IR)','الدراع مفتوح 90 درجة',[...pk(['<55°','55-64°','65-69°','≥70°']),...bx(...RL)]),
   MR('mEr','EXTERNAL ROTATION (ER)','الدراع مفتوح 90 درجة',[...pk(['<70°','70-79°','80-89°','≥90°']),...bx(...RL)])]),
  MT('STREAMLINE &amp; SPINE',[...PLF,'NOTES'],[30,14,14,14,28],[
   MR('mWall','WALL STREAMLINE','الضهر على الحيطة والإيدين ستريم لاين',[...pk(['','','']),...bx('N')]),
   MR('mCobra','COBRA STRETCH','فرد الضهر من على البطن',[...pk(['','','']),...bx('N')])]),
  MT('ROTATION &amp; NECK',[...PLF,...RL],[30,13,13,14,15,15],[
   MR('mTsp','T-SPINE ROTATION','لف الصدر من القعدة والحوض ثابت',[...pk(['','','']),...bx(...RL)]),
   MR('mNeckR','NECK ROTATION','لف الرقبة، مهم للنفس على الجنبين',[...pk(['','','']),...bx(...RL)]),
   MR('mNeckL','LATERAL NECK STRETCH','ميل الرقبة ناحية الكتف',[...pk(['','','']),...bx(...RL)])]),
  {...MN('mUpN'),tips:['في Limited و Pain: علّم على الخانة واكتب R أو L','فرق واضح بين اليمين والشمال أهم من الرقم نفسه، سجله في الملاحظات']}],
 [MX(box(['نفس الطريقة: رقم لكل رجل، ولو في ألم اكتب P جنب الرقم'],'mtip')),
  MT('HIP MOBILITY',[...R4,...RL],[30,11,11,11,11,13,13],[
   MR('mHir','INTERNAL ROTATION','لف الفخد لجوه',[...pk(['<30°','30-34°','35-39°','≥40°']),...bx(...RL)]),
   MR('mHer','EXTERNAL ROTATION','لف الفخد لبره',[...pk(['<40°','40-44°','45-49°','≥50°']),...bx(...RL)])]),
  MT('',[...PLF,...RL],[30,13,13,14,15,15],[MR('mThomas','THOMAS TEST','مرونة الحوض من قدام والفخد',[...pk(['','','']),...bx(...RL)])]),
  MT('HAMSTRINGS MOBILITY',[...R4,...RL],[30,11,11,11,11,13,13],[
   MR('mSlr','STRAIGHT LEG RAISE','رفع الرجل مفرودة من على الضهر',[...pk(['<60°','60-69°','70-79°','≥80°']),...bx(...RL)]),
   MR('mSit','SIT AND REACH','سم بعد أطراف الصوابع (رقم واحد)',[...pk(['<0','0-2','3-4','≥5']),{w:'v'},{x:'—'}])]),
  MT('ANKLE FLEXIBILITY',[...R4,...RL],[30,11,11,11,11,13,13],[
   MR('mAnk','ANKLE DORSIFLEXION','الركبة لقدام والكعب على الأرض',[...pk(['<25°','25-29°','30-34°','≥35°']),...bx(...RL)]),
   MR('mAnkF','SEATED ANKLE FLEXION','فرد المشط، مهم لضربات الرجلين',[...pk(['<45°','45-49°','50-69°','≥70°']),...bx(...RL)])]),
  MT('MOVEMENT QUALITY',[...PLF,'NOTES'],[30,14,14,14,28],[
   MR('mSquat','BODYWEIGHT SQUAT × 5','الكعب على الأرض والضهر مفرود',[...pk(['','','']),...bx('N')]),
   MR('mHinge','HIP HINGE × 5','الحركة من الحوض، قبل أي ديدليفت',[...pk(['','','']),...bx('N')])]),
  MN('mLoN')],
 [MX(box(['بالترتيب ده، وراحة 2 لـ 3 دقايق بين التستات. التقييم من جدول السن'],'mtip')),
  MT('POWER TEST &nbsp;(OPTIONAL)',['TEST','TRY 1','TRY 2','TRY 3','BEST'],[36,16,16,16,16],[
   MR('mCmj','COUNTERMOVEMENT JUMP','سم. بس لو مفيش ألم والسكوات سليم',nb('1','2','3','B')),
   MR('mMed','MED BALL CHEST THROW','متر، من القعدة وبنفس وزن الكورة',nb('1','2','3','B'))]),
  MT('BALANCE &amp; STABILITY',['TEST',...RL,'RATING'],[40,18,18,24],[
   MR('mOne','SINGLE LEG STAND','ثانية، العين مفتوحة، أقصى حاجة 45',[...nb(...RL),{w:'G'}]),
   MR('mGrip','GRIP STRENGTH','كجم، لو جهاز القبضة موجود',[...nb(...RL),{w:'G'}]),
   MR('mSer','SIDE-LYING ER','عدات بدمبل خفيف (اكتب الوزن)',[...bx(...RL),{w:'G'}]),
   MR('mSide','SIDE PLANK','ثانية، أقصى حاجة 60',[...nb(...RL),{w:'G'}])]),
  MT('STRENGTH TEST &nbsp;(5 REPS)',['TEST','WEIGHT','REPS','RPE'],[40,20,20,20],[
   MR('mDead','TRAP BAR DEADLIFT','نزوّد الوزن بالتدريج',nb('W','R','E')),
   MR('mBench','DUMBBELL BENCH PRESS','أهدى على الكتف من البار',nb('W','R','E')),
   MR('mLat','LAT PULLDOWN','بديل العقلة بوزن',nb('W','R','E'))],{foot:['نقف عند RPE 7، يعني فاضله 3 عدات. مفيش أقصى وزن (1RM) في أول تست']}),
  MT('ENDURANCE TEST',['TEST','RESULT','RATING'],[44,28,28],[
   MR('mSts','30 SEC SIT TO STAND','من كرسي 45 سم والإيدين على الصدر',[{w:'v',num:1},{w:'G'}]),
   MR('mPush','PUSH-UP','لحد ما التكنيك يقع. السيدات على الركبة',[{w:'v',num:1},{w:'G'}]),
   MR('mPlank','PLANK HOLD','ثانية، أقصى حاجة 120',[{w:'v',num:1},{x:'للمقارنة بنفسه'}]),
   MR('mStep','3 MIN STEP TEST','ستيب 30 سم، 96 دقة، ونعد النبض دقيقة',[{w:'v',num:1},{w:'G'}])])],
 [MX(ref('PUSH-UP &nbsp;(REPS) · MEN',['AGE','Poor','Good','Very Good','Excellent'],AGE_M)+ref('PUSH-UP &nbsp;(REPS) · WOMEN',['AGE','Poor','Good','Very Good','Excellent'],AGE_W)+
   ref('3 MIN STEP TEST · MEN',['AGE','Poor','Average','Good','Excellent'],STEP_M)+ref('3 MIN STEP TEST · WOMEN',['AGE','Poor','Average','Good','Excellent'],STEP_W)+
   box(['النبض في الدقيقة'],'mtip')+
   ref('STAND, GRIP &amp; BALANCE',['AGE','Sit to stand<br>MEN','Sit to stand<br>WOMEN','Grip (kg)<br>MEN','Grip (kg)<br>WOMEN','One leg (sec)<br>ALL'],SGB)+
   box(['أقل من الرينج = Poor، جوه الرينج = Good، أعلى منه = Excellent','رقم One leg هو متوسط السن مش حد نجاح أو رسوب','لو بياخد علاج للضغط أو القلب، منعتمدش على نبض الستيب تست','ألم في الركبة أو مشكلة في التوازن؟ بلاش الستيب تست'])+
   `<p class="src">Sources: Push-up: CSEP-PATH 2019. Step test: topendsports.com (YMCA-style, 30 cm step).<br>Sit to stand and grip: PMC9005054 (middle 50% of adults). One leg: Springer 2007, best of 3.</p>`)],
 [MX(()=>{const t=tests.find(z=>z.id===S.tid);return `<div class="mbox"><p>الاسم: <span class="pen">${esc(val('name'))}</span></p><p>السن: <span class="pen">${esc(ageOf())}</span></p><p>تاريخ التست: <span class="pen">${esc(fmt(t?.date||today()))}</span></p></div>`}),
  MT('RESULTS',['AREA','RED','YELLOW','GREEN','NOTES'],[30,12,12,12,34],[
   MR('mRup','UPPER BODY MOBILITY','',DOT),MR('mRlo','LOWER BODY MOBILITY','',DOT),MR('mRbal','BALANCE &amp; STABILITY','',DOT),
   MR('mRstr','STRENGTH','',DOT),MR('mRend','ENDURANCE','',DOT),MR('mRstep','STEP TEST (CARDIO)','',DOT)],
   {foot:['أحمر = Poor أو أي ألم | أصفر = Good أو Average | أخضر = Very Good أو Excellent','القوة ملهاش جدول سن: أحمر لو في ألم أو تكنيك غلط، والباقي بتقدير الكابتن']}),
  MX(`<h2 class="ar2">هيبدأ منين؟</h2><table class="tt mt rtl"><thead><tr><th>المرحلة</th><th>إمتى؟</th><th>الشغل</th></tr></thead><tbody><tr><th>تأسيس</th><td class="x">في ألم<br>أو منطقتين أحمر أو أكتر</td><td class="x">موبيليتي وثبات كتف وتكنيك<br>بأوزان خفيفة</td></tr><tr><th>بناء</th><td class="x">منطقة واحدة أحمر بالكتير<br>ومفيش ألم</td><td class="x">قوة أساسية وتحمل<br>مع شغل على المنطقة الضعيفة</td></tr><tr><th>أداء</th><td class="x">مفيش أحمر<br>وأغلب المناطق أخضر</td><td class="x">قوة وباور<br>حسب التخصص والبطولة</td></tr></tbody></table>`),
  MT('',['هيبدأ من','تأسيس','بناء','أداء'],[28,24,24,24],[MR('mPh','المرحلة','',pk(['تأسيس','بناء','أداء']))],{rtl:1}),
  MT('أهم 3 حاجات نشتغل عليها',['#','الهدف','الرقم اللي عايزين نوصله'],[10,50,40],[1,2,3].map(i=>MR('mG'+i,String(i),'',bx('g','n'))),{rtl:1,ar:1}),
  MT('إعادة التست',['',''],[50,50],[MR('mRe','معاد إعادة التست (بعد 8 لـ 12 أسبوع):','',bx('d')),MR('mRw','عدد التمرينات في الأسبوع:','',nb('v')),MR('mRc','توقيع الكابتن:','',bx('v')),MR('mRs','توقيع السباح:','',bx('v'))],{rtl:1,ar:1,nohead:1})]]};
function mtable(t){
  if(t.html)return typeof t.html==='function'?t.html():t.html;
  const h=t.h?`<h2 class="${t.ar?'ar2':''}">${t.h}</h2>`:'';
  if(t.notes)return `${h}<div class="mbox">${(t.tips||[]).map(x=>`<p>${x}</p>`).join('')}<textarea id="t-${t.notes}" data-w="${t.notes}_x" aria-label="COACH NOTES">${esc(S.t[t.notes+'_x'])}</textarea></div>`;
  const cell=(r,c,j,i)=>{const lab=esc(plain(r.n)+' '+plain(t.heads[j+1]||''));
    if('x' in c)return `<td class="x">${c.x}</td>`;
    if('w' in c){const k=r.k+'_'+c.w;return `<td><input id="t-${k}" data-w="${k}" autocomplete="off" ${c.num?'inputmode="decimal"':''} aria-label="${lab}" value="${esc(S.t[k])}"></td>`}
    const v=S.t[r.k],on=v?.c===i;
    if(c.p==='')return `<td class="${on?'on':''}"><input id="t-${r.k}-${i}" data-r="${r.k}" data-i="${i}" autocomplete="off" aria-label="${lab}" value="${on?esc(v.x):''}"></td>`;
    return `<td class="${on?'on':''}"><button data-a="mark" data-r="${r.k}" data-i="${i}" aria-pressed="${on}" class="${c.cl||''}" aria-label="${lab} ${esc(c.p)}">${esc(c.p)}</button></td>`};
  const row=r=>{let i=0;return `<tr><th>${r.n}${r.d?`<span class="ds">${r.d}</span>`:''}</th>${r.c.map((c,j)=>cell(r,c,j,'p' in c?i++:-1)).join('')}</tr>`};
  return `${h}<table class="tt mt ${t.rtl?'rtl':''}"><colgroup>${t.cw.map(w=>`<col style="width:${w}%">`).join('')}</colgroup>${t.nohead?'':`<thead><tr>${t.heads.map(x=>`<th>${x}</th>`).join('')}</tr></thead>`}<tbody>${t.rows.map(row).join('')}</tbody></table>${t.foot?box(t.foot):''}${t.alert?`<p class="malert" id="${t.alert}" hidden></p>`:''}`;
}
// The safety rules from the form, shown as soon as the answers or the measures call for them.
function alerts(){const a=$('mA1'),b=$('mA2');if(!a||!b)return;
  const y=i=>S.t['mS'+i]?.c===0,hi=[1,2,3,4,5].some(y),mid=[6,7,8,9,10].some(y);
  a.hidden=!(hi||mid);a.className='malert'+(hi?'':' y');a.textContent=hi?'⚠️ نعم في سؤال من 1 لـ 5: مفيش تست غير بموافقة دكتور':'⚠️ نعم في سؤال من 6 لـ 10: الكابتن يراجع ويعدّل التست أو يطلب رأي دكتور';
  const hr=parseFloat(digits(S.t.mHr_v)),bp=digits(S.t.mBp_v).match(/(\d{2,3})\D+(\d{2,3})/),up=hr>99||!!bp&&(+bp[1]>=160||+bp[2]>=90);
  b.hidden=!up;b.textContent='⚠️ أعلى من الحد: يرتاح 5 دقايق ونقيس تاني. لسه عالي؟ مفيش تست ويراجع دكتور'}
function page1m(){
  const REG=[['sh','الكتف'],['nk','الرقبة'],['bk','الضهر'],['hp','الحوض'],['kn','الركبة'],['an','الكاحل']],TEL='inputmode="tel" dir="ltr" style="text-align:right"';
  return page(1,'(أحضر يا ماسترز)',`<table class="q"><colgroup><col style="width:50%"><col></colgroup>
  <tr class="o"><td><u>الاسم بالكامل:</u>${inp('name','الاسم بالكامل')}<u>رقم الموبايل (واتساب):</u>${inp('phone','رقم الموبايل واتساب',TEL)}</td>
  <td><u>تاريخ الميلاد / السن:</u>${inp('birth','تاريخ الميلاد أو السن')}<u>النوع:</u><div class="opts">(${['ذكر','أنثى'].map(o=>opt('gender',o)).join(' – ')})</div>${inp('gender','النوع')}</td></tr>
  <tr class="d"><td>شغلك إيه؟${inp('job','شغلك إيه؟')}</td><td>وبتقعد كام ساعة في اليوم؟${inp('sitHours','بتقعد كام ساعة في اليوم؟','inputmode="decimal"')}</td></tr>
  <tr><td>رقم حد نكلمه في الطوارئ:${inp('emerPhone','رقم حد نكلمه في الطوارئ',TEL)}</td><td>الاسم وصلة القرابة${inp('emerName','اسم حد الطوارئ وصلة القرابة')}</td></tr>
  <tr class="d"><td>بتعوم من إمتى؟${inp('since','بتعوم من إمتى؟')}</td><td>ولو كنت بطّلت، رجعت من إمتى؟${inp('backSince','ولو كنت بطّلت، رجعت من إمتى؟')}</td></tr>
  <tr><td>بتعوم كام مرة في الأسبوع؟${inp('perWeek','بتعوم كام مرة في الأسبوع؟','inputmode="decimal"')}</td><td>واسم كابتن السباحة ورقمه${inp('coach','اسم كابتن السباحة ورقمه')}</td></tr>
  <tr class="d"><td>تخصصك ومسافاتك:${inp('spec','تخصصك')}<div class="opts">(${['50','100','200','400','800','مياه مفتوحة'].map(o=>opt('dist',o,1)).join(' / ')})</div>${inp('dist','مسافاتك')}</td><td>أفضل أرقامك الحالية: <span class="sub">المسافة والزمن</span>${inp('best','أفضل أرقامك الحالية')}</td></tr>
  <tr><td>لعبت فتنس قبل كده؟${inp('fit','لعبت فتنس قبل كده؟',YN)}</td><td>آخر مرة كانت إمتى؟${inp('fitLast','آخر مرة كانت إمتى؟')}</td></tr>
  <tr class="d"><td>البطولة الجاية وتاريخها:${inp('champ','البطولة الجاية وتاريخها')}</td><td>هدفك إيه؟<div class="opts">(${['أرقام وبطولات','لياقة وصحة','رجوع من إصابة'].map(o=>opt('goal',o,1)).join(' – ')})</div>${inp('goal','هدفك إيه؟')}</td></tr>
  <tr><td colspan="2">عرفتنا عن طريق مين؟ <span class="opts">(${['سباح','سوشيال ميديا','النادي'].map(o=>opt('source',o)).join(' – ')})</span>${inp('source','عرفتنا عن طريق مين؟')}</td></tr></table>
  <h2 class="ar2">الإصابات والألم</h2>
  <table class="tt mt rtl"><colgroup><col style="width:17%"><col style="width:35%"><col style="width:18%"><col></colgroup><thead><tr><th>المنطقة</th><th>إصابة أو عملية قبل كده؟ (نوعها وتاريخها)</th><th>ألم دلوقتي من 0 لـ 10</th><th>بيظهر إمتى؟</th></tr></thead><tbody>
  ${REG.map(([k,n])=>`<tr><th>${n}</th>${[['o','إصابة أو عملية',''],['p','الألم من 0 لـ 10','inputmode="numeric"'],['w','بيظهر إمتى','']].map(([s,l,o])=>`<td><input id="f-inj_${k}_${s}" data-f="inj_${k}_${s}" autocomplete="off" aria-label="${n} ${l}" value="${esc(val('inj_'+k+'_'+s))}" ${o}></td>`).join('')}</tr>`).join('')}</tbody></table>
  ${box(['بيظهر إمتى: أثناء السباحة – بعد السباحة – أثناء الفتنس – في الحياة اليومية'],'mtip')}`,'p1');
}
const tl=v=>v==='m'?LV.m.n:'اختبار '+LV[v].n;

/* ---------- state ---------- */
let S={view:'list'},db=null,roster=[],people=[],tests=[],got={sheet:0,s:0,t:0},busy=false,q='',branch='',asking=null,sheetMsg='',dbMsg='';
const who=id=>all().find(p=>p.ids.includes(id));
const docOf=p=>people.find(d=>p.ids.includes(d.id));
// Swimmers of the sheet first, then any that only the app has saved.
function all(){const known=new Set(roster.flatMap(r=>r.ids));
  return roster.concat(people.filter(d=>!known.has(d.id)).map(d=>({ids:[d.id],n:d.own?1e6+(d.at||0):-1,code:d.code||'',branch:d.branch||'',own:!!d.own,f:d.base||{}})))}
const testsOf=p=>tests.filter(t=>p.ids.includes(t.swimmerId)).sort((a,b)=>(b.savedAt||0)-(a.savedAt||0));
const nameOf=p=>docOf(p)?.f?.name||p.f.name||'';
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3500)};
const note=()=>{const m=[dbMsg,sheetMsg].filter(Boolean).join(' ');$('note').textContent=m;$('note').hidden=!m};
const ask=(m,yes)=>new Promise(r=>{$('dmsg').textContent=m;$('dyes').textContent=yes;asking=r;$('dlg').showModal()});
$('dyes').onclick=()=>{const r=asking;asking=null;$('dlg').close();r?.(true)};
$('dno').onclick=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>{asking?.(false);asking=null});
const DK='swim-form-draft';
const keep=()=>{try{localStorage.setItem(DK,JSON.stringify({id:S.id,tid:S.tid,lv:S.lv,t:S.t}))}catch{}};
const drop=()=>{try{localStorage.removeItem(DK)}catch{}};
const go=s=>{S=s;render();scrollTo(0,0)};

/* ---------- views ---------- */
let dd=false;
function list(){const bs=[...new Set(roster.map(r=>r.branch).filter(Boolean))].sort();if(branch&&!bs.includes(branch))branch='';
  return `<div class="home"><div class="wrap pad"><h1>(أحضر يا سباح)</h1>
  <button id="dd" data-a="dd" aria-expanded="${dd}" aria-controls="panel"><span>${all().length||got.sheet?'اختار السباح':'بيحمّل السباحين…'}</span><i aria-hidden="true"></i></button>
  <div id="panel" ${dd?'':'hidden'}><div class="row"><input id="q" class="grow" type="search" autocomplete="off" placeholder="دوّر بالاسم أو الكود أو التليفون" aria-label="بحث" value="${esc(q)}">${bs.length>1?`<select id="br" aria-label="الفرع"><option value="">كل الفروع</option>${bs.map(b=>`<option ${b===branch?'selected':''}>${esc(b)}</option>`).join('')}</select>`:''}</div>
  <div id="rows">${rows()}</div><button class="other" data-a="new">سباح مش موجود في الشيت</button></div></div><img src="logo.png" alt="Abdalla Gaber Fitness Coach"></div>`}
function rows(){
  const f=digits(q).trim().toLowerCase(),A2=all();
  if(!A2.length)return `<p class="mut">${got.sheet?'مفيش سباحين.':'بيحمّل السباحين من الشيت…'}</p>`;
  const m=A2.filter(p=>(!branch||p.branch===branch)&&(!f||[nameOf(p),p.code,p.f.phone,docOf(p)?.f?.phone].some(x=>digits(x).toLowerCase().includes(f)))).sort((a,b)=>b.n-a.n);
  return `<p class="mut">عدد السباحين: ${m.length}</p>`+m.map(p=>{const l=testsOf(p)[0];return `<button class="card" data-a="open" data-id="${esc(p.ids[0])}"><span><b>${esc(nameOf(p))}</b><span class="mut">${[p.code&&'كود '+p.code,p.branch,docOf(p)?.f?.birth||p.f.birth].filter(Boolean).map(esc).join('، ')}</span></span>${l?`<span class="ok">${LV[lvOf(l)].n} ${fmt(l.date)}</span>`:''}</button>`}).join('')}
const picker=()=>`<div class="lv" role="group" aria-label="نوع الاختبار">${['b','a','m'].map(k=>`<button data-a="lv" data-v="${k}" class="${S.lv===k?'p':''}" aria-pressed="${S.lv===k}">${LV[k].n}</button>`).join('')}</div>`;
function form(){
  const p=who(S.id),ts=p?testsOf(p):[];
  return `<div class="bar" aria-label="الصفحات"><button data-a="back">السباحين</button>${(S.lv?[1,...LV[S.lv].pages.map((_,i)=>i+2)]:[1]).map(n=>`<button data-a="jump" data-n="${n}">صفحة ${n}</button>`).join('')}</div>
  <div class="wrap"><div class="who"><h2>${esc(val('name')||'سباح جديد')}</h2><p class="mut">${[p?.code&&'كود '+p.code,p?.branch].filter(Boolean).map(esc).join('، ')}</p>
  ${ts.length?`<div class="row" style="margin-top:8px"><select id="pick" aria-label="تاريخ الاختبار"><option value="" ${S.tid?'':'selected'}>اختبار جديد</option>${ts.map(t=>`<option value="${esc(t.id)}" ${t.id===S.tid?'selected':''}>${tl(lvOf(t))} ${fmt(t.date)}</option>`).join('')}</select>${S.tid?'<button data-a="delTest">امسح الاختبار ده</button>':''}</div>`:''}${S.tid?'':`<p style="margin:12px 0 6px;font-weight:700">نوع الاختبار</p>${picker()}`}</div>
  ${S.lv==='m'?page1m():page1()}${S.lv?LV[S.lv].pages.map((ts,i)=>page(i+2,LV[S.lv].titles?.[i]||(i<2?'(FLEXIBILITY TEST)':'FITNESS TEST'),ts.map(t=>t.m?mtable(t):table(t)).join(''))).join(''):`<div class="who"><p style="margin-bottom:8px;font-weight:700">اختار نوع الاختبار عشان الصفحات تظهر</p>${picker()}</div>`}
  ${p?.own?'<p class="pad" style="padding-bottom:14px"><button data-a="delSwim">امسح السباح</button></p>':''}<div style="height:76px"></div></div>
  <div class="save"><div class="wrap pad"><span class="mut">${S.tid?`${tl(S.lv)} ${fmt(tests.find(t=>t.id===S.tid)?.date)}`:'اختبار جديد'+(S.lv?' '+LV[S.lv].n:'')}</span><button class="p" data-a="save">احفظ</button></div></div>`}
// أول مرة بس: اللينك اللي فيه #setup=... بيخلّيه يختار الرقم السري. بعد كده بيكتب الرقم مرة واحدة على كل موبايل.
const loginView=()=>`<div class="home"><form class="wrap pad"><h1>(أحضر يا سباح)</h1>${S.setup?'<p style="margin-bottom:12px">اختار رقم سري للاختبار، 6 أرقام أو أكتر. مش لازم يبقى نفس رقم صفحة الحضور.</p>':''}<label for="pin">${S.setup?'الرقم السري الجديد':'الرقم السري بتاع الاختبار'}</label><input id="pin" type="password" inputmode="numeric" autocomplete="${S.setup?'new':'current'}-password">${S.setup?'<label for="pin2">اكتبه تاني</label><input id="pin2" type="password" inputmode="numeric" autocomplete="new-password">':''}<button class="p" style="width:100%;margin-top:12px">${S.setup?'احفظ الرقم وافتح':'افتح'}</button><p role="alert" class="err">${esc(S.msg)}</p></form><img src="logo.png" alt="Abdalla Gaber Fitness Coach"></div>`;
function render(){$('app').innerHTML=S.view==='login'?loginView():S.view==='form'?form():list();if(S.view==='form'){signature();alerts()}}
// New data must never redraw a form that is open.
function refresh(){note();if(S.view!=='list')return;if(document.activeElement===$('q')&&$('rows'))$('rows').innerHTML=rows();else{const y=$('rows')?.scrollTop||0;render();if($('rows'))$('rows').scrollTop=y}}
function open(id,tid){
  const p=who(id);if(!p)return go({view:'list'});
  const d=docOf(p),ts=testsOf(p);let x=tid===''?null:ts.find(t=>t.id===tid)||ts[0],t=x?JSON.parse(JSON.stringify(x.t||{})):{},dt=false,lv=x?lvOf(x):'';tid=x?.id||'';
  try{const k=JSON.parse(localStorage.getItem(DK)||'null');if(k&&p.ids.includes(k.id)&&k.t&&(!k.tid||ts.some(z=>z.id===k.tid))){t=k.t;lv=lvOf(k);tid=k.tid||'';dt=true;toast('رجّعنا الاختبار اللي ما اتحفظش')}}catch{}
  go({view:'form',id:d?.id||p.ids[0],tid,base:p.f,f:{...d?.f},sign:d?.sign||'',lv,t,df:false,dt});
}
async function write(fn,ok){
  if(!db){toast('الحفظ مش متاح دلوقتي. استنى لما السباحين يحمّلوا وجرّب تاني.');return false}
  if(busy)return false;busy=true;const b=document.querySelector('.save .p');if(b){b.disabled=true;b.textContent='بيحفظ…'}
  try{await fn();toast(ok);return true}
  catch(e){if(e.message!=='pin')toast(e.msg||'ما اتحفظش. راجع النت وجرّب تاني، اللي كتبته لسه موجود.');return false}
  finally{busy=false;if(b&&b.isConnected){b.disabled=false;b.textContent='احفظ'}}
}
const put=(arr,o)=>{const i=arr.findIndex(z=>z.id===o.id);i<0?arr.push(o):arr[i]=o};
const leave=async()=>!(S.df||S.dt)||await ask('فيه حاجات ما اتحفظتش. تخرج من غير حفظ؟','اخرج من غير حفظ');
const mark=(r,i)=>document.querySelectorAll(`[data-r="${r}"]`).forEach(e=>{const on=+e.dataset.i===i;e.parentNode.className=on?'on':'';if(e.tagName==='BUTTON')e.setAttribute('aria-pressed',on);else if(!on)e.value=''});
const A={
 dd(){dd=!dd;$('panel').hidden=!dd;$('dd').setAttribute('aria-expanded',dd)},
 open(b){dd=false;q='';open(b.dataset.id)},
 new(){dd=false;go({view:'form',id:'',tid:'',base:{},f:{},sign:'',lv:'',t:{},df:false,dt:false})},
 async lv(b){const v=b.dataset.v;if(v===S.lv)return;const lost=Object.keys(S.t).filter(k=>!inLevel(v,k));
  if(lost.length&&!await ask(`فيه نتايج مش موجودة في ${v==='m'?LV.m.n:'اختبار ال'+LV[v].n} وهتتمسح. تكمّل؟`,'كمّل'))return;
  lost.forEach(k=>delete S.t[k]);S.lv=v;if(S.dt)keep();const y=scrollY;render();scrollTo(0,y)},
 async back(){if(await leave()){drop();go({view:'list'})}},
 jump(b){$('page-'+b.dataset.n).scrollIntoView()},
 clear(){S.sign='';S.df=true;signature()},
 mark(b){const r=b.dataset.r,i=+b.dataset.i;if(S.t[r]?.c===i){delete S.t[r];mark(r,-1)}else{S.t[r]={c:i,x:''};mark(r,i)}S.dt=true;keep();alerts()},
 opt(b){const k=b.dataset.k,v=b.dataset.v;let p=parts(k);p=p.includes(v)?p.filter(x=>x!==v):b.dataset.m?[...p,v]:[v];$('f-'+k).value=S.f[k]=p.join('، ');S.df=true;opts(k)},
 async save(){
  if(!val('name').trim()){toast('اكتب اسم السباح');$('f-name').focus();return}
  if(!S.df&&!S.dt){toast('مفيش حاجة جديدة تتحفظ');return}
  if(!db)return void write();
  const p=S.id?who(S.id):null,sref=S.id?db.collection('swimmers').doc(S.id):db.collection('swimmers').doc(),old=people.find(d=>d.id===S.id);
  const person=JSON.parse(JSON.stringify({f:S.f,sign:S.sign,base:S.base,code:p?.code||'',branch:p?.branch||'',own:p?!!p.own:true,at:old?.at||Date.now()}));
  const has=S.dt&&(Object.keys(S.t).length||S.tid),tref=has?(S.tid?db.collection('tests').doc(S.tid):db.collection('tests').doc()):null,prev=tests.find(t=>t.id===S.tid);
  const test=has?{swimmerId:sref.id,name:val('name'),date:prev?.date||today(),savedAt:prev?.savedAt||Date.now(),lv:S.lv,t:JSON.parse(JSON.stringify(S.t))}:null;
  if(await write(async()=>{if(S.df||!old)await sref.set(person);if(has)await tref.set(test)},'اتحفظ')){
   put(people,{...person,id:sref.id});if(has)put(tests,{...test,id:tref.id});drop();
   const y=scrollY;S={...S,id:sref.id,tid:has?tref.id:S.tid,df:false,dt:false};render();scrollTo(0,y)}},
 async delTest(){const id=S.tid,sid=S.id;if(!await ask('تمسح الاختبار ده؟ مش هينفع يرجع.','امسح الاختبار'))return;if(await write(()=>db.collection('tests').doc(id).delete(),'الاختبار اتمسح')){drop();tests=tests.filter(t=>t.id!==id);open(sid)}},
 async delSwim(){const id=S.id,ts=testsOf(who(id));if(!await ask('تمسح السباح وكل اختباراته؟ مش هينفع يرجع.','امسح السباح'))return;
  if(await write(async()=>{for(const t of ts)await db.collection('tests').doc(t.id).delete();await db.collection('swimmers').doc(id).delete()},'السباح اتمسح')){drop();people=people.filter(d=>d.id!==id);tests=tests.filter(t=>t.swimmerId!==id);go({view:'list'})}}
};
const opts=k=>document.querySelectorAll(`[data-a=opt][data-k="${k}"]`).forEach(b=>{const on=parts(k).includes(b.dataset.v);b.className=on?'on':'';b.setAttribute('aria-pressed',on)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dd&&$('dd')){A.dd();$('dd').focus()}});
document.addEventListener('click',e=>{if(dd&&$('dd')&&!e.target.closest('#panel,#dd')){A.dd();return}const b=e.target.closest('[data-a]');if(b&&!busy)A[b.dataset.a](b)});
// Tapping an empty box puts a tick there and moves the row's mark; typing replaces the tick with a number.
document.addEventListener('focusin',e=>{const t=e.target;if(t.tagName!=='INPUT'||!t.dataset.r)return;const r=t.dataset.r,i=+t.dataset.i,v=S.t[r];
  if(v?.c!==i){S.t[r]={c:i,x:v?.x||'✓'};mark(r,i);t.value=S.t[r].x;S.dt=true;keep()}setTimeout(()=>{if(document.activeElement===t)t.select()},0)});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(t.id==='q'){q=t.value;$('rows').innerHTML=rows();return}
  if(d.f){S.f[d.f]=t.value;S.df=true;opts(d.f);return}
  if(d.w){if(t.value.trim())S.t[d.w]=t.value;else delete S.t[d.w];S.dt=true;keep();alerts();return}
  if(d.r){if(t.value.length>1&&t.value.includes('✓'))t.value=t.value.replace(/✓/g,'');if(t.value.trim())S.t[d.r]={c:+d.i,x:t.value};else delete S.t[d.r];t.parentNode.className=t.value.trim()?'on':'';S.dt=true;keep()}
});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='br'){branch=t.value;$('rows').innerHTML=rows()}
  if(t.id==='pick'){const id=S.id,v=t.value;if(await leave()){drop();open(id,v)}else t.value=S.tid}});

/* ---------- connection: every call carries the PIN, nothing but the PIN and an unsaved test stays on the phone ---------- */
let pin='',typed=false,loading=false,writes=0;
const PK='ft_pin',savePin=v=>{try{v?localStorage.setItem(PK,v):localStorage.removeItem(PK)}catch{}};
async function call(o){if(!API){const e=new Error('off');e.msg='الصفحة لسه مش متوصلة بالشيت.';throw e}const r=await fetch(API,{method:'POST',redirect:'follow',credentials:'omit',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'fitness',pin,...o})}),j=await r.json();
  if(j.badPin){login(j.msg);throw new Error('pin')}if(!j.ok){const e=new Error(j.error||'server');e.msg=j.msg;throw e}return j}
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('');
const store={collection:col=>({doc:(id=newId())=>({id,set:async data=>{writes++;await call({fn:'set',col,id,data})},delete:async()=>{writes++;await call({fn:'delete',col,id})}})})};
async function load(){
  if(loading||busy||!pin)return;loading=true;const w=writes;
  try{const d=await call({fn:'load'});db=store;savePin(pin);got.sheet=got.s=got.t=1;
    if(w===writes){people=d.swimmers;tests=d.tests}   // a reply sent before a save must not undo it
    const r=readSheet(d.values);if(r)roster=r;sheetMsg=r?'':'عناوين الأعمدة في الشيت اتغيرت ومش قادر أقراه.';dbMsg='';refresh()}
  catch(e){if(e.message!=='pin'){if(!db&&typed&&e.msg&&S.view==='list')return login(e.msg);dbMsg=e.msg||'البيانات ماوصلتش. اتأكد إن النت شغال، وهيحاول تاني لوحده.';refresh()}}
  finally{loading=false}
}
function login(msg){pin='';savePin('');db=null;if(S.view==='form'&&(S.df||S.dt)){keep()}S={view:'login',msg:msg||''};render()}
setInterval(()=>{if(!document.hidden)load()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
document.addEventListener('submit',async e=>{e.preventDefault();const v=digits($('pin').value).trim();if(!v||busy)return;
  const say=m=>{document.querySelector('.err').textContent=m};
  if(S.setup){
    if(!/^\d{6,}$/.test(v))return say('الرقم لازم يبقى 6 أرقام أو أكتر.');
    if(digits($('pin2').value).trim()!==v)return say('الرقمين مش زي بعض.');
    busy=true;say('بيحفظ…');
    try{await call({fn:'setup',code:S.setup,newPin:v})}catch(x){if(x.message==='done'){history.replaceState(null,'',location.pathname);login(x.msg)}else if(x.message!=='pin')say(x.msg||'الرقم ما اتحفظش. اتأكد إن النت شغال وجرّب تاني.');return}finally{busy=false}
    history.replaceState(null,'',location.pathname);
  }
  // Kept right away, so leaving before the first answer does not ask again. A wrong PIN is removed by login().
  pin=v;typed=true;savePin(v);navigator.storage?.persist?.().catch(()=>{});S={view:'list'};render();load()});
const setup=/^#setup=(\w+)$/.exec(location.hash)?.[1];
try{pin=localStorage.getItem(PK)||''}catch{}
// A phone that already signed in stays signed in, also when it opens the activation link again.
if(setup&&pin)history.replaceState(null,'',location.pathname);
if(setup&&!pin){S={view:'login',msg:'',setup};render()}else if(pin){render();load()}else login();
}
