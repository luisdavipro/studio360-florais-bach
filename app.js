const $ = (id) => document.getElementById(id);
let selected = [];
let currentRecipe = null;
let activeGroup = 'Todos';
const groups = ['Todos','Medos','Incerteza','Falta de interesse no presente','Solidão','Hipersensibilidade a influências e opiniões','Desânimo e desespero','Preocupação excessiva com os outros'];

function showPage(name) {
  document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));
  const el = $(name+'Page'); if(el) el.classList.remove('hidden');
  document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===name));
  const titles={home:'Visão geral',catalog:'38 Florais',recipe:'Nova receita',history:'Receitas emitidas',final:'Receita finalizada'};
  $('pageTitle').textContent=titles[name]||'Studio 360';
  if(name==='history') renderHistory();
  if(name==='home') updateHomeCount();
}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.goto)));
function norm(s){return (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function renderFilters(){
  $('groupFilters').innerHTML=groups.map(g=>`<button class="filter ${g===activeGroup?'active':''}" data-group="${g}">${g}</button>`).join('');
  $('groupFilters').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{activeGroup=b.dataset.group;renderFilters();renderCatalog();}));
}
function floralCard(f, add=false){
  return `<article class="floral-card"><span class="group-tag">${f.group}</span><h4>${f.pt}</h4><div class="latin">${f.en}</div><p>${f.description}</p><div class="keywords"><b>Indicações para pesquisa:</b> ${f.keywords}</div>${add?`<button class="add-btn" data-add="${f.en}">＋ Adicionar à receita</button>`:''}</article>`;
}
function renderCatalog(){
  const q=norm($('catalogSearch').value);
  const list=window.FLORAIS.filter(f=>(activeGroup==='Todos'||f.group===activeGroup)&&(!q||norm([f.pt,f.en,f.group,f.description,f.keywords].join(' ')).includes(q)));
  $('floralGrid').innerHTML=list.map(f=>floralCard(f)).join('');
  $('catalogEmpty').classList.toggle('hidden',list.length>0);
}
$('catalogSearch').addEventListener('input',renderCatalog);
function renderResults(query){
  const q=norm(query.trim());
  if(!q){$('searchResults').innerHTML='<div class="empty">Digite uma indicação para pesquisar.</div>';return;}
  const terms=q.split(/\s+/).filter(t=>t.length>2);
  const scored=window.FLORAIS.map(f=>{
    const hay=norm([f.pt,f.en,f.group,f.description,f.keywords].join(' '));
    let score=0;
    terms.forEach(t=>{if(hay.includes(t))score+=hay.includes(norm(f.pt))?3:1;});
    if(norm(f.group).includes(q))score+=4;
    return {f,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  $('resultCount').textContent=`${scored.length} encontrados`;
  $('searchResults').innerHTML=scored.length?scored.map(({f})=>`<div class="result-item"><div><strong>${f.pt} · ${f.en}</strong><small>${f.group} — ${f.description}</small></div><button class="add-btn" data-add="${f.en}">＋ Selecionar</button></div>`).join(''):'<div class="empty">Nenhum resultado direto. Experimente outra palavra ou consulte a biblioteca dos 38 florais.</div>';
  bindAddButtons();
}
function bindAddButtons(){
  document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addFloral(b.dataset.add)));
}
function addFloral(en){
  if(selected.some(f=>f.en===en))return;
  if(selected.length>=7){alert('O limite desta receita é de 7 florais.');return;}
  selected.push(window.FLORAIS.find(f=>f.en===en));
  renderSelected();
}
function removeFloral(en){selected=selected.filter(f=>f.en!==en);renderSelected();}
function renderSelected(){
  $('selectedCount').textContent=selected.length;
  $('continueBtn').disabled=selected.length===0;
  $('selectedList').innerHTML=selected.length?selected.map(f=>`<div class="selected-item"><div><b>${f.pt}</b><small>${f.en}</small></div><button class="remove" title="Remover" data-remove="${f.en}">×</button></div>`).join(''):'<div class="empty">Os florais escolhidos aparecerão aqui.</div>';
  document.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>removeFloral(b.dataset.remove)));
}
$('searchBtn').addEventListener('click',()=>renderResults($('indicationSearch').value));
$('indicationSearch').addEventListener('keydown',e=>{if(e.key==='Enter')renderResults(e.target.value)});
document.querySelectorAll('[data-term]').forEach(b=>b.addEventListener('click',()=>{$('indicationSearch').value=b.dataset.term;renderResults(b.dataset.term)}));
$('continueBtn').addEventListener('click',()=>{$('patientPanel').classList.remove('hidden');$('patientPanel').scrollIntoView({behavior:'smooth',block:'start'});});
$('backToSelection').addEventListener('click',()=>$('patientPanel').classList.add('hidden'));
function buildText(r){
 return `STUDIO 360 TERAPIAS\nFLORAIS DE BACH\n\nReceita de essências florais\nPaciente: ${r.patient}\nTerapeuta: ${r.therapist}\n\n${r.florals.map((f,i)=>`${i+1}. ${f.pt} (${f.en})`).join('\n')}${r.notes?`\n\nObservações: ${r.notes}`:''}\n\nPreparação e modo de uso: confirmar com o terapeuta responsável e a farmácia de manipulação.\n\nAs essências são selecionadas como apoio complementar ao bem-estar emocional. Não substituem avaliação ou tratamento médico/psicológico.\n\nStudio 360 Terapias`;
}
function renderPaper(r){
 $('recipePaper').innerHTML=`<div class="paper-brand"><div class="paper-yin">☯</div><div><div class="paper-title">STUDIO 360</div><div class="paper-sub">TERAPIAS · FLORAIS DE BACH</div></div></div>
 <div class="eyebrow" style="color:#96782f">RECEITA DE ESSÊNCIAS FLORAIS</div><h2>Fórmula individualizada</h2>
 <div class="paper-meta"><b>Paciente:</b> ${escapeHtml(r.patient)}<br><b>Terapeuta:</b> ${escapeHtml(r.therapist)}<br><b>Data:</b> ${new Date(r.date).toLocaleDateString('pt-BR')}</div>
 <h3 style="margin-top:22px;color:#333">Essências selecionadas (${r.florals.length}/7)</h3>
 ${r.florals.map((f,i)=>`<div class="paper-floral"><strong>${i+1}. ${escapeHtml(f.pt)}</strong><span>${escapeHtml(f.en)}</span><p>${escapeHtml(f.description)}</p></div>`).join('')}
 ${r.notes?`<div class="paper-note"><b>Observações:</b> ${escapeHtml(r.notes)}</div>`:''}
 <div class="paper-footer">A seleção das essências corresponde às associações emocionais tradicionais do sistema de Bach. Este material não constitui diagnóstico nem prescrição médica e não substitui cuidados de saúde.<br><br><b>STUDIO 360 TERAPIAS</b></div>`;
}
function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('finalizeBtn').addEventListener('click',async()=>{
 const patient=$('patientName').value.trim(), therapist=$('therapistName').value.trim();
 if(!patient||!therapist){alert('Preencha o nome do paciente e do terapeuta.');return;}
 if(!selected.length||selected.length>7){alert('Selecione de 1 a 7 florais.');return;}
 currentRecipe={id:Date.now(),date:new Date().toISOString(),patient,therapist,notes:$('recipeNotes').value.trim(),florals:[...selected]};
 const saved = JSON.parse(localStorage.getItem('studio360_florais_history') || '[]');
  saved.unshift(currentRecipe);
  localStorage.setItem('studio360_florais_history', JSON.stringify(saved.slice(0, 500)));
 renderPaper(currentRecipe);showPage('final');
});

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
 const words=String(text||'').split(/\s+/); let line='';
 for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){ctx.fillText(line,x,y);line=word;y+=lineHeight;}else line=test;}
 if(line)ctx.fillText(line,x,y);return y+lineHeight;
}
function recipeImageBlob(r){
 return new Promise((resolve,reject)=>{
  const width=1200, pad=92, content=width-pad*2, scale=2;
  const measure=document.createElement('canvas').getContext('2d');
  let y=190; const lines=[];
  measure.font='24px Arial'; y+=60;
  measure.font='bold 30px Arial'; y+=54;
  measure.font='24px Arial'; y+=105;
  for(const f of r.florals){measure.font='bold 27px Arial';y+=42;measure.font='23px Arial';const count=Math.max(1,Math.ceil(measure.measureText(f.description||'').width/(content-20)));y+=count*34+24;}
  if(r.notes){measure.font='23px Arial';y+=60+Math.max(1,Math.ceil(measure.measureText(r.notes).width/(content-20)))*34+20;}
  y+=190; const height=Math.max(1500,y);
  const c=document.createElement('canvas');c.width=width*scale;c.height=height*scale;const ctx=c.getContext('2d');ctx.scale(scale,scale);
  ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#103b28';ctx.fillRect(0,0,width,150);
  ctx.strokeStyle='#c6a34c';ctx.lineWidth=5;ctx.strokeRect(24,24,width-48, height-48);
  ctx.fillStyle='#e0c16b';ctx.font='bold 34px Georgia';ctx.fillText('STUDIO 360',pad,75);
  ctx.fillStyle='#fff5dc';ctx.font='22px Arial';ctx.fillText('TERAPIAS  ·  FLORAIS DE BACH',pad,112);ctx.fillStyle='#e0c16b';ctx.font='72px Georgia';ctx.fillText('☯',width-pad-82,105);
  y=220;ctx.fillStyle='#96782f';ctx.font='bold 22px Arial';ctx.fillText('RECEITA DE ESSÊNCIAS FLORAIS',pad,y);y+=58;
  ctx.fillStyle='#20251f';ctx.font='bold 42px Georgia';ctx.fillText('Fórmula individualizada',pad,y);y+=62;
  ctx.fillStyle='#333';ctx.font='25px Arial';ctx.fillText('Paciente: '+r.patient,pad,y);y+=42;ctx.fillText('Terapeuta: '+r.therapist,pad,y);y+=42;ctx.fillText('Data: '+new Date(r.date).toLocaleDateString('pt-BR'),pad,y);y+=55;
  ctx.strokeStyle='#c6a34c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(width-pad,y);ctx.stroke();y+=55;
  ctx.fillStyle='#222';ctx.font='bold 29px Arial';ctx.fillText('Essências selecionadas ('+r.florals.length+'/7)',pad,y);y+=48;
  for(let i=0;i<r.florals.length;i++){const f=r.florals[i];ctx.fillStyle='#173e2c';ctx.font='bold 27px Arial';ctx.fillText((i+1)+'. '+f.pt,pad,y);ctx.fillStyle='#777';ctx.font='22px Arial';ctx.fillText(f.en,pad+300,y);y+=38;ctx.fillStyle='#555';ctx.font='23px Arial';y=wrapCanvasText(ctx,f.description,pad+12,y,content-24,34);y+=16;ctx.strokeStyle='#e4ddce';ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(width-pad,y);ctx.stroke();y+=22;}
  if(r.notes){ctx.fillStyle='#333';ctx.font='bold 24px Arial';ctx.fillText('Observações',pad,y);y+=38;ctx.font='23px Arial';y=wrapCanvasText(ctx,r.notes,pad,y,content,34)+22;}
  y+=15;ctx.strokeStyle='#ddd';ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(width-pad,y);ctx.stroke();y+=38;
  ctx.fillStyle='#777';ctx.font='19px Arial';y=wrapCanvasText(ctx,'A seleção das essências corresponde às associações emocionais tradicionais do sistema de Bach. Este material não constitui diagnóstico nem prescrição médica e não substitui cuidados de saúde.',pad,y,content,28);y+=25;
  ctx.fillStyle='#96782f';ctx.font='bold 22px Arial';ctx.fillText('STUDIO 360 TERAPIAS',pad,y);
  c.toBlob(b=>b?resolve(b):reject(new Error('Não foi possível gerar a imagem.')),'image/png');
 });
}
$('imageBtn').addEventListener('click',async()=>{
 if(!currentRecipe)return;const btn=$('imageBtn');btn.disabled=true;btn.textContent='Gerando imagem...';
 try{const blob=await recipeImageBlob(currentRecipe);const file=new File([blob],'receita-studio360-florais.png',{type:'image/png'});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Receita Studio 360 – Florais de Bach'});}
  else{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 }catch(e){if(e.name!=='AbortError')alert('Não foi possível compartilhar a imagem. Tente novamente.');}
 finally{btn.disabled=false;btn.textContent='Salvar / compartilhar imagem';}
});

$('copyBtn').addEventListener('click',async()=>{const textToCopy = buildText(currentRecipe);
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(textToCopy);
    } else {
      const temp = document.createElement('textarea');
      temp.value = textToCopy;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      const ok = document.execCommand('copy');
      temp.remove();
      if (!ok) throw new Error('Falha ao copiar');
    }
  } catch (err) {
    alert('Não foi possível copiar automaticamente. Você pode selecionar o texto da receita e copiar manualmente.');
    return;
  }$('copyBtn').textContent='Texto copiado ✓';setTimeout(()=>$('copyBtn').textContent='Copiar texto',1800);});
