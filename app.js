'use strict';
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let posts=[],site={},state='load',topic='',shown=null;
const pills=()=>{const used=[...new Set(posts.map(p=>p.topic).filter(Boolean))],k=JSON.stringify(used);if(k===shown)return;shown=k;$('ft').hidden=!used.length;
 $('ft').innerHTML=['',...used].map(t=>`<button data-t="${esc(t)}" aria-pressed="${t===topic}">${esc(t||'הכל')}</button>`).join('')};
const ICON={
'MDR':'<path d="M112 62h112M112 88h70M112 114h56M112 140h64"/><circle cx="232" cy="116" r="34"/><path d="M257 141l28 28M218 116l10 10 18-20"/>',
'Web':'<rect x="120" y="50" width="160" height="112" rx="9"/><path d="M120 78H280M134 64h.1M146 64h.1M158 64h.1M184 104l-18 17 18 17M216 104l18 17-18 17"/>',
'Reversing':'<rect x="172" y="40" width="56" height="30" rx="5"/><rect x="112" y="96" width="56" height="30" rx="5"/><rect x="232" y="96" width="56" height="30" rx="5"/><rect x="172" y="150" width="56" height="30" rx="5"/><path d="M186 70L148 96M214 70L252 96M148 126L186 150M252 126L214 150"/>',
'Fuzzing':'<path d="M90 110h34l10-34 14 72 15-98 16 122 15-84 13 48 12-26h91"/>',
'ניתוח CVE':'<ellipse cx="200" cy="120" rx="38" ry="48"/><path d="M200 72v96M176 80c2-34 46-34 48 0M182 52l-14-16M218 52l14-16M164 104l-32-16M162 124h-36M168 146l-28 20M236 104l32-16M238 124h36M232 146l28 20"/>',
'CTF':'<path d="M156 182V42M156 50c32-18 54 18 96 0v66c-42 18-64-18-96 0"/>',
'IoT וקושחה':'<rect x="118" y="116" width="164" height="50" rx="9"/><path d="M146 116V62M254 116V62M142 142h.1M160 142h.1M178 142h.1M216 142h42M180 84c12-12 28-12 40 0M166 68c20-20 48-20 68 0"/>',
'כלים שבניתי':'<rect x="114" y="46" width="172" height="122" rx="9"/><path d="M140 82l22 20-22 20M176 126h42"/>',
'יומן למידה':'<path d="M200 66c-20-16-54-18-82-12v106c28-6 62-4 82 12 20-16 54-18 82-12V54c-28-6-62-4-82 12ZM200 66v106M140 84c14-2 28 0 38 4M140 108c14-2 28 0 38 4M222 88c10-4 24-6 38-4M222 112c10-4 24-6 38-4"/>'};
const art=(t,seed)=>{let n=0;for(const c of String(seed))n=(n*31+c.charCodeAt(0))%997;let g='';
 for(let i=0;i<11;i++){let d='';for(let x=-20;x<=420;x+=20)d+=(d?'L':'M')+x+' '+(i*24-10+Math.sin(x/62+n+i*.35)*16+Math.sin(x/27+n*2-i*.5)*7).toFixed(1);g+=`<path d="${d}" stroke-width="${i%4?1:2.2}"/>`}
 return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#1b8780" opacity=".7" stroke-linejoin="round">${g}</g><circle cx="200" cy="110" r="98" fill="#062524" opacity=".88"/><g fill="none" stroke="#5ff0e2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${Object.hasOwn(ICON,t)?ICON[t]:ICON['יומן למידה']}</g></svg>`};
const nice=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('he-IL',{day:'numeric',month:'long',year:'numeric'}):''};
const inl=s=>s.split(/(`[^`]+`)/).map(p=>/^`[^`]+`$/.test(p)?`<code>${esc(p.slice(1,-1))}</code>`:esc(p).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,'<a href="$2" rel="noopener noreferrer" target="_blank">$1</a>')).join('');
const okI=i=>/^[\w-]{1,64}\.(png|jpe?g|webp)$/.test(i||''),src=i=>'img/'+i;
const md=t=>{let out='',para=[],li=[];const flush=()=>{if(para.length)out+=`<p dir="auto">${para.map(inl).join('<br>')}</p>`;if(li.length)out+=`<ul>${li.map(x=>`<li>${inl(x)}</li>`).join('')}</ul>`;para=[];li=[]};
 const L=String(t||'').split(/\r?\n/);
 for(let i=0;i<L.length;i++){const l=L[i];let m;
  if(/^```/.test(l)){flush();const c=[];while(++i<L.length&&!/^```/.test(L[i]))c.push(L[i]);out+=`<pre tabindex="0"><code>${esc(c.join('\n'))}</code></pre>`}
  else if(m=/^(#{1,3})\s+(.*)/.exec(l)){flush();const h=m[1].length<3?2:3;out+=`<h${h}>${inl(m[2])}</h${h}>`}
  else if(m=/^[-*]\s+(.*)/.exec(l)){if(para.length)flush();li.push(m[1])}
  else if((m=/^!\[([^\]]*)\]\(img:([\w-]+)\)\s*$/.exec(l))&&okI(m[2])){flush();out+=`<figure><img src="${src(m[2])}" alt="${esc(m[1])}">${m[1]?`<figcaption dir="auto">${esc(m[1])}</figcaption>`:''}</figure>`}
  else if(m=/^>\s?(.*)/.exec(l)){flush();out+=`<blockquote>${inl(m[1])}</blockquote>`}
  else if(!l.trim())flush();else{if(li.length)flush();para.push(l)}}
 flush();return out};
