/* MI PROGRESO: solo LEE S.sessions. No escribe datos: los informes se recalculan del historial. */
(()=>{
let tab='inf',wk=null,ex='',per=4;
const asc=()=>[...S.sessions].sort((a,b)=>a.performed_at<b.performed_at?-1:1);
const monday=d=>addD(d,-((new Date(d+'T00:00:00Z').getUTCDay()+6)%7));
const today=()=>MV(new Date().toISOString()),sunday=()=>hoyNombre()=='domingo';
const names=ss=>[...new Map(ss.flatMap(s=>s.data.exercises.filter(e=>e.sets.some(z=>z.done)).map(e=>[nk(e.name),e.name]))).values()];
const pct=(a,b)=>b?(a-b)/b*100:0,sg=n=>(n>0?'+':'')+fmt1(n)+' %';
/* Puntaje: 1RM estimado (Epley) de la mejor serie; sin peso, repeticiones */
function recs(ss,name){return ss.map(s=>{const r=exRec(s,name);if(!r)return null;const e=s.data.exercises.find(z=>nk(z.name)==nk(name));
 let best=0,br=0;e.sets.filter(z=>z.done).forEach(z=>{const n=parseInt(z.reps)||0,v=r.w?e1(r.w,n):n;if(v>best){best=v;br=n}});
 return{...r,best,br,wk:monday(MV(s.performed_at)),planned:e.sets.length}}).filter(Boolean)}
const byWeek=rs=>[...rs.reduce((m,r)=>{const p=m.get(r.wk);if(!p||r.best>p.best)m.set(r.wk,r);return m},new Map()).values()];
/* Tendencia: últimas 3 semanas entrenadas y regresión lineal sobre todo el historial */
function trend(w){if(w.length<3)return{st:'POCOS DATOS',cls:'',long:null};
 const l=w.slice(-3),c=pct(l[2].best,l[0].best),x=w.map(p=>(Date.parse(p.wk)-Date.parse(w[0].wk))/6048e5),y=w.map(p=>p.best);
 const mx=x.reduce((a,b)=>a+b)/x.length,my=y.reduce((a,b)=>a+b)/y.length;
 const m=x.reduce((a,v,i)=>a+(v-mx)*(y[i]-my),0)/x.reduce((a,v)=>a+(v-mx)**2,0);
 return{st:c>2?'PROGRESO':c<-2?'RETROCESO':'ESTANCADO',cls:c>2?'up':c<-2?'dn':'',recent:c,long:my?m*4.33/my*100:0}}
/* Semana contra el último registro anterior: peso arriba con menos reps no cuenta solo como mejora */
function compare(c,b){if(!b)return{tag:'NUEVO',cls:'',d:0};const d=pct(c.best,b.best);
 return d>2?{tag:'AVANCE',cls:'up',d}:d<-2?{tag:'RETROCESO',cls:'dn',d}:{tag:'SIMILAR',cls:'',d}}
function tip(c,t){const s=[];
 if(t.st=='ESTANCADO')s.push('Tres semanas sin cambios claros: probá sumar 1 repetición por serie antes de subir el peso.');
 else if(t.st=='RETROCESO')s.push('Viene en baja: repetí un peso que domines y revisá descanso y recuperación.');
 else if(t.st=='PROGRESO')s.push('Buena tendencia: mantené la progresión.');
 if(c.n<c.planned)s.push(`Completaste ${c.n} de ${c.planned} series: priorizá terminarlas.`);return s.join(' ')}
function report(from){const to=addD(from,6),all=asc().filter(s=>MV(s.performed_at)<=to),T=weekTotals(from,to),P=weekTotals(addD(from,-7),addD(to,-7));
 const list=names(T.ss).map(n=>{const rs=recs(all,n),w=byWeek(rs),cur=w.at(-1),base=w.at(-2);
  return{n,rs,cur,base,c:compare(cur,base),t:trend(w),top:rs.reduce((a,r)=>r.best>a.best?r:a)}}).sort((a,b)=>b.c.d-a.c.d);
 return{from,to,T,P,list}}
const row=(a,b)=>`<div class="ln rowb"><span>${a}</span><b>${b}</b></div>`;
const rec=r=>`${fmt(r.w)} kg × ${fmt1(r.r)} rep. (${r.n} series)`;
const totals=(A,B)=>[['Entrenamientos','n'],['Series','sets'],['Repeticiones','reps'],['Volumen (kg)','vol']].map(([l,k])=>
 row(l,`${Math.round(A[k]).toLocaleString('es-UY')} <span class=muted>vs ${Math.round(B[k]).toLocaleString('es-UY')}${B[k]?' · '+sg(pct(A[k],B[k])):''}</span>`)).join('');
const graph=rs=>chart(rs.map(r=>({t:r.t,w:r.w,r:r.r})));
function volBars(){const m=new Map();asc().forEach(s=>{const k=monday(MV(s.performed_at));if(!m.has(k))m.set(k,weekTotals(k,addD(k,6)).vol)});
 const a=[...m].slice(-12),mx=Math.max(1,...a.map(x=>x[1]));
 return `<div class=card><h3>Volumen semanal</h3>${a.map(([k,v])=>`<div class="rowb muted"><span>${fdS(k)}</span><span>${Math.round(v).toLocaleString('es-UY')} kg</span></div><div class=bar><i style="width:${v/mx*100}%"></i></div>`).join('')}</div>`}
function inf(){const d=report(wk),open=wk==monday(today())&&!sunday(),L=d.list,has=L.filter(x=>x.base);
 if(!L.length)return `<p class=muted>Sin entrenamientos en la semana del ${fdS(d.from)}.</p>`;
 const up=has.filter(x=>x.c.tag=='AVANCE'),bad=L.filter(x=>x.c.tag=='RETROCESO'||x.t.st=='ESTANCADO'||x.t.st=='RETROCESO');
 const bal=has.length?`Avance en ${up.length} de ${has.length} ejercicios comparables; ${bad.length} estancados o en retroceso.`:'Primera semana registrada: todavía no hay comparación.';
 return `<div class=card><small class=muted>${open?'SEMANA EN CURSO (parcial)':'INFORME SEMANAL'} · ${fdS(d.from)} – ${fdS(d.to)}</small><h3>${bal}</h3>
 ${up.length?row('Mayor progreso',up.slice(0,3).map(x=>esc(x.n)+' '+sg(x.c.d)).join('<br>')):''}${bad.length?row('A revisar',bad.map(x=>esc(x.n)).join('<br>')):''}</div>
 <div class=card><h3>Contra la semana anterior</h3>${totals(d.T,d.P)}</div>`+L.map(x=>`<div class=card><div class=rowb><b>${esc(x.n)}</b><span class="tag ${x.c.cls}">${x.c.tag}</span></div>
 <div class=muted>Ahora: ${rec(x.cur)}${x.base?'<br>Antes: '+rec(x.base)+' · '+sg(x.c.d):''}<br>Volumen: ${Math.round(x.cur.vol).toLocaleString('es-UY')} kg<br>Récord: ${fmt(x.top.w)} kg × ${x.top.br} (${fdate(x.top.t)})<br>Tendencia: <span class="tag ${x.t.cls}">${x.t.st}</span>${x.t.long==null?'':' · histórica '+sg(x.t.long)+' por mes'}</div>
 <div style="margin-top:8px">${tip(x.cur,x.t)}</div><details><summary class=lk>Ver gráfico</summary>${graph(x.rs)}</details></div>`).join('')+
 '<p class=muted>El rendimiento combina peso y repeticiones (1RM estimado, fórmula de Epley; es orientativo, sobre todo con más de 12 repeticiones). Se compara la mejor serie de cada semana.</p>'}
const select=(v,opts,fn)=>`<select onchange="MP.${fn}(this.value)">${opts.map(([k,l])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
function view_(){const ss=asc();let h='<h2>Mi progreso</h2>';if(!ss.length)return h+'<p class=muted>Sin entrenamientos guardados.</p>';
 wk=wk||monday(today());h+=[['inf','Informe'],['his','Historial'],['gra','Gráficos'],['cmp','Comparar']].map(([k,l])=>`<button class=btn style="margin:0 6px 12px 0;padding:10px 12px${tab==k?';border-color:var(--ac)':''}" onclick="MP.tab('${k}')">${l}</button>`).join('');
 if(tab=='inf')return h+inf();
 if(tab=='his')return h+[...new Set(ss.map(s=>monday(MV(s.performed_at))))].reverse().map(k=>`<button class=day style="width:100%;min-height:0;margin-bottom:10px" onclick="MP.open('${k}')"><small>${fdS(k)} – ${fdS(addD(k,6))}</small>${weekTotals(k,addD(k,6)).n} entrenamiento(s)</button>`).join('');
 if(tab=='gra'){const n=names(ss);if(!n.includes(ex))ex=n[0]||'';return h+(ex?select(ex,n.map(x=>[x,x]),'ex')+`<div class=card style="margin-top:12px">${graph(recs(ss,ex))}</div>`:'')+volBars()}
 const end=today(),a=addD(end,1-7*per),pe=addD(a,-1),pa=addD(a,-7*per),A=weekTotals(a,end),B=weekTotals(pa,pe);
 return h+select(per,[[1,'7 días'],[4,'4 semanas'],[12,'12 semanas'],[26,'26 semanas']],'per')+`<div class=card style="margin-top:12px"><div class=muted>${fdS(a)} – ${fdS(end)} vs ${fdS(pa)} – ${fdS(pe)}</div>${totals(A,B)}</div>
 <div class=card><h3>Mejor serie por ejercicio</h3>${names(A.ss).map(n=>{const top=s=>Math.max(0,...recs(s,n).map(r=>r.best)),x=top(A.ss),y=top(B.ss);return row(esc(n),y?sg(pct(x,y)):'sin dato previo')}).join('')||'<div class=muted>Sin datos.</div>'}</div>`}
window.MP={tab:v=>{tab=v;if(v=='inf')wk=null;render()},open:k=>{wk=k;tab='inf';render();scrollTo(0,0)},ex:v=>{ex=v;render()},per:v=>{per=+v;render()}};
V.mi=view_;
const train=V.train;V.train=()=>{let h=train();if(!S.draft.day&&sunday()&&weekTotals(monday(today()),today()).n)
 h=h.replace('</h2>',`</h2><div class=card><h3>Tu informe semanal está listo</h3><button class="btn pri" onclick="MP.tab('inf');go('mi')">Ver informe</button></div>`);return h};
const base=render;render=function(){base();const n=$('nav');if(!n)return;
 n.insertAdjacentHTML('beforeend',`<button class="${view=='mi'?'on':''}" onclick="MP.tab('inf');go('mi')">Mi progreso</button>`);
 n.querySelectorAll('button').forEach(b=>b.style.fontSize='12.5px')};
if(S.user)render();
})();
