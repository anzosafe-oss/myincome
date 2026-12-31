
import {derive,random,b64,unb64,seal,open,valid,rotateArchive,deriveDeviceKey,wrapDeviceArchive,unwrapDeviceArchive} from "./vault.mjs?v=1.1.11";
import * as api from "./api.mjs?v=1.1.11";
(()=>{
"use strict";
const $=s=>document.querySelector(s), root=document.documentElement;
const APP_VERSION='1.1.11';
const icons={logo:'<path d="M3 19V5M3 19h18M6 15l4-5 4 3 6-7"/><path d="M15 6h5v5"/>',home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',chart:'<path d="M3 3v18h18M7 16v-4m5 4V8m5 8V5"/>',add:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8m-4-4h8"/>',history:'<path d="M3 12a9 9 0 1 0 3-7M3 4v5h5m4-2v5l3 2"/>',settings:'<path d="M10.4407 4.6639L10.5441 2.2582L13.4559 2.2582L13.5593 4.6639A7.5 7.5 0 0 1 16.0848 5.7100L17.8590 4.0820L19.9180 6.1410L18.2900 7.9152A7.5 7.5 0 0 1 19.3361 10.4407L21.7418 10.5441L21.7418 13.4559L19.3361 13.5593A7.5 7.5 0 0 1 18.2900 16.0848L19.9180 17.8590L17.8590 19.9180L16.0848 18.2900A7.5 7.5 0 0 1 13.5593 19.3361L13.4559 21.7418L10.5441 21.7418L10.4407 19.3361A7.5 7.5 0 0 1 7.9152 18.2900L6.1410 19.9180L4.0820 17.8590L5.7100 16.0848A7.5 7.5 0 0 1 4.6639 13.5593L2.2582 13.4559L2.2582 10.5441L4.6639 10.4407A7.5 7.5 0 0 1 5.7100 7.9152L4.0820 6.1410L6.1410 4.0820L7.9152 5.7100A7.5 7.5 0 0 1 10.4407 4.6639Z"/><circle cx="12" cy="12" r="3.1"/>',refresh:'<path d="M20 6v5h-5M4 18v-5h5"/><path d="M4.6 9a8 8 0 0 1 13-4l2.4 6M4 13l2.4 6A8 8 0 0 0 19.4 15"/>',lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h5"/>',gift:'<rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v8h14v-8M12 9v12M12 9C4 9 5 2 9 4c2 1 3 5 3 5Zm0 0c8 0 7-7 3-5-2 1-3 5-3 5Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',moon:'<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/>'};const ic=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';const momentumMark='<svg viewBox="0 0 100 100" aria-hidden="true" fill="#7988ff"><path class="momentum-left" d="M19 30 Q19 24 24 26 L53 43 Q54 44 52 46 L30 73 Q29 74 27 74 H20 Q19 74 19 72 Z"/><path class="momentum-right" d="M36 73 L77 27 Q81 23 81 30 V72 Q81 74 79 74 H37 Q36 74 36 73Z"/></svg>';document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=x.dataset.icon==='logo'?momentumMark:ic(x.dataset.icon));
const months=['Ian','Feb','Mar','Apr','Mai','Iun','Iul','Aug','Sep','Oct','Nov','Dec'];const cats=['salary','prime','bonus','vouchers','other'];const entryCats=['salary','advance','settlement','prime','bonus','vouchers','other'];const names={salary:'Salariu',advance:'Avans',settlement:'Lichidare',prime:'Primă',bonus:'Bonus',vouchers:'Bonuri',other:'Alte venituri'};const entryKind=d=>d.type==='salary'&&['advance','settlement'].includes(d.salaryPart)?d.salaryPart:d.type;const hasNote=t=>t==='prime'||t==='bonus';const escapeNote=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const categoryColor={salary:'purple',prime:'pink',bonus:'red',vouchers:'amber',other:'blue'};const currentYear=new Date().getFullYear();const years=Array.from({length:Math.max(1,currentYear-2006+1)},(_,i)=>2006+i);let data=[];let year=currentYear,tab='home',mode='total',compare=currentYear-1,historyType='all',theme='dark';let isLocked=true,owner=null,key=null,vault=null,phase='auth',operation=0,busy=false,editId=null,lastMonth=0,lastType='salary',activity=Date.now();
const fmt=n=>new Intl.NumberFormat('ro-RO',{maximumFractionDigits:2}).format(n);const sum=(y,t)=>data.filter(d=>(y==='all'||d.year===+y)&&(!t||t==='rewards'&&['prime','bonus'].includes(d.type)||d.type===t)).reduce((a,d)=>a+Math.round(d.value*100),0)/100;const monthly=(y,t,j)=>data.filter(d=>d.year===y&&d.month===j&&(t==='total'||d.type===t)).reduce((a,d)=>a+Math.round(d.value*100),0)/100;const opts=(v)=>years.slice().reverse().map(y=>'<option '+(y===v?'selected':'')+'>'+y+'</option>').join('');const selector=()=>'<select id="year" class="select" aria-label="Anul">'+opts(year)+'</select>';const top=(a,b,extra=selector())=>'<div class="intro"><div><p class="eyebrow">'+a+'</p><h1>'+b+'</h1></div>'+extra+'</div>';
const delta=(a,b)=>{if(!b)return '—';let p=(a/b-1)*100;return (p>=0?'↑ +':'↓ ')+p.toFixed(1).replace('.',',')+'% față de '+(year-1)};const metric=(label,v,prior,icon,hero=false)=>'<div class="panel metric '+(hero?'hero':'')+'"><div class="metriclabel">'+label+'<span class="metricicon">'+ic(icon)+'</span></div><div class="metricval">'+fmt(v)+' <small>RON</small></div><div class="delta">'+delta(v,prior)+'</div></div>';
const segment=()=>'<div class="seg">'+[['total','Total'],['salary','Salariu'],['rewards','Prime/bonus'],['vouchers','Bonuri']].map(([m,l])=>'<button data-mode="'+m+'" class="'+(mode===m?'active':'')+'">'+l+'</button>').join('')+'</div>';
const chart=(id,h='')=>'<div class="chartbox '+h+'"><canvas class="chart" id="'+id+'" role="img" aria-label="Grafic interactiv al veniturilor"></canvas><div class="tooltip" hidden></div></div>';
const legendCats=ts=>ts.map(k=>'<span><i class="dot" style="background:var(--'+categoryColor[k]+')"></i>'+names[k]+'</span>').join('');
const chartCats=()=>mode==='total'?cats:mode==='rewards'?['prime','bonus']:[mode];
const breakdown=()=>{let t=sum(year),a=sum(year,'salary'),p=t?100*a/t:0,pos=0;let stops=cats.map((k,i)=>{let from=pos;pos+=t?sum(year,k)/t*100:0;return 'var(--'+categoryColor[k]+') '+from+'% '+(i===cats.length-1?100:pos)+'%'}).join(',');return '<div class="panel"><div class="heading"><div><h2>Structura veniturilor</h2><p>'+year+' · categorii</p></div></div><div class="donutwrap"><div class="donut" style="background:'+(t?'conic-gradient('+stops+')':'var(--panel2)')+'"></div><div class="donutcenter"><small>Salariu</small><b>'+Math.round(p)+'%</b></div></div><div class="breakdown">'+cats.map(k=>'<div class="breakrow" data-category="'+k+'"><i class="dot" style="background:var(--'+categoryColor[k]+')"></i>'+names[k]+'<strong>'+fmt(sum(year,k))+' RON</strong></div>').join('')+'</div></div>'};
let careerYear=null;
const career=()=>'<div class="panel wide career"><div class="heading"><div><h2>Evoluția salariului</h2><p>Venituri anuale · 2006–'+currentYear+' · RON</p></div><div style="text-align:right"><h2 id="careerSalary" style="color:var(--purple)">'+fmt(sum(careerYear??year,'salary'))+' RON</h2><small id="careerSalaryYear" class="muted">Salariu '+(careerYear??year)+'</small></div></div><div class="career-legend"><span><i class="dot"></i>Salariu</span><span><i class="dot" style="background:var(--pink)"></i>Prime și bonusuri</span></div><div class="career-scroll" tabindex="0" aria-label="Grafic pe ani, derulează orizontal"><div class="career-inner">'+chart('career')+'</div></div><p class="career-note">Glisează orizontal pentru a vedea toți anii.</p><div id="careerDetail" class="career-detail" aria-live="polite"></div></div>';
const dashResults=()=>'<div class="cards">'+metric('Venit total',sum(year),sum(year-1),'wallet',true)+metric('Salariu',sum(year,'salary'),sum(year-1,'salary'),'chart')+metric('Prime și bonusuri',sum(year,'rewards'),sum(year-1,'rewards'),'gift')+'</div><div class="grid"><div class="panel"><div class="heading"><div><h2>Venituri lunare</h2><p>'+year+' · RON</p></div>'+segment()+'</div>'+chart('monthly')+'<div class="legend">'+legendCats(chartCats())+'</div></div>'+breakdown()+'</div>'+career();
const dash=()=>top('Imaginea de ansamblu','Veniturile tale')+'<div id="dashboardResults">'+dashResults()+'</div>';
const compareLegend=()=>'<span><i class="dot"></i>'+year+'</span><span><i class="dot" style="background:var(--pink)"></i>'+compare+'</span>';
const analysis=()=>top('2006–'+currentYear+'','Analiză')+'<div class="cards">'+metric('Câștig cumulat',sum('all'),0,'wallet',true)+metric('Salariu cumulat',sum('all','salary'),0,'chart')+metric('Prime și bonusuri cumulate',sum('all','rewards'),0,'gift')+'</div>'+'<div id="analysisCareer">'+career()+'</div><section class="panel wide"><div class="heading"><div><h2>Compară doi ani</h2><p>Venit total pe categorii · RON</p></div><select id="compareYear" class="select" aria-label="Anul de comparație">'+opts(compare)+'</select></div>'+chart('compare')+'<div id="compareLegend" class="legend">'+compareLegend()+'</div></section>';
const monthSelect=()=>'<label class="field" for="incomeYear">An<select id="incomeYear" name="year">'+opts(year)+'</select></label><label class="field" for="incomeMonth">Lună<select id="incomeMonth" name="month">'+months.map((m,i)=>'<option value="'+i+'" '+(i===lastMonth?'selected':'')+'>'+m+'</option>').join('')+'</select></label>';
const moneyInput=(name,value='')=>'<input inputmode="decimal" name="'+name+'" id="income-'+name+'" type="number" min="0.01" max="10000000000" step="0.01" placeholder="0,00" value="'+value+'">';
const noteInput=(name,value='')=>'<label class="field income-note" for="income-'+name+'">Descriere (opțional)<textarea name="'+name+'" id="income-'+name+'" rows="2" maxlength="300" placeholder="Pentru ce a fost această sumă?">'+escapeNote(value)+'</textarea></label>';
const primeOccasions=['Paște','Concediu','Sf. Maria','Crăciun','Altele'];
function primeOccasionInput(value=''){
 const options=[...primeOccasions];
 if(value&&!options.includes(value))options.push(value);
 return '<label class="field" for="incomePrimeOccasion">Ocazia primei<select name="note_prime" id="incomePrimeOccasion"><option value="">Alege ocazia (opțional)</option>'+
  options.map(option=>'<option value="'+escapeNote(option)+'" '+(option===value?'selected':'')+'>'+escapeNote(option)+'</option>').join('')+
  '</select></label>';
}
const monthTotal=(y,m,kind)=>data.filter(d=>d.year===y&&d.month===m&&(!kind||entryKind(d)===kind)).reduce((a,d)=>a+Math.round(d.value*100),0)/100;
const monthSaved=(kind)=>'<small class="saved-value" data-saved-kind="'+kind+'">'+(monthTotal(year,lastMonth,kind)?'Salvat: '+fmt(monthTotal(year,lastMonth,kind))+' RON':'')+'</small>';
const incomeField=kind=>'<div class="income-cell '+(kind==='salary'?'full-salary':'')+'"><label class="field" for="income-amount_'+kind+'">'+names[kind]+moneyInput('amount_'+kind)+'</label>'+(kind==='prime'?primeOccasionInput():kind==='bonus'?noteInput('note_bonus'):'')+monthSaved(kind)+'</div>';
const add=()=>{
 const editing=editId&&data.find(d=>d.id===editId);
 if(editing){
  const kind=entryKind(editing);
  return '<div class="panel list-panel income-panel">'+top('Venituri','Modifică venit','')+'<form id="addform" class="formgrid" data-mode="edit">'+monthSelect()+'<label class="field" for="incomeType">Categorie<select name="type" id="incomeType">'+entryCats.map(k=>'<option value="'+k+'" '+(k===entryKind(editing)?'selected':'')+'>'+names[k]+'</option>').join('')+'</select></label><label class="field" for="income-value">Sumă (RON)'+moneyInput('value',editing.value)+'</label><div id="primeOccasionField" '+(kind==='prime'?'':'hidden')+'>'+primeOccasionInput(kind==='prime'?editing.note||'':'')+'</div><div id="incomeNoteField" '+(kind==='bonus'?'':'hidden')+'>'+noteInput('note',kind==='bonus'?editing.note||'':'')+'</div><p class="muted salary-part-hint" id="salaryPartHint" '+(['advance','settlement'].includes(entryKind(editing))?'':'hidden')+'>Suma va fi inclusă în salariul lunar.</p><button class="primary" id="saveIncome" type="submit">Salvează modificarea</button><button class="secondary" id="cancelEdit" type="button">Anulează</button></form></div>';
 }
 return '<div class="panel list-panel income-panel">'+top('Venituri','Adaugă venit','')+'<form id="addform" class="formgrid" data-mode="add">'+monthSelect()+'<div class="month-saved"><span>Total înregistrat în luna selectată</span><strong id="savedMonthTotal">'+fmt(monthTotal(year,lastMonth))+' RON</strong></div><div class="income-fields"><h2>Salariu <small>RON</small></h2>'+['salary','advance','settlement'].map(incomeField).join('')+'<p class="muted salary-part-hint">Dacă salariul este împărțit, completează Avans și Lichidare în loc de Salariu integral.</p><h2>Prime și alte venituri <small>RON</small></h2>'+['prime','bonus','vouchers','other'].map(incomeField).join('')+'</div><button class="primary" id="saveIncome" type="submit">Adaugă veniturile</button><button class="secondary" id="nextMonth" type="button">Luna următoare</button></form></div>';
};
const historyResults=()=>{
 const rows=data.filter(d=>d.year===year&&(historyType==='all'||d.type===historyType||entryKind(d)===historyType)).sort((a,b)=>b.month-a.month);
 const total=rows.reduce((value,d)=>value+Math.round(d.value*100),0)/100;
 const category=historyType==='all'?'Toate':names[historyType];
 return '<div class="history-summary" role="status" aria-live="polite"><div class="history-summary-label"><span>Total încasări</span><strong id="historyTotal">'+fmt(total)+' <small>RON</small></strong></div><div class="history-summary-detail"><span>'+category+' · '+year+'</span><span id="historyCount">Tranzacții · '+rows.length+'</span></div></div>'+
  (rows.length?'<ul class="history-list" role="list" aria-label="Înregistrări filtrate">'+rows.map(d=>'<li class="history-row"><div class="history-info"><div class="history-category"><i class="dot" aria-hidden="true" style="background:var(--'+categoryColor[d.type]+')"></i><strong>'+names[entryKind(d)]+'</strong></div><span class="history-date">'+months[d.month]+' '+d.year+'</span>'+(d.note&&hasNote(d.type)?'<span class="history-note">'+escapeNote(d.note)+'</span>':'')+'</div><div class="history-amount">'+fmt(d.value)+' <small>RON</small></div><div class="row-actions"><button class="secondary" data-edit="'+d.id+'">Modifică</button><button class="secondary" data-delete="'+d.id+'">Șterge</button></div></li>').join('')+'</ul>':'<p class="emptymsg">Nu există venituri în această perioadă.</p>');
};
const hist=()=>'<section class="panel history-panel list-panel">'+top('Toate înregistrările','Istoric','')+
  '<div class="history-filters"><label class="field" for="year">An'+selector()+'</label><label class="field" for="historyType">Categorie<select id="historyType" class="select"><option value="all" '+(historyType==='all'?'selected':'')+'>Toate</option>'+entryCats.map(k=>'<option value="'+k+'" '+(historyType===k?'selected':'')+'>'+names[k]+'</option>').join('')+'</select></label></div>'+
  '<div id="historyResults">'+historyResults()+'</div></section>';
const settings=()=>'<section class="panel list-panel settings-panel">'+top('Preferințe','Setări','')+'<div class="settings-group"><h2>Aspect</h2><div class="settingrow"><div><h3>Temă</h3><span class="muted">Aspectul aplicației</span></div><div class="theme-caps"><span id="darkLabel" class="'+(theme==='dark'?'current':'')+'">Dark</span><div class="theme-switch"><input id="theme-toggle" type="checkbox" role="switch" aria-label="Comută între Light și Dark" '+(theme==='light'?'checked':'')+'><label class="switch-track" for="theme-toggle" aria-hidden="true"><span class="switch-thumb"><span class="switch-shine night"></span><span class="switch-shine day"></span><span class="switch-icon"> <i style="--mx: -10.2px; --my: -12.8px; --sx: -12.8px; --sy: -12.8px; --dx: -17.4px; --dy: -1.0px"></i> <i style="--mx: -15.3px; --my: -10.2px; --sx: -15.3px; --sy: -15.3px; --dx: -3.7px; --dy: -8.2px"></i> <i style="--mx: -12.8px; --my: -10.2px; --sx: -7.6px; --sy: -5.1px; --dx: -14.9px; --dy: 5.4px"></i> <i style="--mx: -17.8px; --my: -7.6px; --sx: -15.3px; --sy: 0.0px; --dx: 1.5px; --dy: -1.8px"></i> <i style="--mx: -15.3px; --my: -7.6px; --sx: -7.6px; --sy: -2.5px; --dx: -5.8px; --dy: -12.0px"></i> <i style="--mx: -12.8px; --my: -7.6px; --sx: -5.1px; --sy: -7.6px; --dx: -21.4px; --dy: -8.9px"></i> <i style="--mx: -17.8px; --my: -5.1px; --sx: -17.8px; --sy: 0.0px; --dx: -6.8px; --dy: -16.1px"></i> <i style="--mx: -15.3px; --my: -5.1px; --sx: -10.2px; --sy: 0.0px; --dx: 3.2px; --dy: -10.6px"></i> <i style="--mx: -12.8px; --my: -5.1px; --sx: -5.1px; --sy: -5.1px; --dx: -13.6px; --dy: -18.6px"></i> <i style="--mx: -10.2px; --my: -5.1px; --sx: -5.1px; --sy: -2.5px; --dx: 13.2px; --dy: 5.9px"></i> <i style="--mx: -17.8px; --my: -2.5px; --sx: -20.4px; --sy: 0.0px; --dx: 2.3px; --dy: 3.2px"></i> <i style="--mx: -15.3px; --my: -2.5px; --sx: -7.6px; --sy: 0.0px; --dx: -21.8px; --dy: -6.6px"></i> <i style="--mx: -12.8px; --my: -2.5px; --sx: -7.6px; --sy: 2.5px; --dx: -5.3px; --dy: -13.1px"></i> <i style="--mx: -10.2px; --my: -2.5px; --sx: -5.1px; --sy: 0.0px; --dx: 11.6px; --dy: -5.2px"></i> <i style="--mx: -17.8px; --my: 0.0px; --sx: -7.6px; --sy: 5.1px; --dx: -18.5px; --dy: 12.3px"></i> <i style="--mx: -15.3px; --my: 0.0px; --sx: -5.1px; --sy: 2.5px; --dx: -18.0px; --dy: 15.3px"></i> <i style="--mx: -12.8px; --my: 0.0px; --sx: -5.1px; --sy: 5.1px; --dx: -6.1px; --dy: 3.3px"></i> <i style="--mx: -10.2px; --my: 0.0px; --sx: -2.5px; --sy: 0.0px; --dx: -8.3px; --dy: -0.5px"></i> <i style="--mx: -7.6px; --my: 0.0px; --sx: -2.5px; --sy: -2.5px; --dx: -12.9px; --dy: -16.5px"></i> <i style="--mx: -17.8px; --my: 2.5px; --sx: -12.8px; --sy: 12.8px; --dx: 4.2px; --dy: -4.5px"></i> <i style="--mx: -15.3px; --my: 2.5px; --sx: -5.1px; --sy: 7.6px; --dx: 4.3px; --dy: -6.9px"></i> <i style="--mx: -12.8px; --my: 2.5px; --sx: -2.5px; --sy: 2.5px; --dx: 12.2px; --dy: 14.9px"></i> <i style="--mx: -10.2px; --my: 2.5px; --sx: -2.5px; --sy: 5.1px; --dx: 5.7px; --dy: 11.2px"></i> <i style="--mx: -7.6px; --my: 2.5px; --sx: 0.0px; --sy: 2.5px; --dx: 1.2px; --dy: 9.3px"></i> <i style="--mx: -5.1px; --my: 2.5px; --sx: 0.0px; --sy: 0.0px; --dx: -13.6px; --dy: -0.1px"></i> <i style="--mx: -17.8px; --my: 5.1px; --sx: -15.3px; --sy: 15.3px; --dx: 2.1px; --dy: -4.2px"></i> <i style="--mx: -15.3px; --my: 5.1px; --sx: -2.5px; --sy: 7.6px; --dx: 9.9px; --dy: 16.9px"></i> <i style="--mx: -12.8px; --my: 5.1px; --sx: 0.0px; --sy: 5.1px; --dx: -6.1px; --dy: -1.6px"></i> <i style="--mx: -10.2px; --my: 5.1px; --sx: 0.0px; --sy: 7.6px; --dx: -3.9px; --dy: -0.1px"></i> <i style="--mx: -7.6px; --my: 5.1px; --sx: 0.0px; --sy: 10.2px; --dx: 15.3px; --dy: 0.6px"></i> <i style="--mx: -5.1px; --my: 5.1px; --sx: 2.5px; --sy: 5.1px; --dx: -16.1px; --dy: -10.8px"></i> <i style="--mx: -2.5px; --my: 5.1px; --sx: 2.5px; --sy: 2.5px; --dx: 8.2px; --dy: 19.0px"></i> <i style="--mx: 0.0px; --my: 5.1px; --sx: 2.5px; --sy: 7.6px; --dx: 1.4px; --dy: 3.5px"></i> <i style="--mx: 2.5px; --my: 5.1px; --sx: 5.1px; --sy: 5.1px; --dx: 4.7px; --dy: 11.4px"></i> <i style="--mx: 5.1px; --my: 5.1px; --sx: 7.6px; --sy: 5.1px; --dx: -5.0px; --dy: 6.7px"></i> <i style="--mx: 7.6px; --my: 5.1px; --sx: 7.6px; --sy: 2.5px; --dx: 7.2px; --dy: 6.4px"></i> <i style="--mx: -17.8px; --my: 7.6px; --sx: 0.0px; --sy: 15.3px; --dx: -15.4px; --dy: -4.5px"></i> <i style="--mx: -15.3px; --my: 7.6px; --sx: -2.5px; --sy: -5.1px; --dx: -9.7px; --dy: 15.3px"></i> <i style="--mx: -12.8px; --my: 7.6px; --sx: 0.0px; --sy: -2.5px; --dx: -8.2px; --dy: 4.8px"></i> <i style="--mx: -10.2px; --my: 7.6px; --sx: 0.0px; --sy: 17.8px; --dx: -8.8px; --dy: -6.0px"></i> <i style="--mx: -7.6px; --my: 7.6px; --sx: 5.1px; --sy: 7.6px; --dx: -14.8px; --dy: 15.2px"></i> <i style="--mx: -5.1px; --my: 7.6px; --sx: 2.5px; --sy: 0.0px; --dx: 9.4px; --dy: -2.0px"></i> <i style="--mx: -2.5px; --my: 7.6px; --sx: 5.1px; --sy: 2.5px; --dx: 7.7px; --dy: 9.0px"></i> <i style="--mx: 0.0px; --my: 7.6px; --sx: 5.1px; --sy: 0.0px; --dx: 15.8px; --dy: 17.8px"></i> <i style="--mx: 2.5px; --my: 7.6px; --sx: 7.6px; --sy: 0.0px; --dx: 0.6px; --dy: 18.9px"></i> <i style="--mx: 5.1px; --my: 7.6px; --sx: 12.8px; --sy: 12.8px; --dx: 21.7px; --dy: 9.1px"></i> <i style="--mx: 7.6px; --my: 7.6px; --sx: 10.2px; --sy: 0.0px; --dx: 19.0px; --dy: 1.9px"></i> <i style="--mx: -15.3px; --my: 10.2px; --sx: 0.0px; --sy: 20.4px; --dx: -8.0px; --dy: 0.4px"></i> <i style="--mx: -12.8px; --my: 10.2px; --sx: 2.5px; --sy: -2.5px; --dx: 10.5px; --dy: -9.2px"></i> <i style="--mx: -10.2px; --my: 10.2px; --sx: 0.0px; --sy: -5.1px; --dx: -16.9px; --dy: 11.9px"></i> <i style="--mx: -7.6px; --my: 10.2px; --sx: 5.1px; --sy: -2.5px; --dx: 9.3px; --dy: 1.7px"></i> <i style="--mx: -5.1px; --my: 10.2px; --sx: 2.5px; --sy: -5.1px; --dx: 11.5px; --dy: -13.7px"></i> <i style="--mx: -2.5px; --my: 10.2px; --sx: 7.6px; --sy: -2.5px; --dx: -6.0px; --dy: -4.9px"></i> <i style="--mx: 0.0px; --my: 10.2px; --sx: 15.3px; --sy: 15.3px; --dx: 2.5px; --dy: -3.7px"></i> <i style="--mx: 2.5px; --my: 10.2px; --sx: 15.3px; --sy: 0.0px; --dx: -8.6px; --dy: -2.5px"></i> <i style="--mx: 5.1px; --my: 10.2px; --sx: 17.8px; --sy: 0.0px; --dx: 21.1px; --dy: 19.4px"></i> <i style="--mx: -12.8px; --my: 12.8px; --sx: -2.5px; --sy: -7.6px; --dx: 4.6px; --dy: 0.8px"></i> <i style="--mx: -10.2px; --my: 12.8px; --sx: 0.0px; --sy: -7.6px; --dx: -10.7px; --dy: 17.1px"></i> <i style="--mx: -7.6px; --my: 12.8px; --sx: 5.1px; --sy: -5.1px; --dx: 0.9px; --dy: 10.0px"></i> <i style="--mx: -5.1px; --my: 12.8px; --sx: 7.6px; --sy: -5.1px; --dx: -14.5px; --dy: -7.5px"></i> <i style="--mx: -2.5px; --my: 12.8px; --sx: 2.5px; --sy: -7.6px; --dx: 12.3px; --dy: 11.5px"></i> <i style="--mx: 0.0px; --my: 12.8px; --sx: 5.1px; --sy: -7.6px; --dx: 15.2px; --dy: 4.9px"></i> <i style="--mx: 2.5px; --my: 12.8px; --sx: 20.4px; --sy: 0.0px; --dx: 5.0px; --dy: 6.5px"></i> <i style="--mx: -10.2px; --my: 15.3px; --sx: 0.0px; --sy: -10.2px; --dx: 9.6px; --dy: -5.0px"></i> <i style="--mx: -7.6px; --my: 15.3px; --sx: 0.0px; --sy: -15.3px; --dx: -0.3px; --dy: -7.6px"></i> <i style="--mx: -5.1px; --my: 15.3px; --sx: 12.8px; --sy: -12.8px; --dx: 12.1px; --dy: -15.9px"></i> <i style="--mx: -2.5px; --my: 15.3px; --sx: 0.0px; --sy: -17.8px; --dx: 6.3px; --dy: 14.7px"></i> <i style="--mx: 0.0px; --my: 15.3px; --sx: 15.3px; --sy: -15.3px; --dx: -11.0px; --dy: 3.2px"></i> <i style="--mx: 15.3px; --my: -17.8px; --sx: 0.0px; --sy: -20.4px; --dx: 10.1px; --dy: 0.7px"></i> <i style="--mx: 12.8px; --my: -17.8px; --sx: 15.3px; --sy: -15.3px; --dx: 11.9px; --dy: -18.0px"></i> <i style="--mx: 17.8px; --my: -17.8px; --sx: 15.3px; --sy: -15.3px; --dx: 7.3px; --dy: 5.8px"></i> <i style="--mx: 15.3px; --my: -20.4px; --sx: 15.3px; --sy: -15.3px; --dx: 23.5px; --dy: -23.0px"></i> <i style="--mx: 15.3px; --my: -15.3px; --sx: 15.3px; --sy: -15.3px; --dx: -4.0px; --dy: -22.8px"></i> <i style="--mx: 7.6px; --my: -12.8px; --sx: 12.8px; --sy: -12.8px; --dx: -9.4px; --dy: -9.3px"></i> <i style="--mx: 20.4px; --my: -5.1px; --sx: 20.4px; --sy: 0.0px; --dx: 0.5px; --dy: 11.0px"></i>                 </span></span></label></div><span id="lightLabel" class="'+(theme==='light'?'current':'')+'">Light</span></div></div></div><div class="settings-group"><h2>Securitate</h2><div class="settingrow"><div><h3>Blocare aplicație</h3><span class="muted">Arhivă criptată end-to-end</span></div><button class="secondary" id="lock2">Blochează</button></div><div class="settingrow"><div><h3>Dispozitiv memorat</h3><span class="muted">'+(rememberedOnDevice?'Acces cu parola contului':'Opțional, la următoarea autentificare')+'</span></div>'+(rememberedOnDevice?'<button class="secondary" id="forgetDevice">Elimină</button>':'')+'</div><div class="settingrow"><div><h3>Acces biometric</h3><span class="muted">'+(bioRemembered?'Autorizat pe acest browser':'Configurează la următoarea autentificare')+'</span></div>'+(bioRemembered?'<button class="secondary" id="forgetBio">Elimină</button>':'')+'</div><div class="settingrow"><div><h3>Parola contului</h3><span class="muted">Autentificare MyIncome</span></div><button class="secondary" id="changeAccount">Schimbă</button></div><div class="settingrow"><div><h3>Parola arhivei</h3><span class="muted">Recriptează toate veniturile</span></div><button class="secondary" id="changeVault">Schimbă</button></div></div><div class="settings-group"><h2>Date și sincronizare</h2><div class="settingrow"><div><h3>Export date</h3><span class="muted">Backup criptat · păstrează parola arhivei</span></div><button class="secondary" id="export">Backup</button></div><div class="settingrow"><div><h3>Restaurare</h3><span class="muted">Importă o arhivă criptată</span></div><button class="secondary" id="restore">Importă</button></div><div class="settingrow"><div><h3>Actualizare</h3><span class="muted">v1.1.11</span></div><button class="secondary" id="update">Sincronizează</button></div></div></section>';
const tabs=[['home','Acasă','home'],['analysis','Analiză','chart'],['add','Adaugă','add'],['history','Istoric','history'],['settings','Setări','settings']];
function render(){ $('#main').innerHTML='<div class="tab">'+({home:dash,analysis,add,history:hist,settings}[tab]())+'</div>';const nav=$('#nav');if(!nav.children.length)nav.innerHTML=tabs.map(([t,l,i])=>'<button class="nav" data-tab="'+t+'">'+ic(i)+'<span>'+l+'</span></button>').join('');nav.style.setProperty('--nav-index',tabs.findIndex(([t])=>t===tab));nav.querySelectorAll('.nav').forEach(b=>{let active=b.dataset.tab===tab;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});drawAll();updateKeyboardNav(); }
const syncMark='<svg class="sync-mark" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="sync-pop"><path class="sync-check" stroke-width="2.7" d="M7.5 17 L13.5 23 L24.5 10.5"/></g><g stroke-width="1.7"><path class="sync-ray" d="M22 5 L20 2"/><path class="sync-ray" d="M27.5 6 L30 3.5"/><path class="sync-ray" d="M28 11.5 L31 11.5"/></g></svg>';
function toast(s,success=false){
 const el=$('#toast');
 clearTimeout(window.toastTimer);clearTimeout(window.toastLeaveTimer);
 el.classList.remove('sync-toast','leaving');el.replaceChildren();el.hidden=true;
 if(success){
  el.innerHTML=syncMark;
  const label=document.createElement('span');label.className='sync-message';label.textContent=s;el.prepend(label);
  el.classList.add('sync-toast');
 }else{el.textContent=s}
 void el.offsetWidth;el.hidden=false;
 window.toastTimer=setTimeout(()=>{
  if(!success){el.hidden=true;return}
  el.classList.add('leaving');
  window.toastLeaveTimer=setTimeout(()=>{el.hidden=true;el.classList.remove('leaving')},235);
 },success?1650:2300);
}
const authAnimations=new Set();
function cancelAuthAnimations(){
 for(const animation of authAnimations){try{animation.cancel()}catch{}}
 authAnimations.clear();
}
function loginButtonLabel(){return phase==='auth'?'Autentificare':vault?'Deblochează arhiva':'Creează arhiva goală';}
function setLoginWorking(active,message=''){
 const button=$('#unlockButton');
 button.disabled=active;button.textContent=active?message:loginButtonLabel();
 button.classList.toggle('auth-working',active);
 $('#unlock').setAttribute('aria-busy',String(active));
}
function authAnimation(element,frames,options,owned){
 const animation=element.animate(frames,options);owned.push(animation);authAnimations.add(animation);return animation;
}
function releaseAuthAnimations(owned){
 for(const animation of owned){authAnimations.delete(animation);try{animation.cancel()}catch{}}
}
function motionAllowed(element){return !matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof element?.animate==='function';}
async function transitionAuthStage(g,apply){
 const card=$('#unlock'),stage=$('#authStage'),owned=[];
 let applied=false;
 const update=()=>{if(g!==operation||!isLocked)return false;apply();applied=true;return true;};
 if(!motionAllowed(stage)||!motionAllowed(card)||!card.getBoundingClientRect){return update();}
 try{
  // Do not focus the next password input; iOS owns the password/Face ID prompt.
  const exit=authAnimation(stage,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-5px)'}],{duration:140,easing:'ease-in',fill:'forwards'},owned);
  await exit.finished;
  if(g!==operation||!isLocked)return false;
  const previous=card.getBoundingClientRect().height;
  if(!update())return false;
  const next=card.getBoundingClientRect().height;
  // Animate card height alongside the incoming controls; max-height still follows
  // visualViewport, so a dismissing keyboard cannot push the form off screen.
  const enter=authAnimation(stage,[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.22,.85,.25,1)',fill:'both'},owned);
  exit.cancel();
  if(previous>0&&next>0&&Math.abs(previous-next)>1){
   const resize=authAnimation(card,[{height:previous+'px'},{height:next+'px'}],{duration:280,easing:'cubic-bezier(.22,.85,.25,1)'},owned);
   await Promise.allSettled([enter.finished,resize.finished]);
  }else await enter.finished;
  return g===operation&&isLocked;
 }catch(e){
  // Animation support or interruption must never prevent a verified login.
  if(g!==operation||!isLocked)return false;
  return applied||update();
 }finally{releaseAuthAnimations(owned);}
}
async function fadeLoginCard(g){
 const card=$('#unlock'),owned=[];
 if(!motionAllowed(card))return g===operation&&isLocked;
 try{
  const fade=authAnimation(card,[{opacity:1},{opacity:0}],{duration:160,easing:'ease-in',fill:'forwards'},owned);
  await fade.finished;
  // Keep the fill active until the overlay is visible, without a flash.
  return g===operation&&isLocked;
 }catch{return g===operation&&isLocked;}
 finally{if(g!==operation||!isLocked)releaseAuthAnimations(owned);}
}
function lock(){cancelAuthAnimations();if($('#passwordDialog').open)$('#passwordDialog').close();clearCredentialFields();if($('#restoreDialog').open)$('#restoreDialog').close();$('#restorePassword').value='';$('#restoreFile').value='';operation++;isLocked=true;busy=false;phase='auth';key=null;owner=null;vault=null;pendingDevice=null;rememberedOnDevice=false;pendingBio=null;bioRecord=null;bioRemembered=false;setRemember(false,false);$('#bioFields').hidden=true;root.classList.add('auth-locked');root.classList.remove('keyboard-open');updateKeyboardNav();hidePull();window.scrollTo(0,0);updateLockViewport();data=[];editId=null;careerYear=null;api.clear();$('#main').replaceChildren();$('#toast').hidden=true;$('#lockscreen').hidden=false;$('#app').inert=true;$('#app').hidden=true;$('#accountPassword').value='';$('#password').value='';$('#confirmPassword').value='';$('#error').hidden=true;$('#authFields').hidden=false;$('#vaultFields').hidden=true;$('#cancelLogin').hidden=true;setLoginWorking(false);$('#bioAction').classList.remove('bio-working');$('#email').required=true;$('#accountPassword').required=true;$('#password').required=false;$('#confirmPassword').required=false;}
let introRunning=false;
let pendingDevice=null,rememberedOnDevice=false,rememberSelected=false,rememberUnavailable='';
let pendingBio=null,bioRecord=null,bioRemembered=false;
function setRemember(selected,enabled){
 rememberSelected=!!selected&&!!enabled;
 const button=$('#rememberDevice');button.disabled=false;button.setAttribute('aria-disabled',String(!enabled));button.setAttribute('aria-checked',String(rememberSelected));
}
$('#rememberDevice').onclick=()=>{
 if(busy||phase!=='vault')return;
 if(!pendingDevice||pendingBio||bioRecord){showError(pendingBio||bioRecord?'Accesul biometric este configurat sau în curs.':'Memorarea cu parola contului nu este disponibilă. '+rememberUnavailable);return;}
 $('#error').hidden=true;setRemember(!rememberSelected,true);
};
function updateLockViewport(){
 const viewport=window.visualViewport;
 if(!viewport||!isLocked)return;
 root.style.setProperty('--lock-height',viewport.height+'px');
 root.style.setProperty('--lock-top',viewport.offsetTop+'px');
}
window.visualViewport?.addEventListener('resize',updateLockViewport);
window.visualViewport?.addEventListener('scroll',updateLockViewport);

// Keep bottom navigation out of the way of the mobile software keyboard.
// Some iOS versions leave the field focused when the keyboard is dismissed.
const mobileKeyboardMedia=matchMedia('(pointer:coarse), (hover:none) and (max-width:740px)');
const keyboardViewport=window.visualViewport;
const keyboardEditable=el=>!!el?.matches?.('#app textarea, #app input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]):not([readonly]):not([disabled])');
let keyboardBase=0,keyboardWidth=0,keyboardReduced=false,keyboardPending=false,keyboardBlurTimer;
function updateKeyboardNav(){
 const focused=keyboardEditable(document.activeElement);
 const height=keyboardViewport?.height||window.innerHeight||0,width=keyboardViewport?.width||window.innerWidth||0;
 const mobile=mobileKeyboardMedia.matches;
 if(isLocked||!mobile){root.classList.remove('keyboard-open');keyboardBase=height;keyboardWidth=width;keyboardReduced=false;keyboardPending=false;return;}
 if(!keyboardBase||Math.abs(width-keyboardWidth)>50){
  keyboardBase=Math.max(height,window.innerHeight||0);keyboardWidth=width;keyboardReduced=false;keyboardPending=focused;
 }
 const reduced=(focused||keyboardReduced||keyboardPending)&&keyboardBase-height>Math.max(100,keyboardBase*.15)&&(keyboardViewport?.scale||1)<1.1;
 if(reduced){keyboardReduced=true;keyboardPending=false;}
 else if(keyboardReduced){keyboardReduced=false;keyboardPending=false;keyboardBase=height;}
 else if(!focused){keyboardBase=height;keyboardPending=false;}
 root.classList.toggle('keyboard-open',reduced||(focused&&keyboardPending));
}
document.addEventListener('focusin',e=>{
 if(isLocked||!mobileKeyboardMedia.matches||!keyboardEditable(e.target))return;
 clearTimeout(keyboardBlurTimer);
 keyboardPending=true;root.classList.add('keyboard-open');updateKeyboardNav();
});
document.addEventListener('focusout',()=>{
 // Delay until the next focused element is known; keep the menu hidden
 // while the keyboard is animating down or focus is moving between fields.
 clearTimeout(keyboardBlurTimer);keyboardBlurTimer=setTimeout(updateKeyboardNav,0);
});
keyboardViewport?.addEventListener('resize',updateKeyboardNav);
window.addEventListener('resize',updateKeyboardNav);
mobileKeyboardMedia.addEventListener?.('change',updateKeyboardNav);

const deviceStorageKey=uid=>'myincome-trusted-device-v1:'+uid;
function readDevice(uid){
 try{const item=localStorage.getItem(deviceStorageKey(uid));return item&&item.length<=2048?JSON.parse(item):null}catch{return null}
}
function saveDevice(uid,record){
 try{const k=deviceStorageKey(uid),value=JSON.stringify(record);localStorage.setItem(k,value);return localStorage.getItem(k)===value}catch{return false}
}
function forgetDevice(uid){
 try{const k=deviceStorageKey(uid);localStorage.removeItem(k);return localStorage.getItem(k)===null}catch{return false}
}
const bioStorageKey=uid=>'myincome-biometric-v1:'+uid;
function readBio(uid){
 try{const item=localStorage.getItem(bioStorageKey(uid));return item&&item.length<=4096?JSON.parse(item):null}catch{return null}
}
function saveBio(uid,record){
 try{const k=bioStorageKey(uid),value=JSON.stringify(record);localStorage.setItem(k,value);return localStorage.getItem(k)===value}catch{return false}
}
function forgetBio(uid){
 try{localStorage.removeItem(bioStorageKey(uid));return localStorage.getItem(bioStorageKey(uid))===null}catch{return false}
}
function bioSupported(){return typeof PublicKeyCredential!=='undefined'&&typeof navigator.credentials?.create==='function'&&typeof navigator.credentials?.get==='function';}
function validBio(record,row){return !!(row&&record?.kind==='webauthn-prf'&&record.version===1&&record.archiveSalt===row.salt&&typeof record.credentialId==='string'&&record.credentialId.length>0&&record.credentialId.length<=2048);}
function refreshBioUI(){
 const available=bioSupported();$('#bioFields').hidden=!available;
 const usingBio=available&&!!(bioRecord||pendingBio);
 $('#rememberDevice').hidden=usingBio;$('#rememberHint').hidden=usingBio;
 if(!available)return;
 const btn=$('#bioAction');btn.disabled=false;
 if(bioRecord){btn.textContent='Deblochează cu Face ID / Touch ID';$('#bioHint').textContent='Poți folosi și parola arhivei.';}
 else if(pendingBio?.deviceKey){btn.textContent='Anulează configurarea biometrică';$('#bioHint').textContent='Pregătit. Introdu parola arhivei și apasă Deblochează pentru a salva autorizarea.';}
 else if(pendingBio){btn.textContent='Confirmă Face ID / Touch ID';$('#bioHint').textContent='Confirmă accesul pentru a obține cheia de criptare de pe dispozitiv.';}
 else{btn.textContent='Configurează Face ID / Touch ID';$('#bioHint').textContent='La prima activare este necesară și parola arhivei. Dispozitivul poate solicita codul său de deblocare.';}
}
function prfKey(credential){
 const result=credential?.getClientExtensionResults?.()?.prf?.results?.first;
 if(!result)return null;
 const raw=new Uint8Array(result);
 if(raw.length!==32){raw.fill(0);return null;}
 return crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']).finally(()=>raw.fill(0));
}
async function requestBioKey(record){
 const credId=unb64(record.credentialId);
 if(!credId.length||credId.length>1536)throw Error('Autorizare biometrică invalidă.');
 const credential=await navigator.credentials.get({publicKey:{challenge:random(32),rpId:new URL(location.href).hostname,allowCredentials:[{type:'public-key',id:credId}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:unb64(record.deviceSalt)}}}}});
 if(!credential||credential.type!=='public-key'||b64(new Uint8Array(credential.rawId))!==record.credentialId)throw Error('Passkey-ul nu corespunde autorizării locale.');
 const deviceKey=await prfKey(credential);
 if(!deviceKey)throw Error('Acest passkey nu oferă cheia PRF necesară criptării. Folosește parola arhivei.');
 return deviceKey;
}
$('#bioAction').onclick=async()=>{
 if(!bioSupported()||busy||introRunning||!isLocked||phase!=='vault')return;
 const g=operation,btn=$('#bioAction');$('#error').hidden=true;
 if(pendingBio?.deviceKey&&!bioRecord){pendingBio=null;setRemember(false,!!pendingDevice);refreshBioUI();return;}
 busy=true;btn.disabled=true;btn.classList.add('bio-working');btn.textContent=bioRecord?'Se verifică Face ID / Touch ID…':'Se pregătește accesul biometric…';setLoginWorking(true,'Se verifică…');
 try{
  if(bioRecord){
   const deviceKey=await requestBioKey(bioRecord);
   if(g!==operation)return;
   const candidate=await unwrapDeviceArchive(bioRecord,owner,vault.salt,deviceKey);
   const decoded=await open(candidate,owner,vault);if(g!==operation)return;
   key=candidate;data=decoded;bioRemembered=true;pendingDevice=null;pendingBio=null;busy=false;await unlockPreview();return;
  }
  if(pendingBio){
   const deviceKey=await requestBioKey(pendingBio);if(g!==operation)return;pendingBio.deviceKey=deviceKey;
  }else{
   const deviceSalt=b64(random(16));
   // Local-only passkey, not a replacement for Supabase authentication.
   const credential=await navigator.credentials.create({publicKey:{rp:{name:'MyIncome',id:new URL(location.href).hostname},user:{id:new TextEncoder().encode(owner),name:'MyIncome · '+owner.slice(0,8),displayName:'MyIncome – acces biometric'},challenge:random(32),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',userVerification:'required'},attestation:'none',timeout:60000,extensions:{prf:{eval:{first:unb64(deviceSalt)}}}}});
   if(g!==operation)return;
   if(!credential||credential.type!=='public-key'||!credential.rawId)throw Error('Passkey-ul nu a fost creat.');
   const result=credential.getClientExtensionResults?.()?.prf;
   if(result?.enabled===false)throw Error('Passkey-ul nu acceptă criptarea PRF. Folosește parola arhivei.');
   const record={deviceSalt,credentialId:b64(new Uint8Array(credential.rawId))};
   const deviceKey=await prfKey(credential);if(g!==operation)return;pendingBio={...record,deviceKey};
  }
  setRemember(false,false);refreshBioUI();
 }catch(e){if(g===operation){showError(e.name==='NotAllowedError'?'Verificarea biometrică a fost anulată sau nu este disponibilă. Poți continua cu parola arhivei.':e.message||'Verificarea biometrică nu a reușit.');if(!bioRecord){pendingBio=null;setRemember(false,!!pendingDevice);}refreshBioUI();}}
 finally{if(g===operation){busy=false;btn.classList.remove('bio-working');refreshBioUI();setLoginWorking(false);}}
};

async function unlockPreview(){
 if(!isLocked||introRunning||busy||!key)return;
 const g=operation;introRunning=true;activity=Date.now();
 const app=$('#app'),screen=$('#lockscreen'),overlay=$('#income-intro'),stage=overlay.querySelector('.income-intro-mark'),backdrop=overlay.querySelector('.income-intro-bg'),tile=overlay.querySelector('.income-tile'),left=stage.querySelector('.momentum-left'),right=stage.querySelector('.momentum-right');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{
  screen.inert=true;
  const active=document.activeElement;
  if(active===$('#password')||active===$('#accountPassword')||active===$('#email')||active===$('#confirmPassword'))active.blur?.();
  $('#password').value='';
  if(!await fadeLoginCard(g)||g!==operation||!key)return;
  const showIntro=!reduced&&typeof stage.animate==='function';
  if(showIntro){overlay.hidden=false;app.classList.add('intro-pending');}
  // The new screen is mounted only after the outgoing card is invisible.
  screen.hidden=true;cancelAuthAnimations();
  isLocked=false;root.classList.remove('auth-locked');app.hidden=false;app.inert=true;window.scrollTo(0,0);tab='home';render();
  if(!showIntro)return;
  const distance=innerWidth+stage.offsetWidth+80,opts={duration:680,easing:'cubic-bezier(.22,.85,.25,1)',fill:'both'};
  await Promise.all([left.animate([{transform:'translateX(-'+distance+'px)'},{transform:'translateX(0)'}],opts).finished,right.animate([{transform:'translateX('+distance+'px)'},{transform:'translateX(0)'}],opts).finished,tile.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],opts).finished]);
  if(g!==operation||isLocked)return;
  await new Promise(resolve=>setTimeout(resolve,120));
  if(g!==operation||isLocked)return;
  const target=app.querySelector('.top .logo').getBoundingClientRect(),start=stage.getBoundingClientRect(),dx=target.left+target.width/2-(start.left+start.width/2),dy=target.top+target.height/2-(start.top+start.height/2),scale=target.width/start.width;
  await Promise.all([stage.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale('+scale+')'}],{duration:760,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'}).finished,backdrop.animate([{opacity:1},{opacity:1,offset:.16},{opacity:0}],{duration:760,easing:'ease-in-out',fill:'forwards'}).finished]);
 }catch(e){console.warn('Animație intro întreruptă',e)}
 finally{cancelAuthAnimations();screen.inert=false;app.classList.remove('intro-pending');app.inert=isLocked;overlay.hidden=true;overlay.getAnimations({subtree:true}).forEach(a=>a.cancel());introRunning=false}
}

// Manual Lock mirrors the live opening animation. Security lock remains synchronous.
async function animateLock(){
 if(isLocked)return;
 const screen=$('#lockscreen'),overlay=$('#income-intro'),stage=overlay.querySelector('.income-intro-mark'),backdrop=overlay.querySelector('.income-intro-bg'),tile=overlay.querySelector('.income-tile'),left=stage.querySelector('.momentum-left'),right=stage.querySelector('.momentum-right');
 if(introRunning||matchMedia('(prefers-reduced-motion: reduce)').matches||typeof stage.animate!=='function'){lock();return;}
 introRunning=true;
 screen.inert=true;screen.classList.add('lock-reveal');overlay.hidden=false;
 try{
  document.activeElement?.blur?.();
  lock(); // Immediately clear archive, keys and credentials; only the visual reveal is delayed.
  const distance=innerWidth+stage.offsetWidth+80,opts={duration:680,easing:'cubic-bezier(.22,.85,.25,1)',fill:'both'};
  await Promise.all([left.animate([{transform:'translateX(-'+distance+'px)'},{transform:'translateX(0)'}],opts).finished,right.animate([{transform:'translateX('+distance+'px)'},{transform:'translateX(0)'}],opts).finished,tile.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],opts).finished]);
  await new Promise(resolve=>setTimeout(resolve,120));
  const target=screen.querySelector('.lockcard .logo').getBoundingClientRect(),start=stage.getBoundingClientRect(),dx=target.left+target.width/2-(start.left+start.width/2),dy=target.top+target.height/2-(start.top+start.height/2),scale=target.width/start.width;
  await Promise.all([stage.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale('+scale+')'}],{duration:760,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'}).finished,backdrop.animate([{opacity:1},{opacity:1,offset:.16},{opacity:0}],{duration:760,easing:'ease-in-out',fill:'forwards'}).finished]);
 }catch(e){console.warn('Animație blocare întreruptă',e)}
 finally{
  overlay.hidden=true;
  overlay.getAnimations?.({subtree:true})?.forEach(a=>a.cancel());
  screen.classList.remove('lock-reveal');screen.inert=false;introRunning=false;
 }
}