const okF=f=>/^lab\/[\w-]+\.(log|txt|xlsx)$/.test(f||'');
const web=u=>/^https:\/\/(www\.)?(github|linkedin)\.com\//.test(u||'');
const lab=l=>`<section class="lab" id="lab"><h2>עשו זאת בעצמכם</h2><p>${esc(l.intro)}</p><div class="acts">${okF(l.file)?`<a class="btn go" href="${esc(l.file)}" download="${esc(l.name)}">הורדת קובץ הלוג (${esc(l.size)})</a>`:''}</div>${l.note?`<p class="soft">${esc(l.note)}</p>`:''}
<h3>איך מתחילים</h3><p>${esc(l.how)}</p><pre tabindex="0"><code>${esc(l.cmd)}</code></pre>
<h3>שאלות לחקירה</h3><ol>${(l.qs||[]).map(x=>`<li>${esc(x.q)}<details><summary>לתשובה</summary><span dir="auto">${esc(x.a)}</span></details></li>`).join('')}</ol><div class="notes"><label for="mine">ההערות שלי לחקירה</label><p class="soft">נשמר רק בדפדפן שלכם, ואף אחד אחר לא רואה את זה.</p><textarea id="mine" dir="auto" maxlength="20000"></textarea><div class="acts"><button id="copy">העתקה</button><button id="wipe">ניקוי</button></div><p id="nmsg" role="status"></p></div></section>`;
const PIC={bad:'M-12 6c0-22 24-22 24 0ZM-17 6H17M-6 13h.1M6 13h.1',wall:'M-15-12H15V12H-15ZM-15 0H15M0-12V0M-7 0V12M8 0V12',mail:'M-16-11H16V11H-16ZM-16-11L0 3L16-11',pc:'M-16-13H16V7H-16ZM-7 14H7M0 7V14',key:'M-4 0a7 7 0 1 0-14 0a7 7 0 1 0 14 0ZM-4 0H16V7M9 0V5',many:'M-17-13H5V2H-17ZM-5-5H17V10H-5ZM0 15H12',disk:'M-14-10c0-7 28-7 28 0V10c0 7-28 7-28 0ZM-14-10c0 7 28 7 28 0M-14 0c0 7 28 7 28 0',cloud:'M-11 10c-10 0-9-13 0-13c1-13 19-13 20 0c10 0 10 13 1 13Z'};
const steps=p=>p.story?.steps||[];
let at=0,atId='',openLab=false,ans={};
const mapOf=(st,i)=>{const N=Object.fromEntries((st.nodes||[]).map(n=>[n.id,n]));if(!st.nodes?.length)return '';
 const S=st.steps,cur=S[i],has=(k,id)=>S.slice(0,i+1).some(x=>(x[k]||[]).includes(id)),name=e=>e[0]+'>'+e[1],past=new Map();
 S.slice(0,i+1).forEach((x,j)=>(x.edges||[]).forEach(e=>past.set(name(e),[e,j===i])));
 const lines=[...past.values()].map(([e,now])=>{const a=N[e[0]],b=N[e[1]];if(!a||!b)return '';const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,k=(+e[2]||0),cx=(a.x+b.x)/2-dy/L*k,cy=(a.y+b.y)/2+dx/L*k,
  cut=(n,d)=>{const x=cx-n.x,y=cy-n.y,l=Math.hypot(x,y)||1,q=y/l>.5?d+24:d;return [n.x+x/l*q,n.y+y/l*q]},f=cut(a,33),t=cut(b,40);return `<path class="edge${now?' now':''}" marker-end="url(#ar)" d="M${f.map(v=>v.toFixed(1))}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${t.map(v=>v.toFixed(1))}"/>`}).join('');
 return `<svg viewBox="0 0 480 470" role="img" aria-label="מפת התקיפה בשלב הזה"><defs><marker id="ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#5ff0e2"/></marker></defs>${lines}${st.nodes.map(n=>`<g class="node${(cur.on||[]).includes(n.id)?' now':''}${has('hit',n.id)?' hit':''}" transform="translate(${+n.x||0} ${+n.y||0})"><circle r="30"/><path d="${Object.hasOwn(PIC,n.icon)?PIC[n.icon]:PIC.pc}"/><text y="51">${esc(n.label)}</text></g>`).join('')}${S.slice(0,i+1).some(x=>x.hit?.length)?'<text class="key" x="240" y="462">אדום: יש עדות לפריצה או להדבקה</text>':''}</svg>`};