$('printBtn').addEventListener('click',()=>window.print());
$('newRecipeBtn').addEventListener('click',resetRecipe);
$('historyAfterBtn').addEventListener('click',()=>showPage('history'));
function resetRecipe(){selected=[];renderSelected();$('patientName').value='';$('therapistName').value='';$('recipeNotes').value='';$('patientPanel').classList.add('hidden');$('indicationSearch').value='';$('searchResults').innerHTML='<div class="empty">Faça uma pesquisa para visualizar os florais relacionados.</div>';$('resultCount').textContent='0 encontrados';showPage('recipe');}
async function renderHistory(){
 const list=JSON.parse(localStorage.getItem('studio360_florais_history') || '[]');$('historyList').dataset.items=JSON.stringify(list);
 const q=norm($('historySearch').value);
 const filtered=list.filter(r=>norm(r.patient+' '+r.therapist).includes(q));
 $('historyList').innerHTML=filtered.length?filtered.map(r=>`<div class="panel history-card"><div><strong>${escapeHtml(r.patient)}</strong><small>${escapeHtml(r.therapist)} · ${new Date(r.date).toLocaleDateString('pt-BR')} · ${r.florals.length} floral(is)</small></div><button class="secondary" data-open="${r.id}">Abrir receita</button></div>`).join(''):'<div class="panel empty">Nenhuma receita encontrada.</div>';
 $('historyList').querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{currentRecipe=list.find(r=>String(r.id)===b.dataset.open);renderPaper(currentRecipe);showPage('final');}));
 updateHomeCount();
}
$('historySearch').addEventListener('input',renderHistory);
async function updateHomeCount(){const list=JSON.parse(localStorage.getItem('studio360_florais_history') || '[]');$('homeHistoryCount').textContent=list.length;}
renderFilters();renderCatalog();renderSelected();updateHomeCount();bindAddButtons();