function showError(message){$('#error').textContent=message;$('#error').hidden=false;}
$('#cancelLogin').onclick=lock;
$('#unlock').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||introRunning||!isLocked)return;busy=true;const g=operation;setLoginWorking(true,phase==='auth'?'Se autentifică…':'Se deblochează…');$('#error').hidden=true;
 try{
  if(!crypto.subtle)throw Error('Conexiune HTTPS necesară.');
  if(phase==='auth'){
   const email=$('#email').value.trim();let password=$('#accountPassword').value;$('#accountPassword').value='';
   if(!email||!password)throw Error('Introdu e-mailul și parola contului.');
   try{
    pendingDevice=null;rememberedOnDevice=false;
    const uid=await api.login(email,password);if(g!==operation)return;
    const row=await api.read(uid);if(g!==operation)return;
    const record=readDevice(uid),localBio=readBio(uid);
    bioRecord=validBio(localBio,row)?localBio:null;bioRemembered=!!bioRecord;pendingBio=null;
    if(localBio&&!bioRecord)forgetBio(uid);
    if(password.length>=16){
     if(!bioRecord&&row&&record?.version===1&&record.archiveSalt===row.salt){
      try{
       const deviceKey=await deriveDeviceKey(password,record.deviceSalt);
       const candidate=await unwrapDeviceArchive(record,uid,row.salt,deviceKey);
       const decoded=await open(candidate,uid,row);
       if(g!==operation)return;
       owner=uid;vault=row;key=candidate;data=decoded;rememberedOnDevice=true;
       password='';busy=false;await unlockPreview();return;
      }catch{if(g!==operation)return;}
     }
     try{
      const deviceSalt=b64(random(16)),deviceKey=await deriveDeviceKey(password,deviceSalt);
      if(g!==operation)return;pendingDevice={deviceSalt,deviceKey};
     }catch{if(g!==operation)return;pendingDevice=null;}
    }
    if(g!==operation)return;
    // An obsolete envelope is no longer usable after vault or account password changes.
    if(record&&!bioRecord)forgetDevice(uid);
    rememberUnavailable=password.length<16?'Parola contului (primul ecran) trebuie să aibă minimum 16 caractere, nu parola arhivei.':'Browserul nu a putut inițializa cheia locală. Poți continua cu parola arhivei.';
    password='';
    const active=document.activeElement;
    if(active===$('#accountPassword')||active===$('#email'))active.blur?.();
    await transitionAuthStage(g,()=>{
     owner=uid;vault=row;phase='vault';activity=Date.now();
     $('#authFields').hidden=true;$('#vaultFields').hidden=false;$('#cancelLogin').hidden=false;$('#confirmLabel').hidden=!!row;$('#confirmPassword').required=!row;
     $('#vaultHint').textContent=row?(bioRecord&&bioSupported()?'Deblochează biometric sau introdu parola arhivei.':'Introdu parola arhivei, folosită și pe celelalte dispozitive.'):'Prima utilizare: creează o parolă de criptare de minimum 16 caractere, diferită de parola contului. Noteaz-o într-un manager de parole.';
     setRemember(false,!!pendingDevice&&!bioRecord);$('#rememberHint').textContent=pendingDevice?'Cheia va fi protejată local de parola contului. Folosește doar pe dispozitive personale.':rememberUnavailable;
     refreshBioUI();
     // The new content is visible during the animation, but cannot submit yet.
     setLoginWorking(true,'Se pregătește arhiva…');
     $('#email').required=false;$('#accountPassword').required=false;$('#password').required=true;
    });
    return;
   }finally{password='';}
  }
  let pass=$('#password').value,conf=$('#confirmPassword').value;$('#password').value='';$('#confirmPassword').value='';
  const remember=rememberSelected&&pendingDevice,biometric=pendingBio?.deviceKey?pendingBio:null;
  let rememberFailed=false,bioFailed=false;
  try{
   if(!vault&&pass!==conf)throw Error('Parolele arhivei nu coincid.');
   const salt=vault?unb64(vault.salt):random(16),candidate=await derive(pass,salt);conf='';if(g!==operation)return;
   if(vault){try{const decoded=await open(candidate,owner,vault);if(g!==operation)return;data=decoded}catch{throw Error('Parola arhivei este incorectă sau arhiva nu poate fi verificată.')}}
   else{const row={user_id:owner,salt:b64(salt),revision:1,crypto_version:1,...await seal(candidate,owner,1,[])};if(g!==operation)return;const created=await api.insert(row);if(g!==operation)return;vault=created;data=[];}
   if(g!==operation)return;
   if(remember){
    try{
     const envelope=await wrapDeviceArchive(pass,owner,vault.salt,remember.deviceSalt,remember.deviceKey);
     const testKey=await unwrapDeviceArchive(envelope,owner,vault.salt,remember.deviceKey);
     await open(testKey,owner,vault);
     if(g!==operation)return;rememberedOnDevice=saveDevice(owner,envelope);rememberFailed=!rememberedOnDevice;
    }catch{if(g!==operation)return;rememberFailed=true;}
   }
   if(g!==operation)return;
   if(biometric){
    try{
     const envelope=await wrapDeviceArchive(pass,owner,vault.salt,biometric.deviceSalt,biometric.deviceKey);
     const testKey=await unwrapDeviceArchive(envelope,owner,vault.salt,biometric.deviceKey);
     await open(testKey,owner,vault);if(g!==operation)return;
     const saved={...envelope,kind:'webauthn-prf',credentialId:biometric.credentialId};
     bioRemembered=saveBio(owner,saved);bioFailed=!bioRemembered;
     if(bioRemembered){bioRecord=saved;forgetDevice(owner);rememberedOnDevice=false;}
    }catch{if(g!==operation)return;bioFailed=true;}
   }
   if(g!==operation)return;pendingBio=null;pendingDevice=null;key=candidate;
  }finally{pass='';conf='';}
  busy=false;await unlockPreview();
  if(g===operation&&bioFailed)toast('Autorizarea biometrică nu a putut fi salvată. Arhiva rămâne protejată.');else if(g===operation&&rememberFailed)toast('Dispozitivul nu a putut fi memorat. Arhiva rămâne protejată.');else if(g===operation&&biometric&&bioRemembered)toast('Acces biometric activat.');
 }catch(err){if(g===operation)showError(err.message||'Autentificarea nu a reușit.');}
 finally{if(g===operation){busy=false;setLoginWorking(false);}}
});
async function persist(next){
 if(isLocked||busy||!key||!vault)return false;busy=true;const g=operation;let save=$('#saveIncome');if(save)save.disabled=true;
 try{valid(next);const rev=vault.revision+1;const encrypted=await seal(key,owner,rev,next);if(g!==operation)return false;const updated=await api.update(owner,vault.revision,{...encrypted,revision:rev});if(g!==operation)return false;const verified=await open(key,owner,updated);if(g!==operation)return false;if(updated.revision!==rev||JSON.stringify(verified)!==JSON.stringify(next))throw Error('Salvarea nu a putut fi confirmată. Actualizează arhiva înainte de a reîncerca.');vault=updated;data=verified;toast('Salvat și sincronizat criptat');return true;}
 catch(e){if(g===operation)toast(e.message||'Nu s-a salvat. Încearcă din nou.');return false;}finally{if(g===operation){busy=false;if(save)save.disabled=false;}}
}
function showPull(text,loading=false){
 const el=$('#pullIndicator');el.hidden=false;el.classList.toggle('loading',loading);$('#pullText').textContent=text;
}
function hidePull(){$('#pullIndicator').hidden=true;$('#pullIndicator').classList.remove('loading');}
async function checkAppVersion(){
 const url=new URL('./index.html',location.href);url.searchParams.set('myincome-version-check',String(Date.now()));
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 let source;
 try{const response=await fetch(url,{cache:'no-store',credentials:'omit',signal:controller.signal});
 if(!response.ok)throw Error('Versiunea nu a putut fi verificată.');source=await response.text();}
 finally{clearTimeout(timer);}
 const match=source.match(/<meta\s+name="app-version"\s+content="(\d+\.\d+\.\d+)"/i);
 if(!match)throw Error('Versiunea nu a putut fi verificată.');
 const remote=match[1].split('.').map(Number),current=APP_VERSION.split('.').map(Number);
 for(let i=0;i<3;i++){if(remote[i]!==current[i])return remote[i]>current[i];}return false;
}
async function refresh(){
 if(isLocked||busy||!key){hidePull();return;}
 if(tab==='add'&&incomeDirty($('#addform'))){hidePull();toast('Salvează sau anulează înregistrarea înainte de actualizare.');return;}
 busy=true;const g=operation;showPull('Actualizare…',true);
 const versionPromise=checkAppVersion().then(newer=>({newer,checked:true}),()=>({newer:false,checked:false}));
 try{
  let syncError=null;
  try{
   const row=await api.read(owner);if(!row)throw Error('Arhiva nu a fost găsită.');
   if(row.salt!==vault.salt){if(g===operation){forgetDevice(owner);forgetBio(owner);lock();showError('Parola arhivei a fost schimbată pe alt dispozitiv. Autentifică-te cu parola nouă.');}return;}
   const next=await open(key,owner,row);if(g!==operation)return;vault=row;data=next;render();
  }catch(e){syncError=e;}
  const {newer,checked:versionChecked}=await versionPromise;
  if(g!==operation)return;
  if(newer){
   showPull('Versiune nouă…',true);
   // Network-first service worker: the new navigation retrieves fresh HTML.
   // Request service worker update as well, but never block navigation on it.
   if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});
   lock();location.reload();return;
  }
  if(syncError)toast(syncError.message||'Sincronizarea nu a reușit.');else toast(versionChecked?'Arhivă sincronizată · versiune la zi':'Arhivă sincronizată · versiune neverificată',versionChecked);
 }catch(e){if(g===operation)toast(e.message||'Sincronizarea nu a reușit.');}
 finally{if(g===operation){busy=false;hidePull();}}
}
$('#lock').onclick=animateLock;
function setTheme(next){theme=next;try{localStorage.setItem('myincome-theme',next)}catch{}root.classList.toggle('light',theme==='light');$('meta[name="theme-color"]').content=theme==='light'?'#f4f1f7':'#110f17';const toggle=$('#theme-toggle');if(toggle){toggle.checked=theme==='light';$('#lightLabel').classList.toggle('current',theme==='light');$('#darkLabel').classList.toggle('current',theme==='dark')}drawAll()}
try{theme=localStorage.getItem('myincome-theme')==='light'?'light':'dark'}catch{}setTheme(theme);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||isLocked||busy)return;
 if(b.dataset.tab){if(tab==='add'&&incomeDirty($('#addform'))&&!confirm('Renunți la modificările nesalvate?'))return;editId=null;tab=b.dataset.tab;render();window.scrollTo(0,0)}if(b.dataset.mode){mode=b.dataset.mode;render()}if(b.id==='lock2')animateLock();if(b.id==='update')refresh();
 if(b.id==='forgetBio'&&confirm('Elimini accesul biometric pentru acest browser? Parola arhivei rămâne necesară.')){if(forgetBio(owner)){bioRecord=null;bioRemembered=false;render();toast('Acces biometric eliminat')}else toast('Autorizarea nu a putut fi eliminată.')}if(b.id==='forgetDevice'&&confirm('Elimini autorizarea locală? La următoarea accesare vei introduce ambele parole.')){if(forgetDevice(owner)){rememberedOnDevice=false;render();toast('Autorizare eliminată')}else toast('Autorizarea nu a putut fi eliminată. Verifică stocarea browserului.')}if(b.id==='changeAccount'||b.id==='changeVault'){openCredentialDialog(b.id==='changeVault'?'vault':'account');}if(b.id==='restore'){ $('#restoreError').hidden=true;$('#restoreDialog').showModal(); }if(b.id==='export'&&vault){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'MyIncome-encrypted-v1',...vault})],{type:'application/json'}));a.download='MyIncome-backup-criptat.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 if(b.dataset.edit){const d=data.find(x=>x.id===b.dataset.edit);if(!d)return;editId=d.id;year=d.year;lastMonth=d.month;lastType=entryKind(d);tab='add';render();}
 if(b.dataset.delete&&confirm('Ștergi această înregistrare?')){if(await persist(data.filter(d=>d.id!==b.dataset.delete)))render();}
 if(b.id==='cancelEdit'){editId=null;tab='history';render();return;}
 if(b.id==='nextMonth'){const f=$('#addform');if(incomeDirty(f)){toast('Salvează sumele înainte de a schimba luna.');return;}let m=+f.elements.month.value,y=+f.elements.year.value;if(m===11&&y===currentYear)return;f.elements.month.value=(m+1)%12;if(m===11)f.elements.year.value=y+1;updateMonthSaved(f);}
});
function incomeDirty(form){return !!form&&(!!editId||entryCats.some(k=>form.elements['amount_'+k]?.value||form.elements['note_'+k]?.value));}
function updateMonthSaved(form){const y=+form.elements.year.value,m=+form.elements.month.value;const total=$('#savedMonthTotal');if(total)total.textContent=fmt(monthTotal(y,m))+' RON';form.querySelectorAll('[data-saved-kind]').forEach(el=>{const value=monthTotal(y,m,el.dataset.savedKind);el.textContent=value?'Salvat: '+fmt(value)+' RON':'';});}
function toggleIncomeDetails(form){
 const type=form.elements.type.value;
 $('#primeOccasionField').hidden=type!=='prime';
 $('#incomeNoteField').hidden=type!=='bonus';
 $('#salaryPartHint').hidden=!['advance','settlement'].includes(type);
}
function updateHistoryResults(){
 const container=$('#historyResults');
 if(container)container.innerHTML=historyResults();
}
function updateYearResults(){
 if(tab==='history'){updateHistoryResults();return;}
 if(tab==='home'){
  const container=$('#dashboardResults');
  if(container)container.innerHTML=dashResults();
 }else if(tab==='analysis'){
  const container=$('#analysisCareer');
  if(container)container.innerHTML=career();
  const legend=$('#compareLegend');
  if(legend)legend.innerHTML=compareLegend();
  const tip=document.getElementById('compare')?.nextElementSibling;
  if(tip)tip.hidden=true;
 }
 drawAll();
}
function updateComparisonResults(){
 const legend=$('#compareLegend');
 if(legend)legend.innerHTML=compareLegend();
 requestAnimationFrame(()=>{
  const canvas=document.getElementById('compare');
  if(canvas){if(canvas.nextElementSibling)canvas.nextElementSibling.hidden=true;draw(canvas,'compare');}
 });
}
document.addEventListener('change',e=>{
 if(isLocked)return;
 const target=e.target;
 if(['year','month'].includes(target.name)&&target.form?.dataset.mode==='add'){updateMonthSaved(target.form);return;}
 if(target.name==='type'&&target.form?.id==='addform'){toggleIncomeDetails(target.form);return;}
 if(target.id==='theme-toggle'){setTheme(target.checked?'light':'dark');return;}
 // Replacing and refocusing a native select during its change event can reopen
 // the iOS picker. Leave the original control and its ancestors mounted.
 if(target.id==='year'){year=+target.value;updateYearResults();return;}
 if(target.id==='compareYear'){compare=+target.value;updateComparisonResults();return;}
 if(target.id==='historyType'){historyType=target.value;updateHistoryResults();}
});
function makeIncomeRecord(kind,y,m,raw,note='',id=crypto.randomUUID()){
 const split=['advance','settlement'].includes(kind),value=Number(raw);
 if(!entryCats.includes(kind)||!Number.isFinite(value)||value<=0)throw Error('Sumă invalidă.');
 const r={id,year:y,month:m,type:split?'salary':kind,value:Math.round(value*100)/100};
 if(split)r.salaryPart=kind;
 if(hasNote(kind)&&note.trim())r.note=note.trim();
 return r;
}
async function saveIncome(){
 const form=$('#addform');if(!form||!form.reportValidity()||busy)return;
 const f=new FormData(form),y=+f.get('year'),m=+f.get('month');let next,records=[];
 try{
  if(editId){
   const existing=data.find(d=>d.id===editId);if(!existing)throw Error('Înregistrarea nu mai există. Actualizează arhiva.');
   const kind=f.get('type'),note=f.get(kind==='prime'?'note_prime':'note');
   records=[makeIncomeRecord(kind,y,m,f.get('value'),String(note??''),editId)];
   next=data.map(d=>d.id===editId?records[0]:d);
  }else{
   for(const kind of entryCats){
    const raw=String(f.get('amount_'+kind)??'').trim(),note=String(f.get('note_'+kind)??'').trim();
    if(!raw){if(note)throw Error('Introdu și suma pentru '+names[kind]+'.');continue;}
    records.push(makeIncomeRecord(kind,y,m,raw,note));
   }
   if(!records.length)throw Error('Introdu cel puțin o sumă.');
   next=[...data,...records];
  }
 }catch(e){toast(e.message);return;}
 const wasEditing=!!editId;
 if(await persist(next)){year=y;lastMonth=m;editId=null;if(wasEditing)tab='history';render();toast(wasEditing?'Modificare salvată și sincronizată':records.length+' '+(records.length===1?'venit salvat':'venituri salvate')+' · sincronizat criptat');}
}
document.addEventListener('submit',e=>{if(e.target.id==='addform'){e.preventDefault();return saveIncome()}});
// Native selects can keep focus after the system picker dismisses. Only display
// their keyboard focus indicator when the user is actually navigating by keys.
const selectNavigationKeys=new Set(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown']);
for(const type of ['pointerdown','keydown','touchstart'])document.addEventListener(type,event=>{
 activity=Date.now();
 if(type==='keydown'){
  if(selectNavigationKeys.has(event.key))root.classList.add('keyboard-select-nav');
 }else root.classList.remove('keyboard-select-nav');
},{passive:true});setInterval(()=>{if((!isLocked||phase==='vault')&&Date.now()-activity>300000)lock()},15000);document.addEventListener('visibilitychange',()=>{if((!isLocked||phase==='vault')&&Date.now()-activity>300000)lock()});
$('#restoreCancel').onclick=()=>{$('#restoreDialog').close();$('#restorePassword').value='';$('#restoreFile').value='';};
$('#restoreDialog').addEventListener('close',()=>{$('#restorePassword').value='';$('#restoreFile').value='';});
$('#restoreForm').addEventListener('submit',async e=>{e.preventDefault();if(isLocked||busy)return;let g=operation,pass=$('#restorePassword').value;$('#restorePassword').value='';$('#restoreError').hidden=true;try{const file=$('#restoreFile').files[0];if(!file||file.size>5100000)throw Error('Fișier de backup invalid.');const backup=JSON.parse(await file.text());if(backup.format!=='MyIncome-encrypted-v1'||backup.user_id!==owner)throw Error('Backupul nu aparține acestui cont.');const backupKey=await derive(pass,unb64(backup.salt));pass='';const restored=await open(backupKey,owner,backup);if(g!==operation)return;if(!confirm('Înlocuiești arhiva curentă cu '+restored.length+' înregistrări din backup?'))return;if(await persist(restored)){$('#restoreDialog').close();render();}}catch(e){if(g===operation){$('#restoreError').textContent='Backupul nu poate fi verificat. Verifică fișierul și parola.';$('#restoreError').hidden=false;}}});
let credentialKind='vault';
function clearCredentialFields(){for(const id of ['oldCredential','newCredential','confirmCredential'])$("#"+id).value='';}
function openCredentialDialog(kind){credentialKind=kind;clearCredentialFields();$('#passwordError').hidden=true;$('#passwordTitle').textContent=kind==='vault'?'Schimbă parola arhivei':'Schimbă parola contului';$('#passwordHint').textContent=kind==='vault'?'Arhiva integrală va fi recriptată local. Folosește parola nouă pe toate dispozitivele; backupurile vechi își păstrează parola veche.':'Parola contului este separată de parola arhivei. După schimbare vei fi deconectat. Folosește o parolă unică de minimum 16 caractere.';$('#passwordDialog').showModal();}
$('#passwordCancel').onclick=()=>{if(!busy)$('#passwordDialog').close()};
$('#passwordDialog').addEventListener('cancel',e=>{if(busy)e.preventDefault()});
$('#passwordDialog').addEventListener('close',clearCredentialFields);
$('#passwordForm').addEventListener('submit',async e=>{
 e.preventDefault();if(isLocked||busy||!key||!vault)return;let oldPass=$('#oldCredential').value,newPass=$('#newCredential').value,conf=$('#confirmCredential').value;const g=operation,kind=credentialKind;$('#passwordError').hidden=true;
 if(newPass!==conf||newPass.length<16||newPass===oldPass){$('#passwordError').textContent='Parolele noi trebuie să coincidă, să fie diferite de cea veche și să aibă minimum 16 caractere.';$('#passwordError').hidden=false;return;}
 if(!confirm(kind==='vault'?'Recriptezi întreaga arhivă cu parola nouă? Backupurile vechi vor continua să necesite parola veche.':'Schimbi parola de autentificare a contului?'))return;
 busy=true;$('#passwordSubmit').disabled=true;$('#passwordCancel').disabled=true;clearCredentialFields();
 try{
  if(kind==='account'){await api.changeAccountPassword(oldPass,newPass);if(g!==operation)return;forgetDevice(owner);forgetBio(owner);lock();showError('Parola contului a fost schimbată. Autentifică-te cu parola nouă.');return;}
  const latest=await api.read(owner);if(g!==operation)return;if(!latest)throw Error('Arhiva nu a fost găsită.');const rotated=await rotateArchive(owner,latest,oldPass,newPass);if(g!==operation)return;
  const {salt,iv,ciphertext,revision}=rotated.row;const committed=await api.update(owner,latest.revision,{salt,iv,ciphertext,revision});if(g!==operation)return;
  // Read back returned encrypted row and authenticate it using the new key before accepting.
  const verified=await open(rotated.key,owner,committed);if(g!==operation)return;forgetDevice(owner);forgetBio(owner);bioRecord=null;bioRemembered=false;rememberedOnDevice=false;key=rotated.key;vault=committed;data=verified;$('#passwordDialog').close();render();toast('Arhivă recriptată. Parola nouă este activă.');
 }catch(err){if(g===operation){$('#passwordError').textContent=err.message||'Schimbarea nu a fost confirmată. Verifică arhiva înainte de a reîncerca.';$('#passwordError').hidden=false;}}
 finally{oldPass='';newPass='';conf='';if(g===operation)busy=false;$('#passwordSubmit').disabled=false;$('#passwordCancel').disabled=false;}
});
function drawAll(){requestAnimationFrame(()=>{for(const id of ['monthly','career','compare']){let c=document.getElementById(id);if(c){if(id==='career')drawCareer(c);else draw(c,id)}}})}
function drawCareer(c){
  let w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;let dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;let ctx=c.getContext('2d');ctx.scale(dpr,dpr);
  const a=years.map(v=>sum(v,'salary')),b=years.map(v=>sum(v,'rewards')),L=49,R=12,T=24,B=32,pw=w-L-R,ph=h-T-B,slot=pw/years.length,bw=Math.min(17,slot*.34),gap=3;
  // Scale to the tallest bar plus enough in-grid space for its actual rotated value label.
  ctx.font='10px -apple-system,system-ui';
  const needed=Math.max(1,...[...a,...b].map(value=>{
    const labelSpace=ctx.measureText(fmt(value)).width+10;
    return value/Math.max(.15,1-labelSpace/Math.max(1,ph));
  }));
  const base=10**Math.floor(Math.log10(needed/4)),step=Math.ceil(needed/(4*base))*base,max=4*step,x=i=>L+slot*(i+.5),y=v=>T+ph*(1-v/max);
  const muted=color('muted'),grid=color('border'),purple=color('purple'),pink=color('pink'),fg=color('fg');
  ctx.font='11px -apple-system, system-ui';ctx.textBaseline='middle';ctx.lineWidth=1;ctx.strokeStyle=grid;ctx.fillStyle=muted;
  for(let i=0;i<=4;i++){let v=max*i/4,yy=y(v);ctx.beginPath();ctx.moveTo(L,yy);ctx.lineTo(w-R,yy);ctx.stroke();ctx.textAlign='right';ctx.fillText(v>=1000?Number((v/1000).toFixed(1))+'k':fmt(v),L-8,yy)}
  const selected=years.indexOf(careerYear??year);ctx.fillStyle=purple+'24';ctx.fillRect(x(selected)-slot/2,T,slot,ph);
  years.forEach((v,i)=>{let xx=x(i);ctx.strokeStyle=grid;ctx.beginPath();ctx.moveTo(xx+slot/2,T);ctx.lineTo(xx+slot/2,y(0));ctx.stroke();ctx.textAlign='center';ctx.fillStyle=i===selected?purple:muted;ctx.font=(i===selected?'700 ':'')+'11px -apple-system,system-ui';ctx.fillText(v,xx,h-12);
    [a[i],b[i]].forEach((value,j)=>{const bx=xx+(j===0?-1:1)*(bw+gap)/2-bw/2,yy=y(value),height=y(0)-yy;ctx.fillStyle=j===0?purple:pink;ctx.beginPath();ctx.roundRect(bx,yy,bw,height,Math.min(3,height/2));ctx.fill();ctx.save();ctx.translate(bx+bw/2,yy-5);ctx.rotate(-Math.PI/2);ctx.font='10px -apple-system,system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=muted;ctx.fillText(fmt(value),0,0);ctx.restore()});
  });
  let detail=$('#careerDetail');const display=i=>{detail.innerHTML='<b>'+years[i]+'</b><span>Salariu <strong>'+fmt(a[i])+' RON</strong></span><span>Prime și bonusuri <strong>'+fmt(b[i])+' RON</strong></span>'};display(selected);
  c.onclick=event=>{
    const rect=c.getBoundingClientRect(),i=Math.floor((event.clientX-rect.left-L)/slot);
    if(i<0||i>=years.length||years[i]===careerYear)return;
    careerYear=years[i];
    $('#careerSalary').textContent=fmt(a[i])+' RON';
    $('#careerSalaryYear').textContent='Salariu '+careerYear;
    drawCareer(c);
  };
  let wrap=c.closest('.career-scroll');if(!wrap.dataset.positioned){wrap.dataset.positioned='true';if(wrap.scrollWidth>wrap.clientWidth)wrap.scrollLeft=Math.max(0,Math.min(wrap.scrollWidth-wrap.clientWidth,x(selected)-wrap.clientWidth/2))}
}
const color=n=>getComputedStyle(root).getPropertyValue('--'+n).trim();function draw(c,id){let w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;let dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;let ctx=c.getContext('2d');ctx.scale(dpr,dpr);const left=48,right=12,top=15,bottom=29,pw=w-left-right,ph=h-top-bottom;let labels=[],series=[],colors=[];if(id==='monthly'){labels=months;let ts=chartCats();series=ts.map(t=>months.map((_,j)=>monthly(year,t,j)));colors=ts.map(t=>color(categoryColor[t]))}else if(id==='career'){labels=years;series=[years.map(y=>sum(y,'salary')/12)];colors=[color('purple')]}else{labels=['Salariu','Primă','Bonus','Bonuri','Altele'];series=[cats.map(k=>sum(year,k)),cats.map(k=>sum(compare,k))];colors=[color('purple'),color('pink')]}let values=labels.map((_,i)=>id==='monthly'?series.reduce((a,s)=>a+s[i],0):Math.max(...series.map(s=>s[i])));let raw=Math.max(...values,1),step=10**Math.floor(Math.log10(raw/4)),max=Math.ceil(raw/(4*step))*4*step;const y=v=>top+ph*(1-v/max);const x=i=>id==='career'?left+pw*i/(labels.length-1):left+pw*(i+.5)/labels.length;ctx.font='11px -apple-system, system-ui';ctx.textBaseline='middle';ctx.fillStyle=color('muted');ctx.strokeStyle=color('border');for(let i=0;i<5;i++){let v=max*i/4,yy=y(v);ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(w-right,yy);ctx.stroke();ctx.textAlign='right';ctx.fillText(v>=1000?Number((v/1000).toFixed(1))+'k':fmt(v),left-8,yy)}ctx.textAlign='center';labels.forEach((l,i)=>{if((id==='career'&&i%5!==0)||(id==='monthly'&&w<470&&i%2!==0&&i!==11))return;let xx=x(i);ctx.fillText(l,Math.max(left,Math.min(w-18,xx)),h-10)});
if(id==='career'){let vals=series[0];let g=ctx.createLinearGradient(0,top,0,top+ph);g.addColorStop(0,colors[0]+'50');g.addColorStop(1,colors[0]+'00');ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.lineTo(x(vals.length-1),y(0));ctx.lineTo(x(0),y(0));ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle=colors[0];ctx.lineWidth=2.8;ctx.lineJoin='round';ctx.stroke();let i=years.indexOf(year);ctx.beginPath();ctx.arc(x(i),y(vals[i]),5,0,Math.PI*2);ctx.fillStyle=colors[0];ctx.fill();ctx.strokeStyle=color('fg');ctx.lineWidth=1.5;ctx.stroke()}else{let bw=Math.min(32,pw/labels.length*(id==='compare'?.37:.58));labels.forEach((_,i)=>{let acc=0;series.forEach((s,j)=>{let v=s[i];if(!v)return;let xx=id==='compare'?x(i)+(j-.5)*(bw+5):x(i),by=id==='compare'?0:acc;ctx.fillStyle=colors[j];let hh=y(by)-y(by+v);ctx.beginPath();ctx.roundRect(xx-bw/2,y(by+v),bw,hh,Math.min(4,hh/2));ctx.fill();acc+=v})})}
const tip=c.nextElementSibling;function show(e){let r=c.getBoundingClientRect(),px=e.clientX-r.left;let i=id==='career'?Math.round((px-left)/pw*(labels.length-1)):Math.floor((px-left)/pw*labels.length);i=Math.max(0,Math.min(labels.length-1,i));tip.textContent=labels[i]+' · '+(id==='compare'?year+': '+fmt(series[0][i])+' / '+compare+': '+fmt(series[1][i]):fmt(values[i]))+' RON';tip.style.left=Math.max(68,Math.min(w-68,x(i)))+'px';tip.style.top=Math.max(35,y(values[i]))+'px';tip.hidden=false}c.onpointermove=show;c.onpointerdown=show;c.onpointerleave=()=>tip.hidden=true}
window.addEventListener('resize',drawAll);
let gesture=null;
window.addEventListener('touchstart',e=>{
 gesture=null;if(e.touches.length!==1)return;
 const t=e.touches[0];
 if(isLocked){const card=$('#lockscreen .lockcard');gesture={locked:true,x:t.clientX,y:t.clientY,card};return;}
 if(busy||root.classList.contains?.('keyboard-open')||window.scrollY>1||e.target.closest?.('input,select,textarea,dialog'))return;
 gesture={locked:false,x:t.clientX,y:t.clientY,ready:false,pulling:false};
},{passive:true});
window.addEventListener('touchmove',e=>{
 if(!gesture||e.touches.length!==1){gesture=null;if(!busy)hidePull();return;}
 const t=e.touches[0],dy=t.clientY-gesture.y,dx=t.clientX-gesture.x;
 if(Math.abs(dx)>Math.abs(dy)||Math.abs(dy)<8)return;
 if(gesture.locked){
  const card=gesture.card;
  if(!card||card.scrollHeight<=card.clientHeight+1||(dy>0&&card.scrollTop<=0)||(dy<0&&card.scrollTop+card.clientHeight>=card.scrollHeight-1)){
   if(e.cancelable)e.preventDefault();
  }
  return;
 }
 if(isLocked||busy||window.scrollY>1||dy<0){if(!busy)hidePull();gesture=null;return;}
 if(e.cancelable)e.preventDefault();gesture.pulling=true;gesture.ready=dy>=80;
 showPull(gesture.ready?'Eliberează pentru actualizare':'Trage pentru actualizare');
},{passive:false});
window.addEventListener('touchend',e=>{
 const current=gesture;gesture=null;
 if(!current||current.locked)return;
 if(!busy&&!isLocked&&current.ready&&window.scrollY<=1)return refresh();else if(!busy)hidePull();
},{passive:true});
window.addEventListener('touchcancel',()=>{gesture=null;if(!busy)hidePull();},{passive:true});
lock();
})();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

