const SLA={P1:4,P2:8,P3:24,P4:72};
const COL={P1:'var(--p1)',P2:'var(--p2)',P3:'var(--p3)',P4:'var(--p4)'};
const H=36e5, now=Date.now();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let store={};
try{store=JSON.parse(localStorage.getItem('hdh')||'{}')}catch(e){}
let tickets=store.tickets||[
 {id:1004,title:'VPN drops every 10 minutes',user:'Mark Lee, Sales',cat:'Network / VPN',pri:'P2',desc:'Started after Windows update.',st:'open',at:now-10*H},
 {id:1003,title:'New hire laptop and accounts',user:'HR, onboarding',cat:'Access / Accounts',pri:'P3',desc:'Start date Monday.',st:'prog',at:now-5*H},
 {id:1002,title:'Payroll app down for whole team',user:'Finance team',cat:'Software',pri:'P1',desc:'Error 503 on login.',st:'open',at:now-2*H},
 {id:1001,title:'Printer on 3rd floor jammed',user:'Anna Ruiz, Admin',cat:'Printer',pri:'P4',desc:'',st:'done',at:now-30*H,done:now-26*H},
 {id:1000,title:'Outlook keeps asking for password',user:'Priya Shah, Finance',cat:'Microsoft 365',pri:'P3',desc:'Cleared cached credentials.',st:'done',at:now-50*H,done:now-44*H}];
let kb=store.kb||[
 {title:'Fix Outlook password prompts',cat:'Microsoft 365',body:'1. Close Outlook.\n2. Open Credential Manager and remove Office entries.\n3. Reopen Outlook and sign in with MFA.'},
 {title:'Reset a locked AD account',cat:'Access / Accounts',body:'1. Verify the user\u2019s identity.\n2. In Active Directory Users and Computers, unlock the account.\n3. Ask the user to sign in and confirm.'}];
const save=()=>{try{localStorage.setItem('hdh',JSON.stringify({tickets,kb}))}catch(e){}};
const $=id=>document.getElementById(id);
function left(t){const due=t.at+SLA[t.pri]*H,ms=due-Date.now();if(t.st==='done')return'';const h=Math.floor(Math.abs(ms)/H),m=Math.floor(Math.abs(ms)%H/6e4);return ms<0?`<span class="sla late">SLA breached ${h}h ${m}m ago</span>`:`<span class="sla">SLA: ${h}h ${m}m left</span>`}
function card(t){const nx={open:['prog','Start work'],prog:['done','Resolve']}[t.st];
 return `<article class="tk" style="border-left-color:${COL[t.pri]}"><div class="top"><span>#${t.id} · ${esc(t.cat)}</span><span class="tag" style="background:${COL[t.pri]}">${t.pri}</span></div><b>${esc(t.title)}</b><span style="font-size:13px;color:var(--soft)">${esc(t.user)}</span>${left(t)}<div class="acts">${nx?`<button data-mv="${t.id}" data-to="${nx[0]}">${nx[1]}</button>`:''}<button data-del="${t.id}" aria-label="Delete ticket ${t.id}">Delete</button></div></article>`}
function render(){
 const q=$('q').value.toLowerCase(),fp=$('fp').value;
 const vis=tickets.filter(t=>(!fp||t.pri===fp)&&(t.title+t.user+t.cat).toLowerCase().includes(q)).sort((a,b)=>a.pri.localeCompare(b.pri)||b.at-a.at);
 for(const s of['open','prog','done']){const l=vis.filter(t=>t.st===s);$('l-'+s).innerHTML=l.map(card).join('')||'<p class="empty">No tickets</p>';$('c-'+s).textContent=l.length}
 const open=tickets.filter(t=>t.st!=='done'),done=tickets.filter(t=>t.st==='done');
 $('s-open').textContent=open.length;$('s-done').textContent=done.length;
 $('s-late').textContent=open.filter(t=>t.at+SLA[t.pri]*H<Date.now()).length;
 $('s-avg').textContent=done.length?(done.reduce((a,t)=>a+(t.done-t.at),0)/done.length/H).toFixed(1)+'h':'–';
 const bars=(o,el)=>{const mx=Math.max(1,...Object.values(o));$(el).innerHTML=Object.entries(o).map(([k,v])=>`<div class="hb"><span>${esc(k)}</span><i style="width:${v/mx*100}%"></i><span>${v}</span></div>`).join('')};
 const bc={};tickets.forEach(t=>bc[t.cat]=(bc[t.cat]||0)+1);bars(bc,'b-cat');
 const bp={P1:0,P2:0,P3:0,P4:0};open.forEach(t=>bp[t.pri]++);bars(bp,'b-pri');
 const kq=$('kq').value.toLowerCase();
 $('kl').innerHTML=kb.filter(a=>(a.title+a.body+a.cat).toLowerCase().includes(kq)).map(a=>`<article class="card art"><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p><small>${esc(a.cat)}</small></article>`).join('')||'<p class="empty">No articles</p>';
}
$('f').addEventListener('submit',e=>{e.preventDefault();const id=Math.max(999,...tickets.map(t=>t.id))+1;
 tickets.push({id,title:$('f-title').value.trim(),user:$('f-user').value.trim(),cat:$('f-cat').value,pri:$('f-pri').value,desc:$('f-desc').value.trim(),st:'open',at:Date.now()});
 e.target.reset();$('f-pri').value='P3';save();render()});
$('k').addEventListener('submit',e=>{e.preventDefault();kb.unshift({title:$('k-title').value.trim(),cat:$('k-cat').value,body:$('k-body').value.trim()});e.target.reset();save();render()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.mv){const t=tickets.find(x=>x.id==b.dataset.mv);t.st=b.dataset.to;if(t.st==='done')t.done=Date.now();save();render()}
 if(b.dataset.del){tickets=tickets.filter(x=>x.id!=b.dataset.del);save();render()}});
['q','fp','kq'].forEach(i=>$(i).addEventListener('input',render));
const views=['tickets','dash','kb'];
function show(v){views.forEach(x=>{$('v-'+x).hidden=x!==v;$('t-'+x).classList.toggle('on',x===v)})}
views.forEach(v=>$('t-'+v).addEventListener('click',()=>show(v)));
$('csv').addEventListener('click',async()=>{const rows=[['ID','Title','Requested by','Category','Priority','Status']].concat(tickets.map(t=>[t.id,t.title,t.user,t.cat,t.pri,t.st]));
 const txt=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
 try{await navigator.clipboard.writeText(txt);$('csv').textContent='Copied as CSV'}catch(e){$('csv').textContent='Copy blocked'}setTimeout(()=>$('csv').textContent='Export CSV',1800)});
render();setInterval(render,60000);
// About this project pop-up
const about=document.getElementById('about');
document.getElementById('about-btn').addEventListener('click',()=>about.showModal());
document.getElementById('about-close').addEventListener('click',()=>about.close());
about.addEventListener('click',e=>{if(e.target===about)about.close()});