const funnel=f=>`<div class="fun" role="img" aria-label="${esc(f.map(x=>x[0]+': '+x[1]).join(', '))}">${f.map(x=>`<div><span>${esc(x[0])}<b>${(+x[1]||0).toLocaleString('en-US')}</b></span><i data-width="${(100*(+x[1]||0)/(+f[0][1]||1)).toFixed(2)}"></i></div>`).join('')}</div>`;
const para=t=>String(t||'').split(/\n+/).map(q=>`<p dir="auto">${inl(q)}</p>`).join('');
const work=x=>x.how||x.cmd||x.drop?`<div class="work">${x.how||x.cmd?`<div><h3>איך בדקתי</h3>${x.how?para(x.how):''}${x.cmd?`<pre tabindex="0"><code>${esc(x.cmd)}</code></pre>`:''}</div>`:''}${x.drop?`<div><h3>מה סיננתי, ולמה</h3>${para(x.drop)}</div>`:''}</div>`:'';
const skills=k=>k?`<section class="skills"><h2>${esc(k.t)}</h2><dl>${(k.items||[]).map(x=>`<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>${k.mitre?.length?`<h3 class="gap">טכניקות שזיהיתי, לפי MITRE ATT&amp;CK</h3><ul>${k.mitre.map(x=>`<li><bdi>${esc(x[0])}</bdi> ${esc(x[1])}</li>`).join('')}</ul>`:''}${k.note?`<p class="soft">${esc(k.note)}</p>`:''}</section>`:'';
const scene=p=>{const st=p.story,S=st.steps,i=at,x=S[i],a=ans[i],last=i===S.length-1;
 return `<div class="scene">${x.funnel?.length?funnel(x.funnel):mapOf(st,i)}<div class="say" aria-live="polite">${x.time?`<time>${esc(x.time)}</time>`:''}<h2 dir="auto">${esc(x.t)}</h2>${String(x.x||'').split(/\n+/).map(q=>`<p dir="auto">${inl(q)}</p>`).join('')}${x.ask?`<div class="ask"><b>${esc(x.ask.q)}</b><div>${x.ask.o.map((o,j)=>`<button data-o="${j}" class="${a===undefined?'':j===x.ask.ok?'yes':j===a?'no':''}">${esc(o)}</button>`).join('')}</div>${a===undefined?'':`<p>${a===x.ask.ok?'נכון. ':'לא בדיוק. '}${esc(x.ask.why)}</p>`}</div>`:''}${x.log?`<details><summary>איך זה נראה בלוג</summary><pre>${esc(x.log)}</pre></details>`:''}</div></div>${work(x)}
 <div class="steps">${S.map((y,j)=>`<button data-s="${j}" aria-label="${esc('שלב '+(j+1)+': '+y.t)}" class="${j<i?'past':''}"${j===i?' aria-current="step"':''}></button>`).join('')}</div>
 <div class="walk"><button data-s="${i-1}"${i?'':' disabled class="gone"'}>הקודם</button><span>${i+1} מתוך ${S.length}</span>${last?(p.lab?'<button class="go" data-lab="1">עשו זאת בעצמכם</button>':'<button data-s="0">מההתחלה</button>'):`<button class="go" data-s="${i+1}">הבא</button>`}</div>`};
const bars=()=>document.querySelectorAll('[data-width]').forEach(e=>{e.style.width=(+e.dataset.width||0)+'%'});
const now=()=>posts.find(x=>x.id===location.hash.slice(1));
const go=(i,foc)=>{const p=now(),el=$('story');if(!p||!el||!steps(p)[i])return;at=i;el.innerHTML=scene(p);bars();if(foc)el.querySelector(foc)?.focus({preventScroll:true})};
const bodyOf=p=>{if(!steps(p).length)return rest(p);
 return `<section class="story" id="story" aria-label="הסיפור, שלב אחרי שלב">${scene(p)}</section>${skills(p.skills)}${p.lab?`<button class="go try" id="try" data-lab="1" aria-expanded="${openLab}"${openLab?' hidden':''}>עשו זאת בעצמכם</button><div id="more"${openLab?'':' hidden'}>${rest(p)}</div>`:rest(p)}`};
const rest=p=>p.lab?`${lab(p.lab)}<details class="sol"><summary>הפתרון שלי, שלב אחרי שלב</summary><div class="body">${md(p.text)}</div>${okF(p.lab.sol)?`<div class="acts"><a class="btn" href="${esc(p.lab.sol)}" download="${esc(p.lab.solName)}">הורדת ציר הזמן וה-IOC (Excel)</a></div>`:''}</details>`:`<div class="body">${md(p.text)}</div>`;
const byDate=(a,b)=>(b.date||'').localeCompare(a.date||'')||(b.at||0)-(a.at||0);
const box=(h,p)=>`<div class="empty"><div><h3>${h}</h3><p>${p}</p></div>${art('ניתוח CVE','hadas')}</div>`;
const list=()=>{
 pills();if(state==='load')return;
 if(!posts.length){$('list').innerHTML=box('הפוסטים לא נטענו','אפשר לרענן את הדף ולנסות שוב.');return}
 const q=$('q').value.trim().toLowerCase(),t=topic;
 const r=posts.filter(p=>(!t||p.topic===t)&&(!q||[p.title,p.sum,p.text,p.topic].join(' ').toLowerCase().includes(q)));
 $('list').innerHTML=r.map(p=>`<a class="row" href="#${esc(p.id)}">${okI(p.img)?`<img src="${src(p.img)}" alt="">`:art(p.topic,p.id)}<div><small>${esc(nice(p.date))}</small><h3 dir="auto">${esc(p.title)}</h3>${p.sum?`<p dir="auto">${esc(p.sum)}</p>`:''}<small>${esc(p.topic)}${p.video?' · כולל סרטון':''}${p.story?' · הסבר אינטראקטיבי':''}${p.lab?' · אפשר לנסות לבד':''}</small></div></a>`).join('')||'<p>לא נמצאו פוסטים מתאימים.</p>'};

const KEY='hadas-notes-';
const talk=()=>`<section class="talk"><h2>תגובות ושאלות</h2><p>מצאתם משהו שפספסתי, או שיש לכם דרך אחרת לחקור? אשמח לשמוע.</p><div class="acts">${web(site.linkedin)?`<a class="btn go" rel="noopener noreferrer" target="_blank" href="${esc(site.linkedin)}">להגיב בלינקדין</a>`:''}${web(site.comments)?`<a class="btn" rel="noopener noreferrer" target="_blank" href="${esc(site.comments)}">לכתוב תגובה ב-GitHub</a>`:''}</div></section>`;
const view=()=>{
 const id=location.hash.slice(1),isP=/^p-/.test(id),p=isP&&posts.find(x=>x.id===id);
 $('post').hidden=!isP;$('posts').hidden=$('hero').hidden=isP;document.title=p?p.title+' | הדס חוקרת חולשות':'הדס חוקרת חולשות';
 if(!isP)return;
 if(id!==atId){atId=id;at=0;openLab=false;ans={}}
 $('post').className=p&&steps(p).length?'wide':'';
 $('post').innerHTML=p?`<a class="btn" href="#posts">לכל הפוסטים</a><h1 dir="auto">${esc(p.title)}</h1><div class="meta">${esc(nice(p.date))} · ${esc(p.topic)}</div>${okI(p.img)?`<img class="cover" src="${src(p.img)}" alt="${esc(p.title)}">`:''}${bodyOf(p)}${talk()}`:`<p>${state==='load'?'טוענת את הפוסט…':'הפוסט הזה לא נמצא.'}</p><a class="btn" href="#posts">לכל הפוסטים</a>`;
 bars();if($('mine'))try{$('mine').value=localStorage.getItem(KEY+id)||''}catch{}
};
const save=()=>{try{const v=$('mine').value;v?localStorage.setItem(KEY+atId,v):localStorage.removeItem(KEY+atId);$('nmsg').textContent=v?'נשמר':''}catch{$('nmsg').textContent='הדפדפן לא מאפשר שמירה. כדאי להעתיק את ההערות לפני שסוגרים.'}};
$('post').addEventListener('input',e=>{if(e.target.id==='mine')save()});
$('post').onclick=async e=>{const D=e.target.dataset,i=e.target.id;
 if(i==='copy'){try{await navigator.clipboard.writeText($('mine').value);$('nmsg').textContent='הועתק'}catch{$('mine').select();$('nmsg').textContent='סימנתי את הטקסט, אפשר להעתיק אותו.'}return}
 if(i==='wipe'){if(e.target.textContent==='ניקוי'){e.target.textContent='בטוח למחוק?';return}$('mine').value='';save();e.target.textContent='ניקוי';return}
 if(D.s!==undefined){const w=e.target.closest('.walk');go(+D.s,w?'.walk .go':`.steps [data-s="${+D.s}"]`);const el=$('story');if(el.getBoundingClientRect().top<-40)el.scrollIntoView();return}
 if(D.o!==undefined){ans[at]=+D.o;return go(at,`[data-o="${+D.o}"]`)}
 if(D.lab){openLab=true;$('try').hidden=true;$('more').hidden=false;$('lab').scrollIntoView()}};
$('q').oninput=list;
$('ft').onclick=e=>{const t=e.target.dataset.t;if(t===undefined)return;topic=t;for(const b of $('ft').children)b.setAttribute('aria-pressed',b.dataset.t===t);list()};
addEventListener('keydown',e=>{if(!/^Arrow(Left|Right)$/.test(e.key)||!e.target.closest?.('#story'))return;e.preventDefault();go(at+(e.key==='ArrowLeft'?1:-1),'.walk .go')});
addEventListener('hashchange',()=>{view();if(/^#p-/.test(location.hash))scrollTo(0,0);else if(location.hash.length>1)$(location.hash.slice(1))?.scrollIntoView()});
const cv=$('cv'),cx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)');let last=0,seen=true;
const waves=t=>{const w=cv.clientWidth,h=cv.clientHeight,k=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.round(w*k)||cv.height!==Math.round(h*k)){cv.width=Math.round(w*k);cv.height=Math.round(h*k)}
 cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,w,h);
 for(let i=0;i<19;i++){const y0=i*h/17-20,a=Math.max(.05,.62*(1-y0/h)),big=i%4===1;cx.beginPath();
  for(let x=-10;x<=w+14;x+=12){const y=y0+Math.sin(x/210+i*.42+t/5200)*42+Math.sin(x/83-i*.8-t/7400)*17+Math.sin(x/390+i*.2+t/9000)*34;x<0?cx.moveTo(x,y):cx.lineTo(x,y)}
  cx.strokeStyle=`rgba(38,190,180,${big?a:a*.5})`;cx.lineWidth=big?2.6:1.2;cx.stroke()}};
const tick=t=>{if(calm.matches||!seen)return;if(t-last>40){last=t;waves(t)}requestAnimationFrame(tick)};
const eye=new IntersectionObserver(e=>{const was=seen;seen=e[0].isIntersecting;if(seen&&!was)requestAnimationFrame(tick)});eye.observe(cv);
const size=new ResizeObserver(()=>waves(last));size.observe(cv);requestAnimationFrame(tick);

const load=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f);return r.json()};
(async()=>{view();try{site=await load('data/site.json')}catch{}
 try{posts=(await load('data/posts.json')).sort(byDate);state='ok'}catch{state='err'}
 list();view()})();
}
