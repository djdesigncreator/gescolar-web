/* Gescolar · calendário de testes (v6.21) — usado em professor.html e direccao.html
   GSTestes.montar(el, { api, papel: 'professor'|'direccao', aviso }) → { sujo(), parar() }
   Professores (das suas turmas e disciplinas) e Direcção marcam testes com data e hora; os estudantes e encarregados vêem no portal.
   Cada teste pode ficar ligado a uma coluna da pauta (ex.: ACS 2): as notas lançadas aqui vão direitas para essa coluna. */
(function(){
'use strict';
if(!window.GSD) window.GSD={confirmar:function(m,o){return Promise.resolve(window.confirm((o&&o.titulo?o.titulo+'\n\n':'')+m));},se:function(c,f,o){return Promise.resolve(!c||window.confirm((o&&o.titulo?o.titulo+'\n\n':'')+(typeof f==='function'?f():f)));},avisar:function(m,o){window.alert((o&&o.titulo?o.titulo+'\n\n':'')+m);return Promise.resolve(true);}};
var CSS=''+
'.gt-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:4px 0 6px}.gt-top h3{margin:0;font:800 18px var(--f-display,inherit)}'+
'.gt-sub{color:var(--muted);font-size:13.5px;margin:0 2px 14px;line-height:1.45}'+
'.gt-fil{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}'+
'.gt-fil select{height:40px;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:14px var(--f-body,inherit);background:var(--surface);color:var(--ink);min-width:180px}'+
'.gt-chips{display:flex;gap:6px;flex-wrap:wrap}'+
'.gt-chip{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;padding:8px 12px;font:700 13px var(--f-body,inherit);cursor:pointer;line-height:1.25;text-align:left}'+
'.gt-chip:hover{border-color:var(--blue)}.gt-chip.on{background:var(--blue);border-color:var(--blue);color:#fff}'+
'.gt-chip[disabled]{opacity:.5;cursor:not-allowed}.gt-chip small{display:block;font-weight:500;font-size:11.5px;opacity:.85}'+
'.gt-dia{font:800 14px var(--f-display,inherit);margin:16px 2px 8px;display:flex;gap:8px;align-items:center}.gt-dia .hj{font:700 11px var(--f-body,inherit);color:#fff;background:var(--blue);border-radius:99px;padding:2px 8px}'+
'.gt-it{display:flex;gap:12px;align-items:flex-start;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:8px;flex-wrap:wrap}'+
'.gt-bar{width:5px;align-self:stretch;border-radius:4px;flex:none}'+
'.gt-hr{font:700 13px var(--f-mono,monospace);min-width:44px;color:var(--ink);line-height:1.4}.gt-hr span{display:block;color:var(--muted);font-weight:500}'+
'.gt-tx{flex:1;min-width:190px}.gt-tx b{display:block;font-size:14.5px}.gt-tx small{display:block;color:var(--muted);font-size:13px;margin-top:2px;line-height:1.4}'+
'.gt-tx .mat{color:var(--ink);font-size:13px;margin-top:4px;white-space:pre-wrap}'+
'.gt-pills{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}'+
'.gt-pill{display:inline-block;font:700 11.5px var(--f-body,inherit);padding:2px 8px;border-radius:99px;background:#EAF2FF;color:#0A4FB0}'+
'.gt-pill.ok{background:#E3F6EA;color:#13703F}.gt-pill.warn{background:#FFF4D6;color:#8A6D00}.gt-pill.mut{background:var(--surface2,#F1F3F7);color:var(--muted)}'+
'.gt-ac{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-left:auto}'+
'.gt-form{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;max-width:760px}'+
'.gt-f{display:block;font-weight:700;font-size:13.5px;margin-bottom:14px}.gt-f>span.h{display:block;font-weight:500;color:var(--muted);font-size:12.5px;margin-top:2px}'+
'.gt-f input,.gt-f select,.gt-f textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:1px solid var(--line);border-radius:10px;padding:9px 11px;font:14.5px var(--f-body,inherit);color:var(--ink);background:var(--surface)}'+
'.gt-f input,.gt-f select{height:42px;padding-top:0;padding-bottom:0}.gt-f textarea{min-height:70px;resize:vertical}'+
'.gt-f .gt-chips{margin-top:6px}'+
'.gt-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}@media(max-width:560px){.gt-3{grid-template-columns:1fr 1fr}.gt-3>:first-child{grid-column:1/-1}}'+
'.gt-err{background:#FDE8E6;color:#C0392B;border-radius:10px;padding:10px 12px;font-size:14px;font-weight:600;margin-bottom:12px}'+
'.gt-nota{background:#EAF2FF;color:#0A4FB0;border-radius:10px;padding:10px 12px;font-size:13.5px;margin-bottom:12px;line-height:1.45}'+
'.gt-bts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:6px}'+
'.gt-vazio{text-align:center;padding:26px 16px;color:var(--muted);background:var(--surface);border:1px dashed var(--line);border-radius:14px;font-size:14px}.gt-vazio b{display:block;color:var(--ink);font:800 15px var(--f-display,inherit);margin-bottom:4px}'+
'.gt-tb{width:100%;border-collapse:collapse;font-size:14px}.gt-tb th,.gt-tb td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:left}'+
'.gt-tb th{font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.gt-tb td.n{font-family:var(--f-mono,monospace);color:var(--muted);width:44px}'+
'.gt-tb input{width:78px;height:38px;border:1px solid var(--line);border-radius:8px;text-align:center;font:600 15px var(--f-mono,monospace);background:var(--surface);color:var(--ink)}'+
'.gt-tb input.mau{border-color:#C0392B;background:#FDE8E6}.gt-tb input.neg{color:#C0392B}'+
'.gt-wrap{background:var(--surface);border:1px solid var(--line);border-radius:14px;overflow:auto;max-height:65vh}'+
'.gt-per{display:flex;gap:12px;align-items:flex-start;border-radius:14px;padding:12px 14px;margin-bottom:8px;background:#EAF2FF;border:1px solid #BFD5FA;color:#0B2A4A;flex-wrap:wrap}'+
'.gt-per.agora{background:#FFF4D6;border-color:#F0D58A;color:#4A3A00}.gt-per.ex{background:#F3EEFF;border-color:#D6C8FA;color:#2E1A66}.gt-per.ex.agora{background:#FDE8E6;border-color:#F2B8B1;color:#5C1610}'+
'.gt-per .ic{width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,.7);display:grid;place-items:center;flex:none;font:800 13px var(--f-display,inherit)}'+
'.gt-per .tx{flex:1;min-width:180px}.gt-per b{display:block;font:800 15px var(--f-display,inherit)}.gt-per small{display:block;font-size:13px;margin-top:2px;opacity:.85}.gt-per .msg{font-size:13.5px;margin-top:6px;white-space:pre-wrap}'+
'.gt-sec{font:800 15px var(--f-display,inherit);margin:6px 2px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}';
function estilo(){ if(document.getElementById('gt-css')) return; var s=document.createElement('style'); s.id='gt-css'; s.textContent=CSS; document.head.appendChild(s); }
function esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
var DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
function dm(d){ return d? d.slice(8,10)+'/'+d.slice(5,7) : '—'; }
function diaLongo(d){ var x=new Date(d+'T12:00:00Z'); return DIAS[x.getUTCDay()]+', '+d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4); }
function fmt(n){ return n==null||isNaN(n)?'—':String(Math.round(n*10)/10).replace('.',','); }
function periodo(p,t){ return t+'º '+(p&&p.periodos===2?'semestre':'trimestre'); }
function triAgora(p){ var m=new Date().getMonth()+1; if(p&&p.periodos===2) return m<=7?1:2; return m<=5?1:(m<=8?2:3); }
/* aviso de uma semana de testes ou de exames */
function banner(p, hoje, acoes){
  estilo();
  var agora=p.inicio<=hoje&&p.fim>=hoje, falta=Math.round((new Date(p.inicio+'T12:00:00Z')-new Date(hoje+'T12:00:00Z'))/864e5);
  var quando=agora?(p.fim===hoje?'Termina hoje':'A decorrer até '+dm(p.fim)):p.fim<hoje?'Terminou a '+dm(p.fim):falta===1?'Começa amanhã':'Começa daqui a '+falta+' dias';
  return '<div class="gt-per'+(p.tipo==='exames'?' ex':'')+(agora?' agora':'')+'"><div class="ic">'+(p.tipo==='exames'?'EX':'T')+'</div><div class="tx"><b>'+esc(p.nome)+'</b>'+
    '<small>'+esc(p.tipo_nome)+' de '+dm(p.inicio)+' a '+dm(p.fim)+' · '+esc(quando)+(p.turmas_nomes&&p.turmas_nomes.length?' · '+esc(p.turmas_nomes.join(', ')):(p.turmas&&p.turmas.length?'':' · Todas as turmas'))+'</small>'+
    (p.mensagem?'<div class="msg">'+esc(p.mensagem)+'</div>':'')+'</div>'+(acoes||'')+'</div>';
}
var MODO_TXT={descritiva:'Nesta turma a avaliação é descritiva: o teste fica no calendário e a avaliação faz-se na página de Notas.',competencias:'Nesta turma a avaliação é por competências: o teste fica no calendário e os resultados lançam-se na página de Notas.'};

function montar(el, op){
  estilo();
  var api=op.api, P=op.papel==='professor'?'/prof':'', aviso=op.aviso||function(){};
  var S={ d:null, vista:'lista', ver:'proximos', turma:'', f:null, n:null, sujo:false, vivo:true };

  function carregar(){
    el.innerHTML='<div class="gt-vazio">A abrir o calendário…</div>';
    api(P+'/testes',{ todos:S.ver==='todos' }).then(function(r){
      if(!S.vivo) return;
      if(!r||!r.ok){ el.innerHTML='<div class="gt-err">'+esc((r&&r.erro)||'Não foi possível abrir.')+'</div>'; return; }
      S.d=r; lista();
    });
  }
  function par(t,d){ return ((S.d&&S.d.pares)||[]).filter(function(p){ return p.turma===t&&p.disciplina===d; })[0]||null; }

  /* ---------- lista ---------- */
  function lista(){
    S.vista='lista'; S.sujo=false;
    var d=S.d, hoje=d.hoje, pares=d.pares;
    var turmas=[], vistas={}; pares.forEach(function(p){ if(!vistas[p.turma]){ vistas[p.turma]=1; turmas.push([p.turma,p.turma_nome]); } });
    var L=d.testes.filter(function(t){ return (!S.turma||t.turma===S.turma) && (S.ver==='proximos'?t.data>=hoje:S.ver==='feitos'?t.data<hoje:true); });
    if(S.ver==='feitos') L=L.slice().reverse();
    var porLancar=d.testes.filter(function(t){ return t.data<=hoje && t.coluna && t.lancadas<t.total; }).length;
    var h='<div class="gt-top"><h3>Calendário de testes</h3>'+(pares.length?'<button class="btn pri" id="gt-novo">+ Marcar teste</button>':'')+'</div>'+
      '<p class="gt-sub">'+(op.papel==='professor'?'Marque os testes das suas turmas. Os estudantes e encarregados vêem a data e a hora no portal.':'Testes marcados pelos professores e pela Direcção. Os estudantes e encarregados vêem-nos no portal.')+
      (porLancar?' <b>'+porLancar+' teste(s) com notas por lançar.</b>':'')+'</p>';
    if(!pares.length){ el.innerHTML=h+'<div class="gt-vazio"><b>Ainda sem turmas</b>'+(op.papel==='professor'?'Quando a Direcção o ligar a uma turma e disciplina, pode marcar testes aqui.':'Crie as turmas e as disciplinas primeiro.')+'</div>'; return; }
    var PER=(d.periodos||[]).filter(function(p){ return op.papel!=='professor'||p.fim>=hoje; });
    if(op.papel!=='professor'){
      h+='<div class="gt-sec">Semanas de testes e exames <button class="btn sm" id="gp-novo">+ Nova semana de testes ou exames</button></div>'+
        (PER.length?PER.map(function(p){ return banner(p,hoje,'<div class="gt-ac"><button class="btn sm" data-ped="'+esc(p.id)+'">Editar</button><button class="btn sm" data-pap="'+esc(p.id)+'">Apagar</button></div>'); }).join('')
          :'<p class="gt-sub" style="margin-top:-4px">Marque aqui a semana de testes gerais ou a época de exames. Os estudantes, os encarregados e os professores vêem o aviso no Gescolar.</p>');
      h+='<div class="gt-sec" style="margin-top:18px">Testes marcados</div>';
    } else if(PER.length) h+=PER.map(function(p){ return banner(p,hoje); }).join('');
    h+='<div class="gt-fil">'+(turmas.length>1?'<select id="gt-tm"><option value="">Todas as turmas</option>'+turmas.map(function(t){ return '<option value="'+esc(t[0])+'"'+(t[0]===S.turma?' selected':'')+'>'+esc(t[1])+'</option>'; }).join('')+'</select>':'')+
      '<div class="gt-chips">'+[['proximos','Próximos'],['feitos','Já realizados'],['todos','Todos']].map(function(v){ return '<button class="gt-chip'+(S.ver===v[0]?' on':'')+'" data-ver="'+v[0]+'">'+v[1]+'</button>'; }).join('')+'</div></div>';
    if(!L.length) h+='<div class="gt-vazio"><b>'+(S.ver==='proximos'?'Sem testes marcados':'Sem testes')+'</b>'+(S.ver==='proximos'?'Carregue em «Marcar teste» para pôr o primeiro no calendário.':'Não há testes para mostrar.')+'</div>';
    var ult='';
    L.forEach(function(t){
      if(t.data!==ult){ ult=t.data; h+='<div class="gt-dia">'+esc(diaLongo(t.data))+(t.data===hoje?' <span class="hj">Hoje</span>':'')+'</div>'; }
      var p=par(t.turma,t.disciplina), lanc='';
      if(t.coluna && t.coluna_nome) lanc='<span class="gt-pill'+(t.total&&t.lancadas>=t.total?' ok':t.data<=hoje?' warn':'')+'">Pauta: '+esc(t.coluna_nome)+(t.data<=hoje?' · '+t.lancadas+'/'+t.total+' notas':'')+'</span>';
      else if(t.coluna) lanc='<span class="gt-pill warn">A coluna da pauta já não existe</span>';
      else lanc='<span class="gt-pill mut">Sem ligação à pauta</span>';
      h+='<div class="gt-it"><div class="gt-bar" style="background:'+esc(t.cor)+'"></div><div class="gt-hr">'+esc(t.inicio)+(t.fim?'<span>'+esc(t.fim)+'</span>':'')+'</div>'+
        '<div class="gt-tx"><b>'+esc(t.disciplina_nome)+' · '+esc(t.turma_nome)+'</b><small>'+esc(t.tipo)+(t.titulo?' · '+esc(t.titulo):'')+(t.sala?' · '+esc(t.sala):'')+' · '+esc(periodo(p,t.trimestre))+'</small>'+
        (t.conteudos?'<div class="mat">'+esc(t.conteudos)+'</div>':'')+
        '<div class="gt-pills">'+lanc+(t.remarcado&&t.data_anterior?'<span class="gt-pill warn">Remarcado (era '+dm(t.data_anterior)+')</span>':'')+(op.papel!=='professor'&&t.criado_por?'<span class="gt-pill mut">'+esc(t.criado_por)+'</span>':'')+'</div></div>'+
        '<div class="gt-ac">'+(t.coluna&&t.coluna_nome&&t.data<=hoje?'<button class="btn sm pri" data-not="'+esc(t.id)+'">Lançar notas</button>':'')+
        '<button class="btn sm" data-ed="'+esc(t.id)+'">Editar</button><button class="btn sm" data-ap="'+esc(t.id)+'">Apagar</button></div></div>';
    });
    el.innerHTML=h;
    var nb=el.querySelector('#gt-novo'); if(nb) nb.onclick=function(){ form(null); };
    var pn=el.querySelector('#gp-novo'); if(pn) pn.onclick=function(){ formPeriodo(null); };
    el.querySelectorAll('[data-ped]').forEach(function(b){ b.onclick=function(){ formPeriodo(acharP(b.getAttribute('data-ped'))); }; });
    el.querySelectorAll('[data-pap]').forEach(function(b){ b.onclick=function(){ var p=acharP(b.getAttribute('data-pap'));
      GSD.confirmar('Apagar «'+p.nome+'» ('+dm(p.inicio)+' a '+dm(p.fim)+')? O aviso deixa de aparecer. Os testes marcados ficam.',{titulo:'Apagar semana'}).then(function(ok){ if(!ok) return;
        b.disabled=true; api('/periodo-apagar',{id:p.id}).then(function(r){ b.disabled=false; if(!r||!r.ok){ aviso((r&&r.erro)||'Não foi possível apagar.'); return; } aviso('Apagado'); carregar(); }); }); }; });
    var tm=el.querySelector('#gt-tm'); if(tm) tm.onchange=function(){ S.turma=this.value; lista(); };
    el.querySelectorAll('[data-ver]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-ver'), antes=S.ver; S.ver=v; if((v==='todos')!==(antes==='todos')) carregar(); else lista(); }; });
    el.querySelectorAll('[data-ed]').forEach(function(b){ b.onclick=function(){ form(achar(b.getAttribute('data-ed'))); }; });
    el.querySelectorAll('[data-not]').forEach(function(b){ b.onclick=function(){ notas(achar(b.getAttribute('data-not'))); }; });
    el.querySelectorAll('[data-ap]').forEach(function(b){ b.onclick=function(){ var t=achar(b.getAttribute('data-ap'));
      GSD.confirmar('Apagar o '+t.tipo.toLowerCase()+' de '+t.disciplina_nome+' ('+t.turma_nome+') de '+dm(t.data)+'? Deixa de aparecer no portal.'+(t.lancadas?' As notas já lançadas ficam na pauta.':''),{titulo:'Apagar teste'}).then(function(ok){ if(!ok) return;
        b.disabled=true; api(P+'/teste-apagar',{id:t.id}).then(function(r){ b.disabled=false; if(!r||!r.ok){ aviso((r&&r.erro)||'Não foi possível apagar.'); return; } aviso(r.coluna_tirada?'Teste apagado. A coluna vazia saiu da pauta.':'Teste apagado'); carregar(); }); }); }; });
  }
  function achar(id){ return S.d.testes.filter(function(t){ return t.id===id; })[0]; }
  function acharP(id){ return (S.d.periodos||[]).filter(function(p){ return p.id===id; })[0]; }

  /* ---------- semana de testes / exames (só Direcção) ---------- */
  function formPeriodo(p){
    S.vista='periodo'; S.sujo=false;
    var f={ id:p?p.id:'', nome:p?p.nome:'Semana de testes gerais', tipo:p?p.tipo:'testes', inicio:p?p.inicio:'', fim:p?p.fim:'', turmas:p?p.turmas.slice():[], mensagem:p?p.mensagem:'', erro:'' };
    var turmas=[], vistas={}; S.d.pares.forEach(function(x){ if(!vistas[x.turma]){ vistas[x.turma]=1; turmas.push([x.turma,x.turma_nome]); } });
    var NOMES={testes:'Semana de testes gerais',exames:'Época de exames',outro:'Semana de avaliações'};
    function desenhar(){
      el.innerHTML='<div class="gt-top"><h3>'+(f.id?'Editar semana':'Nova semana de testes ou exames')+'</h3></div><div class="gt-form">'+(f.erro?'<div class="gt-err">'+esc(f.erro)+'</div>':'')+
        '<div class="gt-f">O que é<div class="gt-chips">'+[['testes','Testes'],['exames','Exames'],['outro','Outras avaliações']].map(function(x){ return '<button type="button" class="gt-chip'+(f.tipo===x[0]?' on':'')+'" data-pt="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div></div>'+
        '<label class="gt-f">Nome<span class="h">É o título do aviso que aparece aos estudantes e encarregados.</span><input id="pf-nome" maxlength="60" value="'+esc(f.nome)+'"></label>'+
        '<div class="gt-3" style="grid-template-columns:1fr 1fr"><label class="gt-f">Primeiro dia<input type="date" id="pf-ini" value="'+esc(f.inicio)+'"></label><label class="gt-f">Último dia<input type="date" id="pf-fim" value="'+esc(f.fim)+'"></label></div>'+
        '<div class="gt-f">Turmas<span class="h">Sem nenhuma escolhida, o aviso vai para todas as turmas.</span><div class="gt-chips"><button type="button" class="gt-chip'+(!f.turmas.length?' on':'')+'" data-ptm="">Todas as turmas</button>'+
          turmas.map(function(t){ return '<button type="button" class="gt-chip'+(f.turmas.indexOf(t[0])>=0?' on':'')+'" data-ptm="'+esc(t[0])+'">'+esc(t[1])+'</button>'; }).join('')+'</div></div>'+
        '<label class="gt-f">Mensagem <span class="h" style="display:inline">(opcional)</span><textarea id="pf-msg" maxlength="400" placeholder="Ex.: Os testes começam às 7h30. Tragam o cartão de estudante e a calculadora.">'+esc(f.mensagem)+'</textarea></label>'+
        '<div class="gt-bts"><button type="button" class="btn" id="pf-x">Cancelar</button><button type="button" class="btn pri" id="pf-ok">'+(f.id?'Guardar alterações':'Publicar o aviso')+'</button></div></div>';
      var q=function(x){ return el.querySelector(x); };
      el.querySelectorAll('[data-pt]').forEach(function(b){ b.onclick=function(){ var antes=f.tipo; f.tipo=b.getAttribute('data-pt'); if(!f.nome.trim()||f.nome===NOMES[antes]) f.nome=NOMES[f.tipo]; S.sujo=true; desenhar(); }; });
      el.querySelectorAll('[data-ptm]').forEach(function(b){ b.onclick=function(){ var t=b.getAttribute('data-ptm'); if(!t) f.turmas=[]; else { var i=f.turmas.indexOf(t); if(i>=0) f.turmas.splice(i,1); else f.turmas.push(t); } S.sujo=true; desenhar(); }; });
      [['#pf-nome','nome'],['#pf-ini','inicio'],['#pf-fim','fim'],['#pf-msg','mensagem']].forEach(function(x){ var i=q(x[0]); i.oninput=i.onchange=function(){ f[x[1]]=this.value; S.sujo=true; }; });
      q('#pf-x').onclick=function(){ GSD.se(S.sujo,'Sair sem guardar?').then(function(ok){ if(ok) lista(); }); };
      q('#pf-ok').onclick=function(){
        var err=!f.nome.trim()?'Escreva o nome.':(!f.inicio||!f.fim)?'Escolha o primeiro e o último dia.':f.fim<f.inicio?'O último dia tem de ser depois do primeiro.':'';
        if(err){ f.erro=err; desenhar(); return; }
        var b=this; b.disabled=true; b.textContent='A guardar…';
        api('/periodo-guardar',{id:f.id, nome:f.nome, tipo:f.tipo, inicio:f.inicio, fim:f.fim, turmas:f.turmas, mensagem:f.mensagem}).then(function(r){
          if(!S.vivo) return;
          if(!r||!r.ok){ f.erro=(r&&r.erro)||'Não foi possível guardar.'; desenhar(); return; }
          S.sujo=false; aviso(f.id?'Actualizado':'Aviso publicado. Já aparece aos estudantes e encarregados.'); carregar(); });
      };
    }
    desenhar();
  }

  /* ---------- marcar / editar ---------- */
  function form(t){
    S.vista='form'; S.sujo=false;
    var pares=S.d.pares, p0=t?par(t.turma,t.disciplina):(S.turma?pares.filter(function(p){ return p.turma===S.turma; })[0]:null)||pares[0];
    S.f={ id:t?t.id:'', par:p0?p0.turma+'|'+p0.disciplina:'', tri:t?t.trimestre:triAgora(p0), data:t?t.data:'', inicio:t?t.inicio:'', fim:t?t.fim:'', tipo:t?t.tipo:'Teste',
      titulo:t?t.titulo:'', conteudos:t?t.conteudos:'', sala:t?t.sala:'', coluna:t?t.coluna:null, peso:'', cols:null, erro:'' };
    desenhar(); colunas();
  }
  function parF(){ var k=S.f.par.split('|'); return par(k[0],k[1]); }
  function colunas(){
    var f=S.f, p=parF(); f.cols=null; desenhar();
    if(!p) return;
    var vez=f.vez=(f.vez||0)+1;
    api(P+'/teste-colunas',{turma:p.turma, disciplina:p.disciplina, trimestre:f.tri, id:f.id}).then(function(r){
      if(!S.vivo||S.vista!=='form'||vez!==f.vez) return;
      if(!r||!r.ok){ f.cols={erro:(r&&r.erro)||'Não foi possível ler a pauta.'}; desenhar(); return; }
      f.cols=r;
      var ok=function(id){ return r.colunas.some(function(c){ return c.id===id && !c.ocupada; }); };
      if(f.coluna==null || (f.coluna && f.coluna!=='nova' && !ok(f.coluna))){
        if(!r.colunas.length){ f.coluna=''; }
        else { var livre=r.colunas.filter(function(c){ return !c.ocupada && !c.lancadas && c.tipo!=='EX' && c.tipo!=='RC' && c.tipo!=='ACP'; })[0];
          if(f.tipo==='Avaliação trimestral'){ var at=r.colunas.filter(function(c){ return c.tipo==='ACP' && !c.ocupada; })[0]; if(at) livre=at; }
          if(f.tipo==='Exame'){ var ex=r.colunas.filter(function(c){ return c.tipo==='EX' && !c.ocupada; })[0]; if(ex) livre=ex; }
          f.coluna=livre?livre.id:(r.pode_nova?'nova':''); }
      }
      desenhar();
    });
  }
  function desenhar(){
    var f=S.f, pares=S.d.pares, p=parF(), tipos=S.d.tipos||['Teste'];
    var h='<div class="gt-top"><h3>'+(f.id?'Editar teste':'Marcar teste')+'</h3></div><div class="gt-form">'+(f.erro?'<div class="gt-err">'+esc(f.erro)+'</div>':'')+
      '<label class="gt-f">Turma e disciplina<select id="gf-par">'+pares.map(function(x){ var k=x.turma+'|'+x.disciplina; return '<option value="'+esc(k)+'"'+(k===f.par?' selected':'')+'>'+esc(x.turma_nome+' · '+x.disciplina_nome)+'</option>'; }).join('')+'</select></label>'+
      '<div class="gt-f">'+(p&&p.periodos===2?'Semestre':'Trimestre')+'<div class="gt-chips">'+(p&&p.periodos===2?[1,2]:[1,2,3]).map(function(n){ return '<button type="button" class="gt-chip'+(f.tri===n?' on':'')+'" data-tri="'+n+'">'+n+'º '+(p&&p.periodos===2?'semestre':'trimestre')+'</button>'; }).join('')+'</div></div>'+
      '<div class="gt-3"><label class="gt-f">Data<input type="date" id="gf-data" value="'+esc(f.data)+'"></label><label class="gt-f">Início<input type="time" id="gf-ini" value="'+esc(f.inicio)+'"></label><label class="gt-f">Fim <span class="h" style="display:inline">(opcional)</span><input type="time" id="gf-fim" value="'+esc(f.fim)+'"></label></div>'+
      '<div class="gt-f">Tipo de avaliação<div class="gt-chips">'+tipos.map(function(x){ return '<button type="button" class="gt-chip'+(f.tipo===x?' on':'')+'" data-tipo="'+esc(x)+'">'+esc(x)+'</button>'; }).join('')+'</div></div>'+
      '<label class="gt-f">Título <span class="h" style="display:inline">(opcional)</span><input id="gf-tit" maxlength="60" placeholder="Ex.: Equações do 2º grau" value="'+esc(f.titulo)+'"></label>'+
      '<label class="gt-f">Matéria que sai <span class="h" style="display:inline">(opcional, aparece no portal)</span><textarea id="gf-con" maxlength="600" placeholder="Ex.: Capítulos 3 e 4, exercícios da página 52">'+esc(f.conteudos)+'</textarea></label>'+
      '<label class="gt-f">Sala <span class="h" style="display:inline">(opcional)</span><input id="gf-sala" maxlength="40" placeholder="Sala da turma" value="'+esc(f.sala)+'"></label>'+
      '<div class="gt-f">Coluna da pauta<span class="h">As notas lançadas neste teste vão para esta coluna da pauta. Assim não é preciso lançá-las duas vezes.</span>'+colunasHtml()+'</div>'+
      '<div class="gt-bts"><button type="button" class="btn" id="gf-x">Cancelar</button><button type="button" class="btn pri" id="gf-ok">'+(f.id?'Guardar alterações':'Marcar teste')+'</button></div></div>';
    el.innerHTML=h;
    var q=function(s){ return el.querySelector(s); };
    q('#gf-par').onchange=function(){ f.par=this.value; var np=parF(); if(np&&np.periodos===2&&f.tri>2) f.tri=triAgora(np); f.coluna=null; S.sujo=true; colunas(); };
    el.querySelectorAll('[data-tri]').forEach(function(b){ b.onclick=function(){ f.tri=+b.getAttribute('data-tri'); f.coluna=null; S.sujo=true; colunas(); }; });
    el.querySelectorAll('[data-tipo]').forEach(function(b){ b.onclick=function(){ f.tipo=b.getAttribute('data-tipo'); S.sujo=true; desenhar(); }; });
    el.querySelectorAll('[data-col]').forEach(function(b){ b.onclick=function(){ f.coluna=b.getAttribute('data-col'); S.sujo=true; desenhar(); }; });
    [['#gf-data','data'],['#gf-ini','inicio'],['#gf-fim','fim'],['#gf-tit','titulo'],['#gf-con','conteudos'],['#gf-sala','sala'],['#gf-peso','peso']].forEach(function(x){ var i=q(x[0]); if(i) i.oninput=i.onchange=function(){ f[x[1]]=this.value; S.sujo=true; }; });
    q('#gf-x').onclick=function(){ GSD.se(S.sujo,'Sair sem guardar o teste?').then(function(ok){ if(ok) lista(); }); };
    q('#gf-ok').onclick=guardar;
  }
  function colunasHtml(){
    var f=S.f, r=f.cols;
    if(!r) return '<div class="gt-sub" style="margin:6px 2px 0">A ler a pauta…</div>';
    if(r.erro) return '<div class="gt-err" style="margin-top:6px">'+esc(r.erro)+'</div>';
    if(r.modo!=='numerica'&&r.modo!=='semestral') return '<div class="gt-nota" style="margin:6px 0 0">'+esc(MODO_TXT[r.modo]||'Nesta turma as notas lançam-se na página de Notas.')+'</div>';
    var h='<div class="gt-chips">'+r.colunas.map(function(c){ var oc=c.ocupada;
      return '<button type="button" class="gt-chip'+(f.coluna===c.id?' on':'')+'" data-col="'+esc(c.id)+'"'+(oc?' disabled title="Já ligada ao teste de '+esc(dm(oc.data))+'"':'')+'>'+esc(c.nome)+(c.peso?' ('+c.peso+' pts)':'')+'<small>'+(oc?'Teste de '+esc(dm(oc.data)):c.lancadas?c.lancadas+' nota(s) já lançada(s)':'Vazia')+'</small></button>'; }).join('')+
      (r.pode_nova?'<button type="button" class="gt-chip'+(f.coluna==='nova'?' on':'')+'" data-col="nova">+ Nova coluna<small>Acrescenta à pauta</small></button>':'')+
      '<button type="button" class="gt-chip'+(f.coluna===''?' on':'')+'" data-col="">Não ligar<small>Só no calendário</small></button></div>';
    if(f.coluna==='nova' && r.soma) h+='<label class="gt-f" style="margin:10px 0 0;max-width:260px">Quanto vale o teste (pontos)<span class="h">A pauta é por somatório. Faltam '+r.peso_livre+' pontos para os 100.</span><input id="gf-peso" type="number" min="1" max="100" inputmode="numeric" value="'+esc(f.peso)+'"></label>';
    var sel=r.colunas.filter(function(c){ return c.id===f.coluna; })[0];
    if(sel && sel.lancadas) h+='<div class="gt-nota" style="margin:10px 0 0">A coluna '+esc(sel.nome)+' já tem '+sel.lancadas+' nota(s). As notas deste teste vão substituí-las quando as lançar.</div>';
    return h;
  }
  function guardar(){
    var f=S.f, p=parF(), b=el.querySelector('#gf-ok');
    var err=!p?'Escolha a turma e a disciplina.':!f.data?'Escolha a data do teste.':!f.inicio?'Escreva a hora de início.':(f.fim&&f.fim<=f.inicio)?'A hora de fim tem de ser depois da hora de início.':(f.cols&&!f.cols.erro&&f.coluna==null)?'Espere um instante: a ler a pauta.':'';
    if(err){ f.erro=err; desenhar(); window.scrollTo(0,0); return; }
    b.disabled=true; b.textContent='A guardar…';
    api(P+'/teste-guardar',{id:f.id, turma:p.turma, disciplina:p.disciplina, trimestre:f.tri, data:f.data, inicio:f.inicio, fim:f.fim, tipo:f.tipo, titulo:f.titulo, conteudos:f.conteudos, sala:f.sala, coluna:f.coluna||'', peso:f.peso}).then(function(r){
      if(!S.vivo) return;
      if(!r||!r.ok){ f.erro=(r&&r.erro)||'Não foi possível guardar.'; desenhar(); window.scrollTo(0,0); return; }
      S.sujo=false; aviso(f.id?'Teste actualizado':'Teste marcado. Já aparece no portal.'); if(r.aviso) setTimeout(function(){ aviso(r.aviso); },900);
      S.ver='proximos'; carregar();
    });
  }

  /* ---------- lançar notas ---------- */
  function notas(t){
    S.vista='notas'; S.sujo=false;
    el.innerHTML='<div class="gt-vazio">A abrir as notas…</div>';
    api(P+'/teste-notas',{id:t.id}).then(function(r){
      if(!S.vivo||S.vista!=='notas') return;
      if(!r||!r.ok){ el.innerHTML='<div class="gt-err">'+esc((r&&r.erro)||'Não foi possível abrir.')+'</div><button class="btn" id="gn-v">Voltar</button>'; el.querySelector('#gn-v').onclick=lista; return; }
      S.n=r; desenharNotas();
    });
  }
  function ler(v,max){ v=String(v==null?'':v).trim().replace(',','.'); if(v==='') return null; var n=Number(v); return (isFinite(n)&&n>=0&&n<=max)?Math.round(n*10)/10:NaN; }
  function desenharNotas(){
    var r=S.n, T=r.teste, ap=10, max=r.max;
    var h='<div class="gt-top"><h3>Notas · '+esc(T.disciplina_nome)+' · '+esc(T.turma_nome)+'</h3></div>'+
      '<p class="gt-sub">'+esc(T.tipo)+(T.titulo?' · '+esc(T.titulo):'')+' de '+esc(diaLongo(T.data))+'. As notas vão para a coluna <b>'+esc(r.coluna.nome)+'</b> da pauta ('+T.trimestre+'º período). '+
      (r.pontos?'Escreva os pontos obtidos, de 0 a '+max+'.':'Notas de 0 a 20.')+' '+(r.publicado?'A pauta está publicada: as famílias vêem as notas logo que guardar.':'As famílias só vêem as notas quando a pauta for publicada.')+'</p>'+
      '<div class="gt-wrap"><table class="gt-tb"><thead><tr><th>Nº</th><th>Estudante</th><th style="width:100px">'+(r.pontos?'Pontos':'Nota')+'</th></tr></thead><tbody>'+
      r.estudantes.map(function(e,i){ return '<tr><td class="n">'+esc(e.numero||i+1)+'</td><td>'+esc(e.nome)+'</td><td><input inputmode="decimal" data-i="'+i+'" value="'+(e.nota==null?'':fmt(e.nota))+'"'+(!r.pontos&&e.nota!=null&&Math.round(e.nota)<ap?' class="neg"':'')+'></td></tr>'; }).join('')+
      '</tbody></table></div>'+
      '<div class="gt-bts" style="align-items:center;margin-top:12px"><span class="gt-sub" id="gn-c" style="margin:0 auto 0 2px"></span><button class="btn" id="gn-x">Voltar</button><button class="btn pri" id="gn-ok">Guardar notas</button></div>';
    el.innerHTML=h;
    var ins=Array.prototype.slice.call(el.querySelectorAll('input[data-i]'));
    function conta(){ var n=ins.filter(function(i){ return i.value.trim()!==''; }).length; el.querySelector('#gn-c').textContent=n+' de '+ins.length+' lançada(s)'; }
    ins.forEach(function(i,k){
      i.oninput=function(){ S.sujo=true; var v=ler(i.value,max); i.classList.toggle('mau',isNaN(v)); i.classList.toggle('neg',!r.pontos&&v!=null&&!isNaN(v)&&Math.round(v)<ap); conta(); };
      i.onkeydown=function(ev){ if(ev.key==='Enter'||ev.key==='ArrowDown'){ ev.preventDefault(); if(ins[k+1]) ins[k+1].focus(); } if(ev.key==='ArrowUp'&&ins[k-1]){ ev.preventDefault(); ins[k-1].focus(); } };
    });
    conta();
    el.querySelector('#gn-x').onclick=function(){ GSD.se(S.sujo,'Tem notas por guardar. Voltar mesmo assim?').then(function(ok){ if(ok) carregar(); }); };
    el.querySelector('#gn-ok').onclick=function(){
      var b=this, out={}, mau=null;
      ins.forEach(function(i){ var e=r.estudantes[+i.getAttribute('data-i')], v=ler(i.value,max); if(isNaN(v)&&!mau) mau=e; out[e.id]=isNaN(v)?i.value:v; });
      if(mau){ aviso('Verifique a nota de '+mau.nome+' ('+(r.pontos?'0 a '+max+' pontos':'0 a 20')+')'); return; }
      b.disabled=true; b.textContent='A guardar…';
      api(P+'/teste-notas-guardar',{id:T.id, notas:out}).then(function(x){
        b.disabled=false; b.textContent='Guardar notas';
        if(!x||!x.ok){ aviso((x&&x.erro)||'Não foi possível guardar.'); return; }
        S.sujo=false; r.estudantes.forEach(function(e){ e.nota=out[e.id]; }); aviso('Notas guardadas na pauta · '+x.lancadas+' de '+x.total);
      });
    };
  }

  carregar();
  return { sujo:function(){ return S.sujo; }, parar:function(){ S.vivo=false; } };
}
window.GSTestes={ montar:montar, fmt:fmt, diaLongo:diaLongo, banner:banner };
})();
