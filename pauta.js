/* Gescolar · editor de pautas (usado em professor.html e direccao.html)
   GSPauta.montar(elemento, pauta, { guardar: function(grelha, publicado){ return Promise<{ok, erro, grelha, publicado}> }, aviso: function(texto){},
                                     ia: function(grelha, todas){ return Promise<{ok, erro, apreciacoes:{id:texto}, feitas, usados, limite}> } (opcional) })
   v5.9: cada estudante tem uma apreciação (grelha.obs[id]; na escolinha é a observação notas[id].o). O botão «Apreciações com IA» sugere-as.
   pauta = { turma:{nome}, disciplina:{nome,cor}, trimestre, estudantes:[{id,nome,numero}], grelha:{colunas,notas}, publicado, actualizado_por, regras:{aprovacao} }
   Média do trimestre: MT = (2 x MACS + AT) / 3 ; sem AT, MT = MACS (v6.2: a coluna de tipo ACP mostra-se como AT, avaliação trimestral)
   v5.29: ensino técnico-profissional → avaliação por competências (C / AC por resultado de aprendizagem, reavaliação) */
(function(){
'use strict';
/* se a página ainda não tiver o dialogo.js (cópia antiga em memória), usa as janelas do navegador */
if(!window.GSD) window.GSD={confirmar:function(m,o){return Promise.resolve(window.confirm((o&&o.titulo?o.titulo+'\n\n':'')+m));},se:function(c,f,o){return Promise.resolve(!c||window.confirm((o&&o.titulo?o.titulo+'\n\n':'')+(typeof f==='function'?f():f)));},pedir:function(m,v,o){return Promise.resolve(window.prompt((o&&o.titulo?o.titulo+'\n':'')+m,v==null?'':v));},avisar:function(m,o){window.alert((o&&o.titulo?o.titulo+'\n\n':'')+m);return Promise.resolve(true);}};
var CSS = '' +
'.gp-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px}' +
'.gp-top h3{margin:0;font-size:18px}' +
'.gp-top .gp-sub{color:var(--muted);font-size:13px;margin-top:2px}' +
'.gp-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
'.gp-wrap{overflow:auto;border:1px solid var(--line);border-radius:12px;background:var(--surface);max-height:70vh}' +
'.gp{border-collapse:separate;border-spacing:0;width:100%;font-size:14px}' +
'.gp th,.gp td{padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap;text-align:center;background:var(--surface)}' +
'.gp thead th{position:sticky;top:0;z-index:2;font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);font-weight:700;background:var(--surface)}' +
'.gp th.nm,.gp td.nm{position:sticky;left:0;z-index:1;text-align:left;min-width:170px;max-width:220px;overflow:hidden;text-overflow:ellipsis;border-right:1px solid var(--line)}' +
'.gp thead th.nm{z-index:3}' +
'.gp td.nm b{font-weight:600;font-size:14px}' +
'.gp td.nm small{display:block;color:var(--muted);font-family:var(--f-mono);font-size:11px}' +
'.gp th.col{cursor:pointer}' +
'.gp th.col:hover{color:var(--blue)}' +
'.gp th.acp{color:var(--ink)}' +
'.gp-modo{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 12px;padding:8px 10px;border:1px solid var(--line);border-radius:12px;background:var(--surface2,#F5F7FB)}' +
'.gp-modo .gp-ml{font-size:12.5px;font-weight:700;color:var(--muted);margin-right:2px}' +
'.gp-modo button{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:9px;padding:6px 11px;font:700 12.5px var(--f-body,inherit);cursor:pointer}' +
'.gp-modo button:hover{border-color:var(--blue)}' +
'.gp-modo button.on{background:var(--blue);border-color:var(--blue);color:#fff}' +
'@media print{.gp-modo{display:none!important}}' +
'.gp th .gp-peso{display:block;font-size:10px;letter-spacing:0;text-transform:none;color:var(--blue);font-weight:700}' +
'.gp input{width:54px;height:34px;border:1px solid var(--line);border-radius:7px;text-align:center;font:600 14px var(--f-mono);background:var(--surface);color:var(--ink)}' +
'.gp input:focus{outline:2px solid var(--blue);outline-offset:-1px}' +
'.gp input.neg{color:var(--bad)}' +
'.gp input.mau{border-color:var(--bad);background:var(--bad-soft)}' +
'.gp td.calc{font:700 14px var(--f-mono);min-width:56px}' +
'.gp td.mt{font-size:15px}' +
'.gp .neg{color:var(--bad)}' +
'.gp .pos{color:var(--ok)}' +
'.gp-foot{display:flex;gap:16px;flex-wrap:wrap;margin-top:12px;font-size:13.5px;color:var(--muted)}' +
'.gp-foot b{color:var(--ink);font-family:var(--f-mono)}' +
'.gp-err{background:var(--bad-soft);color:var(--bad);border-radius:8px;padding:10px 12px;font-size:14px;font-weight:600;margin-bottom:10px}' +
'.gp-pub{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 12px;border:1px solid var(--line);border-radius:9px;font-weight:600;font-size:14px;cursor:pointer;background:var(--surface);color:var(--ink)}' +
'.gp td.ap{text-align:left;min-width:280px;white-space:normal}' +
'.gp td.ap textarea{display:block;width:100%;min-width:260px;min-height:38px;border:1px solid var(--line);border-radius:7px;padding:6px 8px;font:400 13px/1.35 var(--f-body);resize:vertical;background:var(--surface);color:var(--ink)}' +
'.gp td.ap textarea:focus{outline:2px solid var(--blue);outline-offset:-1px}' +
'.gp .ia-nova{background:#F3F0FF!important;border-color:#B9A8F5!important}' +
'.gp-ia{background:linear-gradient(135deg,#6D4AFF,#0A64DC)!important;color:#fff!important;border-color:transparent!important}' +
'.gp-ia[disabled]{opacity:.7}' +
'@media print{.gp-acts,.gp-hint{display:none!important}.gp-wrap{max-height:none;overflow:visible;border:0}.gp input{border:0;width:auto}.gp td.ap textarea{border:0;resize:none;padding:0}.gp .ia-nova{background:none!important}}';
function estilo(){ if(document.getElementById('gp-css')) return; var s=document.createElement('style'); s.id='gp-css'; s.textContent=CSS; document.head.appendChild(s); }
function esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function r1(n){ return Math.round(n*10)/10; }
function fmt(n){ return n==null||isNaN(n) ? '—' : String(r1(n)).replace('.',','); }
function ler(v){ v=String(v==null?'':v).trim().replace(',','.'); if(v==='') return null; var n=Number(v); return (isFinite(n) && n>=0 && n<=20) ? r1(n) : NaN; }
/* v6.12 · somatório (percentagem): cada coluna vale «peso» pontos (somam 100). G.soma = {lancamento:'pontos'|'valores'} */
function lerMax(v, max){ v=String(v==null?'':v).trim().replace(',','.'); if(v==='') return null; var n=Number(v); return (isFinite(n) && n>=0 && n<=max) ? r1(n) : NaN; }
function soma(G, cols, linha){
  var lanc=(G.soma&&G.soma.lancamento)==='valores'?'valores':'pontos', ob=0, av=0, tot=0;
  cols.forEach(function(c){ var p=+c.peso||0; tot+=p; var v=linha[c.id]; if(typeof v!=='number'||p<=0) return; ob+= lanc==='valores' ? v/20*p : Math.min(v,p); av+=p; });
  var pct=av? r1(ob/av*100) : null;
  return { pct:pct, pontos:r1(ob), avaliado:av, total:tot, mt: pct===null?null:r1(pct/5), completa: tot>0 && av>=tot };
}
function somaInicial(P, G){
  if(G.soma) return G.soma;
  var temNotas=Object.keys(G.notas||{}).some(function(k){ return Object.keys(G.notas[k]||{}).some(function(c){ return c!=='ex'&&c!=='rc'; }); });
  var R=P.regras||{}; if(R.modelo==='somatorio' && !temNotas) return { lancamento: R.lancamento==='valores'?'valores':'pontos' };
  return null;
}
function repartir(cols){ var sem=cols.filter(function(c){ return !(+c.peso>0); }); if(!sem.length) return; var usado=cols.reduce(function(a,c){ return a+(+c.peso||0); },0), resto=Math.max(0,100-usado), cada=Math.floor(resto/sem.length)||0;
  sem.forEach(function(c,i){ c.peso = i===sem.length-1 ? Math.max(1,resto-cada*(sem.length-1)) : Math.max(1,cada); }); }
function avisoPesos(cols){ var t=cols.reduce(function(a,c){ return a+(+c.peso||0); },0); return t===100 ? '' : '<div class="gp-err" style="background:var(--warn-soft,#FFF6E0);color:#8a5a00">As avaliações somam '+t+' pontos. Ajuste para que somem 100 (clique no nome da coluna para mudar quanto vale).</div>'; }
/* v6.12.1 · cada pauta escolhe a forma de avaliar (a Direcção ou o professor), com conversão das notas já lançadas */
function temNotasEm(G, cols){ return Object.keys(G.notas||{}).some(function(k){ var l=G.notas[k]||{}; return cols.some(function(c){ return typeof l[c.id]==='number'; }); }); }
function converterNotas(G, cols, de, para){   // de/para: 'media' | 'valores' (0 a 20) | 'pontos' (0 até ao peso)
  Object.keys(G.notas||{}).forEach(function(k){ var l=G.notas[k]||{}; cols.forEach(function(c){ var v=l[c.id]; if(typeof v!=='number') return; var p=+c.peso||0;
    var v20 = de==='pontos' ? (p? v/p*20 : 0) : v, nv = para==='pontos' ? v20/20*p : v20, mx = para==='pontos' ? p : 20; l[c.id]=r1(Math.min(mx, Math.max(0, nv))); }); });
}
function barraModo(SOMA){
  return '<div class="gp-modo" role="group" aria-label="Forma de avaliar esta pauta"><span class="gp-ml">Avaliar esta pauta por</span>'+
    '<button type="button" data-modo="media" class="'+(!SOMA?'on':'')+'">Média · 0 a 20</button><button type="button" data-modo="soma" class="'+(SOMA?'on':'')+'">Percentagem · somatório</button>'+
    (SOMA?'<span class="gp-ml" style="margin-left:10px">Lançar em</span><button type="button" data-lanc="pontos" class="'+(SOMA.lancamento!=='valores'?'on':'')+'">Pontos</button><button type="button" data-lanc="valores" class="'+(SOMA.lancamento==='valores'?'on':'')+'">0 a 20</button>':'')+'</div>';
}
var AVISO_CONV='Já há notas nesta pauta. Ao mudar, o Gescolar converte-as (ex.: 24 em 30 pontos = 16 valores; 16 valores numa avaliação que vale 30 = 24 pontos).\n\nContinuar?';
function medias(cols, linha){
  var acs=[], acp=null;
  cols.forEach(function(c){ var v=linha[c.id]; if(typeof v!=='number') return; if(c.tipo==='ACP') acp=v; else acs.push(v); });
  var macs = acs.length ? r1(acs.reduce(function(a,b){ return a+b; },0)/acs.length) : null;
  var mt = (macs!==null && acp!==null) ? r1((2*macs+acp)/3) : (macs!==null ? macs : acp);
  return { macs:macs, acp:acp, mt:mt, completa: macs!==null && acp!==null };
}
var TRI=['','1º trimestre','2º trimestre','3º trimestre'];
/* ---------- IA: sugestão de apreciações ---------- */
var IA_TXT='✨ Apreciações com IA';
function botaoIA(P, op){ return (P.ia && op.ia) ? '<button class="btn sm gp-ia" type="button" data-gp="ia" title="A IA sugere uma apreciação para cada estudante com notas. Pode editar antes de guardar.">'+IA_TXT+'</button>' : ''; }
/* ctx: { grelha:fn → grelha a enviar, notas:fn(id) → tem notas?, tem:fn(id) → já tem apreciação?, aplicar:fn({id:texto}) } */
function ligarIA(el, P, op, ctx){
  var b=el.querySelector('[data-gp=ia]'); if(!b) return;
  b.onclick=function(){
    if(b.disabled) return;
    var com=P.estudantes.filter(function(e){ return ctx.notas(e.id); });
    if(!com.length){ if(op.aviso) op.aviso('Lance primeiro as notas: a IA escreve as apreciações a partir delas.'); return; }
    var todas=!com.some(function(e){ return !ctx.tem(e.id); });
    GSD.se(todas, 'Todos os estudantes com notas já têm apreciação.\nPedir à IA para reescrever todas? As actuais serão substituídas.', {ok:'Sim, reescrever'}).then(function(_ok){ if(!_ok) return;
    b.disabled=true; b.textContent='A IA está a escrever…';
    Promise.resolve(op.ia(ctx.grelha(), todas)).then(function(r){
      b.disabled=false; b.textContent=IA_TXT;
      if(!r || !r.ok){ if(op.aviso) op.aviso((r&&r.erro)||'A IA não respondeu. Tente de novo.'); return; }
      ctx.aplicar(r.apreciacoes||{});
      if(op.aviso) op.aviso('A IA escreveu '+(r.feitas||0)+' apreciação(ões). Reveja e clique em Guardar.'+(r.limite?' ('+r.usados+' de '+r.limite+' pedidos este mês)':''));
    }, function(){ b.disabled=false; b.textContent=IA_TXT; if(op.aviso) op.aviso('A IA não respondeu. Verifique a internet e tente de novo.'); });
    });
  };
}
function celAp(G, e, ri, novas){ var v=(G.obs||{})[e.id]||''; return '<td class="ap"><textarea data-ap="'+ri+'" rows="2" maxlength="400" placeholder="Apreciação (opcional)"'+(novas[e.id]?' class="ia-nova"':'')+' aria-label="Apreciação de '+esc(e.nome)+'">'+esc(v)+'</textarea></td>'; }
function ligarAp(el, P, G, novas, marcarSujo){
  Array.prototype.forEach.call(el.querySelectorAll('textarea[data-ap]'),function(t){ t.oninput=function(){ var e=P.estudantes[+t.getAttribute('data-ap')]; G.obs=G.obs||{}; var v=t.value; if(v.trim()) G.obs[e.id]=v; else delete G.obs[e.id]; delete novas[e.id]; t.classList.remove('ia-nova'); marcarSujo(true); }; });
}

var NIV={A:['Adquirido','ok'],E:['Em aquisição','warn'],N:['Não adquirido','bad']};
/* Escolinha: avaliação descritiva (A adquirido · E em aquisição · N não adquirido + observação) */
function montarDescritiva(el, P, op){
  estilo(); op=op||{};
  var G={modo:'descritiva', notas:JSON.parse(JSON.stringify((P.grelha&&P.grelha.notas)||{}))}, pub=!!P.publicado, sujo=false, aGuardar=false, novas={};
  function marcarSujo(){ sujo=true; var b=el.querySelector('[data-gp=save]'); if(b) b.textContent='Guardar *'; if(op.sujo) op.sujo(true); }
  function desenhar(erro){
    el.innerHTML='<div class="gp-top"><div><h3>'+esc(P.disciplina.nome)+' · '+esc(P.turma.nome)+'</h3><div class="gp-sub">'+TRI[P.trimestre]+' · avaliação descritiva · '+P.estudantes.length+' crianças'+(P.actualizado_por?' · última gravação: '+esc(P.actualizado_por):'')+'</div></div>'+
      '<div class="gp-acts">'+botaoIA(P,op)+'<label class="gp-pub"><input type="checkbox" data-gp="pub"'+(pub?' checked':'')+'> Publicar às famílias</label><button class="btn" type="button" data-gp="print">Imprimir</button><button class="btn pri" type="button" data-gp="save">Guardar'+(sujo?' *':'')+'</button></div></div>'+
      (erro?'<div class="gp-err">'+esc(erro)+'</div>':'')+
      (P.estudantes.length? '<div class="gp-wrap"><table class="gp" style="width:100%"><thead><tr><th class="nm" style="max-width:none;position:static;white-space:normal">Crianças</th></tr></thead><tbody>'+
        P.estudantes.map(function(e,ri){ var l=G.notas[e.id]||{};
          return '<tr><td class="nm" style="max-width:none;min-width:0;position:static;white-space:normal"><div style="display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap"><div style="min-width:0"><b>'+esc(e.nome)+'</b><small>'+esc(e.numero)+'</small></div>'+
            '<div style="white-space:nowrap">'+['A','E','N'].map(function(k){ return '<button type="button" class="btn sm" data-r="'+ri+'" data-n="'+k+'" title="'+NIV[k][0]+'" style="min-width:38px;margin:0 2px;'+(l.n===k?'background:var(--'+(NIV[k][1]==='ok'?'ok':NIV[k][1]==='warn'?'warn':'bad')+');border-color:transparent;color:#fff':'')+'">'+k+'</button>'; }).join('')+'</div></div>'+
            '<textarea data-o="'+ri+'" maxlength="400" rows="2" placeholder="Observação (opcional)"'+(novas[e.id]?' class="ia-nova"':'')+' style="display:block;width:100%;margin-top:8px;text-align:left;font:400 14px/1.35 var(--f-body);min-height:38px;padding:6px 8px;border:1px solid var(--line,#DDE3EC);border-radius:8px;resize:vertical;background:var(--surface);color:var(--ink)">'+esc(l.o||'')+'</textarea></td></tr>'; }).join('')+'</tbody></table></div>' : '<div class="gp-err" style="background:var(--surface2,#EEF2F8);color:var(--muted)">Esta turma ainda não tem crianças matriculadas.</div>')+
      '<div class="gp-foot" data-gp="foot"></div><p class="gp-hint small muted" style="margin:10px 0 0">A = adquirido · E = em aquisição · N = não adquirido. A observação aparece às famílias no portal.</p>';
    rodape(); ligar();
  }
  function rodape(){ var c={A:0,E:0,N:0}, n=0; P.estudantes.forEach(function(e){ var l=G.notas[e.id]; if(l&&l.n){ c[l.n]++; n++; } }); var f=el.querySelector('[data-gp=foot]'); if(f) f.innerHTML='<span>Avaliadas: <b>'+n+'/'+P.estudantes.length+'</b></span><span>Adquirido: <b>'+c.A+'</b></span><span>Em aquisição: <b>'+c.E+'</b></span><span>Não adquirido: <b>'+c.N+'</b></span>'; }
  function ligar(){
    Array.prototype.forEach.call(el.querySelectorAll('[data-n]'),function(b){ b.onclick=function(){ var e=P.estudantes[+b.getAttribute('data-r')], l=G.notas[e.id]=G.notas[e.id]||{}, k=b.getAttribute('data-n'); l.n = l.n===k ? '' : k; if(!l.n) delete l.n; marcarSujo(); desenhar(); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-o]'),function(i){ i.oninput=function(){ var e=P.estudantes[+i.getAttribute('data-o')], l=G.notas[e.id]=G.notas[e.id]||{}; l.o=i.value; delete novas[e.id]; i.classList.remove('ia-nova'); marcarSujo(); }; });
    ligarIA(el, P, op, { grelha:function(){ return G; }, notas:function(id){ return !!(G.notas[id]&&G.notas[id].n); }, tem:function(id){ return !!(G.notas[id]&&String(G.notas[id].o||'').trim()); },
      aplicar:function(m){ Object.keys(m).forEach(function(id){ var l=G.notas[id]=G.notas[id]||{}; l.o=m[id]; novas[id]=1; }); marcarSujo(); desenhar(); } });
    el.querySelector('[data-gp=pub]').onchange=function(){ pub=this.checked; marcarSujo(); };
    el.querySelector('[data-gp=print]').onclick=function(){ window.print(); };
    el.querySelector('[data-gp=save]').onclick=function(){ if(aGuardar) return; aGuardar=true; var b=this; b.disabled=true; b.textContent='A guardar…';
      op.guardar(G,pub).then(function(r){ aGuardar=false; if(!r||!r.ok){ desenhar((r&&r.erro)||'Não foi possível guardar.'); return; } G={modo:'descritiva',notas:(r.grelha&&r.grelha.notas)||{}}; pub=!!r.publicado; sujo=false; novas={}; if(op.sujo) op.sujo(false); desenhar(); if(op.aviso) op.aviso(pub?'Avaliação guardada e publicada às famílias':'Avaliação guardada (ainda não publicada)'); }); };
  }
  desenhar();
  return { sujo:function(){ return sujo; } };
}

/* Ensino superior e técnico: pauta semestral (frequência, exame, recorrência) */
var SEM=['','1º semestre','2º semestre'];
var EST_SEM={sem:['Sem notas','muted'],dispensado:['Dispensado','ok'],excluido:['Excluído','bad'],admitido:['Admitido a exame','info'],aprovado:['Aprovado','ok'],recorrencia:['Vai à recorrência','warn'],reprovado:['Reprovado','bad']};
function mediasSem(cols, n, R){
  R=R||{}; var ap=R.aprovacao||10, disp=R.dispensa||14, adm=R.admissao||10, p=(R.peso_exame||50)/100;
  var fs=[]; cols.forEach(function(c){ if(c.tipo==='F' && typeof n[c.id]==='number') fs.push(n[c.id]); });
  var freq=fs.length? r1(fs.reduce(function(a,b){ return a+b; },0)/fs.length) : null;
  var ex=typeof n.ex==='number'?n.ex:null, rc=typeof n.rc==='number'?n.rc:null, o={freq:freq, exame:ex, recorrencia:rc, final:null, estado:'sem'};
  if(freq===null) return o;
  if(Math.round(freq)>=disp){ o.estado='dispensado'; o.final=freq; }
  else if(Math.round(freq)<adm){ o.estado='excluido'; o.final=freq; }
  else { var e=rc!==null?rc:ex; if(e===null) o.estado='admitido'; else { o.final=r1(freq*(1-p)+e*p); o.estado=Math.round(o.final)>=ap?'aprovado':(rc!==null?'reprovado':'recorrencia'); } }
  return o;
}
function montarSemestral(el, P, op){
  estilo(); op=op||{};
  var R=P.regras||{}, aprov=R.aprovacao||10;
  var G=JSON.parse(JSON.stringify(P.grelha||{})); G.modo='semestral'; G.notas=G.notas||{}; G.colunas=G.colunas||[]; G.obs=G.obs||{};
  var SOMA=somaInicial(P,G); if(SOMA){ G.soma=SOMA; } var PTS=!!(SOMA&&SOMA.lancamento==='pontos');
  function ligarModo(){ Array.prototype.forEach.call(el.querySelectorAll('[data-modo]'),function(b){ b.onclick=function(){ mudarModo(b.getAttribute('data-modo')); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-lanc]'),function(b){ b.onclick=function(){ mudarModo('soma', b.getAttribute('data-lanc')); }; }); }
  function mudarModo(modo, lanc){
    var de=SOMA?(PTS?'pontos':'valores'):'media', para=modo==='media'?'media':(lanc||(SOMA&&SOMA.lancamento)||'pontos'); if(de===para) return;
    var tem=temNotasEm(G, F()); return GSD.se(tem, function(){ return AVISO_CONV; }).then(function(_ok){ if(!_ok) return;
    if(para==='media'){ if(tem) converterNotas(G, F(), de, 'media'); G.colunas=F().map(function(c){ var x={id:c.id,tipo:'F',nome:c.nome}; return x; }); delete G.soma; SOMA=null; PTS=false; }
    else { if(!SOMA){ G.colunas.forEach(function(c){ delete c.peso; }); repartir(G.colunas); } if(tem) converterNotas(G, F(), de, para); SOMA={lancamento:para}; G.soma=SOMA; PTS=para==='pontos'; }
    marcarSujo(true); desenhar();
  }.bind(this));}
  function maxDe(c){ return (PTS && c.tipo==='F') ? (+c.peso||0) : 20; }
  function msem(n){ var m=mediasSem(G.colunas, n, R); if(SOMA){ var sm=soma(G, F(), n); m=mediasSemF(sm.mt, n, R); m.pct=sm.pct; } return m; }
  var pub=!!P.publicado, sujo=false, aGuardar=false, novas={};
  function F(){ return G.colunas.filter(function(c){ return c.tipo==='F'; }); }
  function todas(){ return F().concat([{id:'ex',tipo:'EX',nome:'Exame'},{id:'rc',tipo:'RC',nome:'Recorrência'}]); }
  function marcarSujo(v){ sujo=v; var b=el.querySelector('[data-gp=save]'); if(b) b.textContent='Guardar'+(sujo?' *':''); if(op.sujo) op.sujo(sujo); }
  function proxId(){ var n=1; while(G.colunas.some(function(c){ return c.id==='a'+n; })) n++; return 'a'+n; }
  function desenhar(erro){
    var cols=todas(), nF=F().length;
    el.innerHTML='<div class="gp-top"><div><h3>'+esc(P.disciplina.nome)+' · '+esc(P.turma.nome)+'</h3><div class="gp-sub">'+SEM[P.trimestre]+' · '+P.estudantes.length+' estudantes'+(P.disciplina.creditos?' · '+P.disciplina.creditos+' créditos':'')+(P.actualizado_por?' · última gravação: '+esc(P.actualizado_por):'')+'</div></div>'+
      '<div class="gp-acts">'+botaoIA(P,op)+'<button class="btn sm" type="button" data-gp="addf"'+(nF>=8?' disabled':'')+'>+ Teste/Trabalho</button>'+
      '<label class="gp-pub"><input type="checkbox" data-gp="pub"'+(pub?' checked':'')+'> Publicar aos estudantes</label><button class="btn" type="button" data-gp="print">Imprimir</button>'+
      '<button class="btn pri" type="button" data-gp="save">Guardar'+(sujo?' *':'')+'</button></div></div>'+barraModo(SOMA)+
      (erro?'<div class="gp-err">'+esc(erro)+'</div>':'')+
      (P.estudantes.length? '<div class="gp-wrap"><table class="gp"><thead><tr><th class="nm">Estudante</th>'+
        cols.map(function(c,i){ return c.tipo==='F'?'<th class="col" data-col="'+i+'" title="Clique para mudar o nome'+(SOMA?', quanto vale':'')+' ou tirar a coluna">'+esc(c.nome)+(SOMA?'<small class="gp-peso">vale '+(+c.peso||0)+'</small>':'')+'</th>':'<th class="acp">'+esc(c.nome)+'</th>'; }).join('')+
        '<th>'+(SOMA?'Freq. %':'Freq.')+'</th><th>Final</th><th>Situação</th><th style="text-align:left">Apreciação</th></tr></thead><tbody>'+
        P.estudantes.map(function(e,ri){ var l=G.notas[e.id]||{};
          return '<tr data-e="'+esc(e.id)+'"><td class="nm"><b>'+esc(e.nome)+'</b><small>'+esc(e.numero)+'</small></td>'+
            cols.map(function(c,ci){ var v=l[c.id], ng=typeof v==='number'&&(SOMA&&c.tipo==='F'?(PTS?v<(+c.peso||0)/2:v<10):v<aprov); return '<td><input inputmode="decimal" maxlength="5" data-r="'+ri+'" data-c="'+ci+'" value="'+(typeof v==='number'?String(v).replace('.',','):'')+'"'+(ng?' class="neg"':'')+' aria-label="'+esc(c.nome)+' de '+esc(e.nome)+'"></td>'; }).join('')+
            '<td class="calc" data-m="freq"></td><td class="calc mt" data-m="fin"></td><td data-m="sit"></td>'+celAp(G,e,ri,novas)+'</tr>'; }).join('')+'</tbody></table></div>'
        : '<div class="gp-err" style="background:var(--surface2,#EEF2F8);color:var(--muted)">Esta turma ainda não tem estudantes inscritos.</div>')+
      '<div class="gp-foot" data-gp="foot"></div>'+
      (SOMA?avisoPesos(F()):'')+
      '<p class="gp-hint small muted" style="margin:10px 0 0">'+(SOMA?'Frequência = soma dos pontos dos testes e trabalhos ('+(PTS?'escreva os pontos obtidos, até ao valor de cada avaliação':'escreva a nota de 0 a 20; o Gescolar converte')+'). 50% = 10 valores. ':'Frequência = média dos testes e trabalhos. ')+'Com '+(R.dispensa||14)+' ou mais fica dispensado; abaixo de '+(R.admissao||10)+' fica excluído. Admitido: Final = '+(100-(R.peso_exame||50))+'% frequência + '+(R.peso_exame||50)+'% exame. A recorrência substitui o exame.</p>';
    P.estudantes.forEach(function(e){ linha(e.id); }); rodape(); ligar();
  }
  function linha(eid){
    var tr=el.querySelector('tr[data-e="'+String(eid).replace(/["\\]/g,'\\$&')+'"]'); if(!tr) return;
    var m=msem(G.notas[eid]||{}), s=EST_SEM[m.estado]||EST_SEM.sem;
    tr.querySelector('[data-m=freq]').textContent=SOMA ? (m.pct==null?'—':fmt(m.pct)+'% · '+fmt(m.freq)) : fmt(m.freq);
    var f=tr.querySelector('[data-m=fin]'); f.textContent=fmt(m.final); f.className='calc mt '+(m.final==null?'':(Math.round(m.final)>=aprov?'pos':'neg'));
    tr.querySelector('[data-m=sit]').innerHTML='<span class="pill '+s[1]+'">'+s[0]+'</span>';
    var exame=m.estado!=='dispensado' && m.estado!=='excluido' && m.freq!==null;
    Array.prototype.forEach.call(tr.querySelectorAll('input'),function(i){ var c=todas()[+i.getAttribute('data-c')]; if(c.tipo==='EX'||c.tipo==='RC'){ var vazio=i.value===''; i.style.opacity=(exame||!vazio)?'1':'.35'; } });
  }
  function rodape(){
    var f=el.querySelector('[data-gp=foot]'); if(!f) return; var c={}; P.estudantes.forEach(function(e){ var m=msem(G.notas[e.id]||{}); c[m.estado]=(c[m.estado]||0)+1; });
    f.innerHTML=['dispensado','admitido','aprovado','recorrencia','reprovado','excluido'].map(function(k){ return '<span>'+EST_SEM[k][0]+': <b>'+(c[k]||0)+'</b></span>'; }).join('');
  }
  function ligar(){
    Array.prototype.forEach.call(el.querySelectorAll('input[data-r]'),function(inp){
      inp.oninput=function(){ var ri=+inp.getAttribute('data-r'), c=todas()[+inp.getAttribute('data-c')], e=P.estudantes[ri], v=lerMax(inp.value, maxDe(c));
        inp.classList.toggle('mau', isNaN(v)); inp.classList.toggle('neg', typeof v==='number' && !isNaN(v) && (SOMA&&c.tipo==='F'?(PTS?v<(+c.peso||0)/2:v<10):v<aprov));
        var l=G.notas[e.id]=G.notas[e.id]||{}; if(v===null||isNaN(v)) delete l[c.id]; else l[c.id]=v; linha(e.id); rodape(); marcarSujo(true); };
      inp.onkeydown=function(ev){ var ri=+inp.getAttribute('data-r'), ci=+inp.getAttribute('data-c'), alvo=null;
        if(ev.key==='Enter'||ev.key==='ArrowDown') alvo=[ri+1,ci]; else if(ev.key==='ArrowUp') alvo=[ri-1,ci]; if(!alvo) return; ev.preventDefault();
        var n=el.querySelector('input[data-r="'+alvo[0]+'"][data-c="'+alvo[1]+'"]'); if(n){ n.focus(); n.select(); } };
      inp.onfocus=function(){ inp.select(); };
    });
    Array.prototype.forEach.call(el.querySelectorAll('th[data-col]'),function(th){ th.onclick=function(){ var c=todas()[+th.getAttribute('data-col')]; if(!c||c.tipo!=='F') return;
      var tem=P.estudantes.some(function(e){ return typeof (G.notas[e.id]||{})[c.id]==='number'; });
      GSD.pedir('Por exemplo: Teste 1, Trabalho, Mini-teste.\nEscreva APAGAR para tirar a coluna'+(tem?' e as notas dela':'')+'.', c.nome, {titulo:'Nome da avaliação', maximo:16}).then(function(nome){
      if(nome==null) return; nome=nome.trim();
      if(nome.toUpperCase()==='APAGAR'){ if(F().length===1){ if(op.aviso) op.aviso('A pauta precisa de pelo menos um teste ou trabalho.'); return; }
        G.colunas=G.colunas.filter(function(x){ return x.id!==c.id; }); Object.keys(G.notas).forEach(function(k){ delete G.notas[k][c.id]; }); marcarSujo(true); desenhar(); return; }
      if(nome){ c.nome=nome.slice(0,16); if(SOMA) return GSD.pedir('Escreva um número de 1 a 100, por exemplo 30.', c.peso||'', {titulo:'Quanto vale «'+c.nome+'» no total de 100?', entrada:'number', exemplo:'30'}).then(function(pz){ if(pz!=null && +pz>=1 && +pz<=100) c.peso=Math.round(+pz); marcarSujo(true); desenhar(); }); marcarSujo(true); desenhar(); } }); }; });
    var a=el.querySelector('[data-gp=addf]'); if(a) a.onclick=function(){ var nc={id:proxId(),tipo:'F',nome:'Avaliação '+(F().length+1)}; G.colunas=F().concat([nc]); if(SOMA) repartir(G.colunas); marcarSujo(true); desenhar(); };
    ligarModo();
    ligarAp(el, P, G, novas, marcarSujo);
    ligarIA(el, P, op, { grelha:function(){ return {modo:'semestral', colunas:todas(), notas:G.notas, obs:G.obs}; }, notas:function(id){ var l=G.notas[id]||{}; return F().some(function(c){ return typeof l[c.id]==='number'; }); },
      tem:function(id){ return !!String(G.obs[id]||'').trim(); }, aplicar:function(m){ Object.keys(m).forEach(function(id){ G.obs[id]=m[id]; novas[id]=1; }); marcarSujo(true); desenhar(); } });
    el.querySelector('[data-gp=pub]').onchange=function(){ pub=this.checked; marcarSujo(true); };
    el.querySelector('[data-gp=print]').onclick=function(){ window.print(); };
    el.querySelector('[data-gp=save]').onclick=function(){ if(aGuardar) return;
      if(el.querySelector('input.mau')){ desenhar(SOMA&&PTS?'Há notas inválidas (a vermelho): cada nota vai de 0 até ao valor da avaliação.':'Há notas inválidas (a vermelho). As notas vão de 0 a 20.'); return; }
      var b=this; aGuardar=true; b.disabled=true; b.textContent='A guardar…';
      G.colunas=todas();
      op.guardar(G,pub).then(function(r){ aGuardar=false;
        if(!r||!r.ok){ b.disabled=false; G.colunas=F(); desenhar((r&&r.erro)||'Não foi possível guardar.'); return; }
        G=JSON.parse(JSON.stringify(r.grelha)); G.notas=G.notas||{}; G.obs=G.obs||{}; novas={}; G.colunas=(G.colunas||[]).filter(function(c){ return c.tipo==='F'; }); pub=!!r.publicado; P.publicado=pub;
        marcarSujo(false); desenhar(); if(op.aviso) op.aviso(pub?'Pauta guardada e publicada aos estudantes':'Pauta guardada (ainda não publicada)'); }); };
  }
  G.colunas=F(); if(SOMA) repartir(G.colunas);
  desenhar();
  return { sujo:function(){ return sujo; } };
}
/* frequência já calculada (somatório) → estado e nota final, com as mesmas regras do semestral */
function mediasSemF(freq, n, R){
  R=R||{}; var ap=R.aprovacao||10, disp=R.dispensa||14, adm=R.admissao||10, p=(R.peso_exame||50)/100;
  var ex=typeof n.ex==='number'?n.ex:null, rc=typeof n.rc==='number'?n.rc:null, o={freq:freq, exame:ex, recorrencia:rc, final:null, estado:'sem'};
  if(freq===null) return o;
  if(Math.round(freq)>=disp){ o.estado='dispensado'; o.final=freq; }
  else if(Math.round(freq)<adm){ o.estado='excluido'; o.final=freq; }
  else { var e=rc!==null?rc:ex; if(e===null) o.estado='admitido'; else { o.final=r1(freq*(1-p)+e*p); o.estado=Math.round(o.final)>=ap?'aprovado':(rc!==null?'reprovado':'recorrencia'); } }
  return o;
}

/* Ensino técnico-profissional (v5.29): avaliação por competências — modelo do QNQP / ANEP
   Cada resultado de aprendizagem (RA) é avaliado a partir de evidências: C = Competente · AC = Ainda não competente.
   Quem fica AC tem reavaliação. Módulo Competente = todos os RA Competentes. Classificação 0–20 opcional. */
var EST_COMP={sem:['Sem avaliação','muted'],curso:['Em avaliação','info'],competente:['Competente','ok'],recuperacao:['Em recuperação','warn'],anc:['Ainda não competente','bad']};
var RES_C={C:'Competente',AC:'Ainda não competente'};
function resultadoComp(ras, l){
  var c=0, ac=0, rec=0, falta=0; l=l||{};
  ras.forEach(function(r){ var f=l['r_'+r.id]||l[r.id]; if(!f) falta++; else if(f==='C') c++; else if(l['r_'+r.id]) ac++; else rec++; });
  var estado=!ras.length||(c+ac+rec===0)?'sem':ac?'anc':rec?'recuperacao':falta?'curso':'competente';
  return { estado:estado, c:c, total:ras.length, nota: typeof l.nota==='number'?l.nota:null };
}
var CSS_COMP=''+
'.gc-ra{display:inline-flex;flex-direction:column;gap:3px;align-items:center}'+
'.gc-b{min-width:46px;height:30px;border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--muted);font:700 12.5px var(--f-mono);cursor:pointer;padding:0 6px}'+
'.gc-b.C{background:var(--ok);border-color:transparent;color:var(--on-solid,#fff)}'+
'.gc-b.AC{background:var(--bad);border-color:transparent;color:var(--on-solid,#fff)}'+
'.gc-r{min-width:46px;height:24px;border:1px dashed var(--warn,#B7791F);border-radius:6px;background:var(--surface);color:var(--warn,#B7791F);font:700 11px var(--f-mono);cursor:pointer;padding:0 5px}'+
'.gc-r.C{background:var(--ok);border:1px solid transparent;color:var(--on-solid,#fff)}.gc-r.AC{background:var(--bad);border:1px solid transparent;color:var(--on-solid,#fff)}'+
'.gp th.ra{white-space:normal;min-width:96px;max-width:150px;text-transform:none;letter-spacing:0;font-size:11.5px;line-height:1.25;vertical-align:bottom}'+
'.gp th.ra small{display:block;color:var(--muted);font-weight:500;margin-top:2px}'+
'.gp th.ra button{margin-top:4px;font:600 10.5px var(--f-body);border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--blue);padding:2px 6px;cursor:pointer}'+
'.gc-ed{border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px;background:var(--surface)}'+
'.gc-ed .lin{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:start;padding:8px 0;border-bottom:1px solid var(--line)}'+
'.gc-ed .lin:last-child{border-bottom:0}'+
'.gc-ed .lin input[type=text]{width:100%;height:36px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font:500 14px var(--f-body);background:var(--surface);color:var(--ink)}'+
'.gc-ed .evs{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}'+
'.gc-ed .evs label{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;border:1px solid var(--line);border-radius:999px;padding:3px 9px;cursor:pointer}'+
'.gc-ed .evs input{margin:0}'+
'.gc-ed .cod{font:700 12px var(--f-mono);color:var(--muted);padding-top:10px}'+
'@media print{.gc-ed{display:none}.gp th.ra button{display:none}.gc-b,.gc-r{border:0!important;background:none!important;color:var(--ink)!important}}';
function montarCompetencias(el, P, op){
  estilo(); op=op||{};
  if(!document.getElementById('gc-css')){ var st=document.createElement('style'); st.id='gc-css'; st.textContent=CSS_COMP; document.head.appendChild(st); }
  var EV=P.evidencias||['Observação da prática','Prova prática','Teste escrito','Oral','Portfólio','Projecto','Trabalho'];
  var G=JSON.parse(JSON.stringify(P.grelha||{})); G.modo='competencias'; G.ras=G.ras||[]; G.notas=G.notas||{}; G.obs=G.obs||{};
  var pub=!!P.publicado, sujo=false, aGuardar=false, novas={}, verEd=!G.ras.length || G.ras.every(function(r){ return /^Resultado de aprendizagem \d+$/.test(r.nome); });
  function marcarSujo(v){ sujo=v; var b=el.querySelector('[data-gp=save]'); if(b) b.textContent='Guardar'+(sujo?' *':''); if(op.sujo) op.sujo(sujo); }
  function proxId(){ var n=1; while(G.ras.some(function(r){ return r.id==='ra'+n; })) n++; return 'ra'+n; }
  function editor(){
    return '<div class="gc-ed"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px"><b>Resultados de aprendizagem do módulo</b>'+
      '<span><button class="btn sm" type="button" data-gc="addra"'+(G.ras.length>=15?' disabled':'')+'>+ Resultado</button> <button class="btn sm" type="button" data-gc="fecharEd">Fechar</button></span></div>'+
      '<p class="small muted" style="margin:0 0 6px">Escreva os resultados de aprendizagem como estão no programa do módulo (ANEP) e marque as evidências usadas para avaliar cada um.</p>'+
      G.ras.map(function(r,i){ return '<div class="lin"><div class="cod">RA'+(i+1)+'</div><div><input type="text" maxlength="120" data-gc-n="'+i+'" value="'+esc(r.nome)+'" aria-label="Resultado de aprendizagem '+(i+1)+'">'+
        '<div class="evs">'+EV.map(function(v){ return '<label><input type="checkbox" data-gc-ev="'+i+'" value="'+esc(v)+'"'+((r.ev||[]).indexOf(v)>=0?' checked':'')+'>'+esc(v)+'</label>'; }).join('')+'</div></div>'+
        '<button class="btn sm" type="button" data-gc-del="'+i+'" title="Tirar este resultado"'+(G.ras.length<2?' disabled':'')+'>Tirar</button></div>'; }).join('')+'</div>';
  }
  function desenhar(erro){
    var cab=P.disciplina.codigo?esc(P.disciplina.codigo)+' · ':'';
    el.innerHTML='<div class="gp-top"><div><h3>'+cab+esc(P.disciplina.nome)+' · '+esc(P.turma.nome)+'</h3><div class="gp-sub">'+SEM[P.trimestre]+' · avaliação por competências'+(P.disciplina.horas?' · '+P.disciplina.horas+' h':'')+(P.disciplina.creditos?' · '+P.disciplina.creditos+' créditos':'')+' · '+P.estudantes.length+' formandos'+(P.actualizado_por?' · última gravação: '+esc(P.actualizado_por):'')+'</div></div>'+
      '<div class="gp-acts">'+botaoIA(P,op)+'<button class="btn sm" type="button" data-gc="ed">'+(verEd?'Esconder':'Resultados de aprendizagem')+'</button>'+
      '<label class="gp-pub"><input type="checkbox" data-gp="pub"'+(pub?' checked':'')+'> Publicar aos formandos</label><button class="btn" type="button" data-gp="print">Imprimir</button>'+
      '<button class="btn pri" type="button" data-gp="save">Guardar'+(sujo?' *':'')+'</button></div></div>'+
      (erro?'<div class="gp-err">'+esc(erro)+'</div>':'')+(verEd?editor():'')+
      (P.estudantes.length? '<div class="gp-wrap"><table class="gp"><thead><tr><th class="nm">Formando</th>'+
        G.ras.map(function(r,i){ return '<th class="ra" title="'+esc(r.nome)+'">RA'+(i+1)+'<small>'+esc(r.nome.length>40?r.nome.slice(0,39)+'…':r.nome)+'</small><button type="button" data-gc-todos="'+i+'" title="Marcar Competente a todos os formandos sem avaliação neste resultado">Todos C</button></th>'; }).join('')+
        '<th>Classif.<br><span style="text-transform:none;font-weight:500">0–20 (opc.)</span></th><th>Resultado do módulo</th><th style="text-align:left">Apreciação</th></tr></thead><tbody>'+
        P.estudantes.map(function(e,ri){ var l=G.notas[e.id]||{};
          return '<tr data-e="'+esc(e.id)+'"><td class="nm"><b>'+esc(e.nome)+'</b><small>'+esc(e.numero)+'</small></td>'+
            G.ras.map(function(r){ var v=l[r.id]||'', rv=l['r_'+r.id]||'';
              return '<td><div class="gc-ra"><button type="button" class="gc-b '+v+'" data-gc-v="'+ri+'|'+r.id+'" title="Clique: — → C → AC" aria-label="'+esc(r.nome)+' de '+esc(e.nome)+'">'+(v||'—')+'</button>'+
                (v==='AC'?'<button type="button" class="gc-r '+rv+'" data-gc-r="'+ri+'|'+r.id+'" title="Reavaliação (recuperação)">Reav. '+(rv||'—')+'</button>':'')+'</div></td>'; }).join('')+
            '<td><input inputmode="decimal" maxlength="4" data-gc-nota="'+ri+'" value="'+(typeof l.nota==='number'?String(l.nota).replace('.',','):'')+'" aria-label="Classificação de '+esc(e.nome)+'"></td>'+
            '<td data-m="sit"></td>'+celAp(G,e,ri,novas)+'</tr>'; }).join('')+'</tbody></table></div>'
        : '<div class="gp-err" style="background:var(--surface2,#EEF2F8);color:var(--muted)">Esta turma ainda não tem formandos matriculados.</div>')+
      '<div class="gp-foot" data-gp="foot"></div>'+
      '<p class="gp-hint small muted" style="margin:10px 0 0">Cada resultado de aprendizagem: <b>C</b> Competente ou <b>AC</b> Ainda não competente, a partir das evidências. Quem fica AC faz a reavaliação (recuperação). O módulo fica Competente quando todos os resultados são C. 1 crédito = 10 horas.</p>';
    P.estudantes.forEach(function(e){ linha(e.id); }); rodape(); ligar();
  }
  function linha(eid){
    var tr=el.querySelector('tr[data-e="'+String(eid).replace(/["\\]/g,'\\$&')+'"]'); if(!tr) return;
    var m=resultadoComp(G.ras, G.notas[eid]), s=EST_COMP[m.estado];
    tr.querySelector('[data-m=sit]').innerHTML='<span class="pill '+s[1]+'">'+s[0]+'</span>'+(m.total?'<div class="small muted" style="margin-top:3px">'+m.c+' de '+m.total+' RA</div>':'');
  }
  function rodape(){
    var f=el.querySelector('[data-gp=foot]'); if(!f) return; var c={}; P.estudantes.forEach(function(e){ var m=resultadoComp(G.ras,G.notas[e.id]); c[m.estado]=(c[m.estado]||0)+1; });
    f.innerHTML=['competente','recuperacao','anc','curso','sem'].map(function(k){ return '<span>'+EST_COMP[k][0]+': <b>'+(c[k]||0)+'</b></span>'; }).join('');
  }
  function ciclo(v){ return v===''?'C':v==='C'?'AC':''; }
  function ligar(){
    Array.prototype.forEach.call(el.querySelectorAll('[data-gc-v]'),function(b){ b.onclick=function(){ var p=b.getAttribute('data-gc-v').split('|'), e=P.estudantes[+p[0]], l=G.notas[e.id]=G.notas[e.id]||{}, nv=ciclo(l[p[1]]||'');
      if(nv) l[p[1]]=nv; else delete l[p[1]]; if(nv!=='AC') delete l['r_'+p[1]]; marcarSujo(true); desenhar(); var n=el.querySelector('[data-gc-v="'+p.join('|')+'"]'); if(n) n.focus(); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-gc-r]'),function(b){ b.onclick=function(){ var p=b.getAttribute('data-gc-r').split('|'), e=P.estudantes[+p[0]], l=G.notas[e.id]=G.notas[e.id]||{}, k='r_'+p[1], nv=ciclo(l[k]||'');
      if(nv) l[k]=nv; else delete l[k]; marcarSujo(true); desenhar(); var n=el.querySelector('[data-gc-r="'+p.join('|')+'"]'); if(n) n.focus(); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-gc-todos]'),function(b){ b.onclick=function(){ var r=G.ras[+b.getAttribute('data-gc-todos')], n=0;
      P.estudantes.forEach(function(e){ var l=G.notas[e.id]=G.notas[e.id]||{}; if(!l[r.id]){ l[r.id]='C'; n++; } }); if(n){ marcarSujo(true); desenhar(); } if(op.aviso) op.aviso(n?n+' formando(s) marcados Competentes em RA'+(G.ras.indexOf(r)+1):'Todos já têm avaliação neste resultado.'); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-gc-nota]'),function(inp){ inp.oninput=function(){ var e=P.estudantes[+inp.getAttribute('data-gc-nota')], v=ler(inp.value), l=G.notas[e.id]=G.notas[e.id]||{};
      inp.classList.toggle('mau', isNaN(v)); if(v===null||isNaN(v)) delete l.nota; else l.nota=v; marcarSujo(true); }; inp.onfocus=function(){ inp.select(); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-gc-n]'),function(i){ i.oninput=function(){ G.ras[+i.getAttribute('data-gc-n')].nome=i.value.slice(0,120); marcarSujo(true); }; i.onchange=function(){ desenhar(); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-gc-ev]'),function(c){ c.onchange=function(){ var r=G.ras[+c.getAttribute('data-gc-ev')]; r.ev=r.ev||[]; var k=r.ev.indexOf(c.value); if(c.checked&&k<0) r.ev.push(c.value); if(!c.checked&&k>=0) r.ev.splice(k,1); marcarSujo(true); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-gc-del]'),function(b){ b.onclick=function(){ var i=+b.getAttribute('data-gc-del'), r=G.ras[i];
      var tem=P.estudantes.some(function(e){ return (G.notas[e.id]||{})[r.id]; });
      return GSD.se(tem, function(){ return 'Este resultado já tem avaliações. Tirar mesmo assim? As avaliações dele são apagadas.'; }).then(function(_ok){ if(!_ok) return;
      G.ras.splice(i,1); Object.keys(G.notas).forEach(function(k){ delete G.notas[k][r.id]; delete G.notas[k]['r_'+r.id]; }); marcarSujo(true); desenhar(); }.bind(this));}; });
    var a=el.querySelector('[data-gc=addra]'); if(a) a.onclick=function(){ G.ras.push({id:proxId(), nome:'Resultado de aprendizagem '+(G.ras.length+1), ev:['Observação da prática','Prova prática']}); marcarSujo(true); desenhar(); var ins=el.querySelectorAll('[data-gc-n]'); if(ins.length){ ins[ins.length-1].focus(); ins[ins.length-1].select(); } };
    var fe=el.querySelector('[data-gc=fecharEd]'); if(fe) fe.onclick=function(){ verEd=false; desenhar(); };
    el.querySelector('[data-gc=ed]').onclick=function(){ verEd=!verEd; desenhar(); };
    ligarAp(el, P, G, novas, marcarSujo);
    ligarIA(el, P, op, { grelha:function(){ return G; }, notas:function(id){ return resultadoComp(G.ras,G.notas[id]).estado!=='sem'; },
      tem:function(id){ return !!String(G.obs[id]||'').trim(); }, aplicar:function(m){ Object.keys(m).forEach(function(id){ G.obs[id]=m[id]; novas[id]=1; }); marcarSujo(true); desenhar(); } });
    el.querySelector('[data-gp=pub]').onchange=function(){ pub=this.checked; marcarSujo(true); };
    el.querySelector('[data-gp=print]').onclick=function(){ window.print(); };
    el.querySelector('[data-gp=save]').onclick=function(){ if(aGuardar) return;
      if(el.querySelector('input.mau')){ desenhar('Há classificações inválidas (a vermelho). Vão de 0 a 20.'); return; }
      if(G.ras.some(function(r){ return !String(r.nome||'').trim(); })){ verEd=true; desenhar('Escreva o nome de todos os resultados de aprendizagem.'); return; }
      var b=this; aGuardar=true; b.disabled=true; b.textContent='A guardar…';
      op.guardar(G,pub).then(function(r){ aGuardar=false;
        if(!r||!r.ok){ b.disabled=false; desenhar((r&&r.erro)||'Não foi possível guardar.'); return; }
        G=JSON.parse(JSON.stringify(r.grelha)); G.notas=G.notas||{}; G.obs=G.obs||{}; G.ras=G.ras||[]; novas={}; pub=!!r.publicado; P.publicado=pub;
        marcarSujo(false); desenhar(); if(op.aviso) op.aviso(pub?'Avaliação guardada e publicada aos formandos':'Avaliação guardada (ainda não publicada)'); }); };
  }
  desenhar();
  return { sujo:function(){ return sujo; } };
}

function montar(el, P, op){
  if(P.modo==='competencias' || (P.grelha && P.grelha.modo==='competencias')) return montarCompetencias(el, P, op);
  if(P.modo==='descritiva' || (P.grelha && P.grelha.modo==='descritiva')) return montarDescritiva(el, P, op);
  if(P.modo==='semestral' || (P.grelha && P.grelha.modo==='semestral')) return montarSemestral(el, P, op);
  estilo(); op=op||{};
  var aprov = (P.regras && P.regras.aprovacao) || 10;
  var G = JSON.parse(JSON.stringify(P.grelha||{colunas:[],notas:{}}));
  (G.colunas||[]).forEach(function(c){ if(c.tipo==='ACP' && c.nome==='ACP') c.nome='AT'; });
  G.notas = G.notas || {}; G.obs = G.obs || {};
  var SOMA=somaInicial(P,G); if(SOMA){ var novaS=!(P.grelha&&P.grelha.soma); G.soma=SOMA; if(novaS||!G.colunas.length) G.colunas=[{id:'acs1',tipo:'ACS',nome:'Teste 1',peso:30},{id:'acs2',tipo:'ACS',nome:'Teste 2',peso:30},{id:'acs3',tipo:'ACS',nome:'Trabalho',peso:25},{id:'acs4',tipo:'ACS',nome:'Participação',peso:15}]; repartir(G.colunas); }
  var PTS=!!(SOMA&&SOMA.lancamento==='pontos');
  function maxDe(c){ return PTS ? (+c.peso||0) : 20; }
  function ligarModo(){ Array.prototype.forEach.call(el.querySelectorAll('[data-modo]'),function(b){ b.onclick=function(){ mudarModo(b.getAttribute('data-modo')); }; });
    Array.prototype.forEach.call(el.querySelectorAll('[data-lanc]'),function(b){ b.onclick=function(){ mudarModo('soma', b.getAttribute('data-lanc')); }; }); }
  function mudarModo(modo, lanc){
    var de=SOMA?(PTS?'pontos':'valores'):'media', para=modo==='media'?'media':(lanc||(SOMA&&SOMA.lancamento)||'pontos'); if(de===para) return;
    var tem=temNotasEm(G, G.colunas); return GSD.se(tem, function(){ return AVISO_CONV; }).then(function(_ok){ if(!_ok) return;
    if(para==='media'){
      if(tem){ converterNotas(G, G.colunas, de, 'media'); G.colunas.forEach(function(c){ delete c.peso; }); }
      else G.colunas=[{id:'acs1',tipo:'ACS',nome:'ACS 1'},{id:'acs2',tipo:'ACS',nome:'ACS 2'},{id:'acp',tipo:'ACP',nome:'AT'}];
      delete G.soma; SOMA=null; PTS=false;
    } else {
      if(!SOMA){ if(!tem) G.colunas=[{id:'acs1',tipo:'ACS',nome:'Teste 1',peso:30},{id:'acs2',tipo:'ACS',nome:'Teste 2',peso:30},{id:'acs3',tipo:'ACS',nome:'Trabalho',peso:25},{id:'acs4',tipo:'ACS',nome:'Participação',peso:15}]; else { G.colunas.forEach(function(c){ delete c.peso; }); repartir(G.colunas); } }
      if(tem) converterNotas(G, G.colunas, de, para);
      SOMA={lancamento:para}; G.soma=SOMA; PTS=para==='pontos';
    }
    marcarSujo(true); desenhar();
  }.bind(this));}
  function med(n){ if(!SOMA) return medias(G.colunas, n); var sm=soma(G, G.colunas, n); return { macs:sm.pct, acp:null, mt:sm.mt, completa:sm.completa, pct:sm.pct }; }
  function negN(c,v){ return SOMA ? (PTS ? v<(+c.peso||0)/2 : v<10) : v<aprov; }
  var pub = !!P.publicado, sujo=false, aGuardar=false, novas={};
  function marcarSujo(v){ sujo=v; var b=el.querySelector('[data-gp=save]'); if(b) b.textContent = 'Guardar'+(sujo?' *':''); if(op.sujo) op.sujo(sujo); }
  function proxId(){ var n=1; while(G.colunas.some(function(c){ return c.id==='acs'+n; })) n++; return 'acs'+n; }
  function ordenar(){ if(SOMA) return; G.colunas.sort(function(a,b){ return (a.tipo==='ACP')-(b.tipo==='ACP'); }); }

  function desenhar(erro){
    ordenar();
    var cols=G.colunas;
    el.innerHTML =
      '<div class="gp-top"><div><h3>'+esc(P.disciplina.nome)+' · '+esc(P.turma.nome)+'</h3><div class="gp-sub">'+TRI[P.trimestre]+' · '+P.estudantes.length+' estudantes'+(P.actualizado_por?' · última gravação: '+esc(P.actualizado_por):'')+'</div></div>'+
      '<div class="gp-acts">'+botaoIA(P,op)+'<button class="btn sm" type="button" data-gp="addacs"'+(cols.length>=10?' disabled':'')+'>'+(SOMA?'+ Avaliação':'+ ACS')+'</button>'+
      (SOMA||cols.some(function(c){ return c.tipo==='ACP'; })?'':'<button class="btn sm" type="button" data-gp="addacp">+ AT</button>')+
      '<label class="gp-pub"><input type="checkbox" data-gp="pub"'+(pub?' checked':'')+'> Publicar às famílias</label>'+
      '<button class="btn" type="button" data-gp="print">Imprimir</button>'+
      '<button class="btn pri" type="button" data-gp="save">Guardar'+(sujo?' *':'')+'</button></div></div>'+barraModo(SOMA)+
      (erro?'<div class="gp-err">'+esc(erro)+'</div>':'')+
      (P.estudantes.length ? '<div class="gp-wrap"><table class="gp"><thead><tr><th class="nm">Estudante</th>'+
        cols.map(function(c,i){ return '<th class="col'+(c.tipo==='ACP'&&!SOMA?' acp':'')+'" data-col="'+i+'" title="Clique para mudar o nome'+(SOMA?', quanto vale':'')+' ou tirar a coluna">'+esc(c.nome)+(SOMA?'<small class="gp-peso">vale '+(+c.peso||0)+'</small>':'')+'</th>'; }).join('')+
        (SOMA?'<th>Total %</th><th>Valores</th>':'<th>MACS</th><th>MT</th>')+'<th>Situação</th><th style="text-align:left">Apreciação</th></tr></thead><tbody>'+
        P.estudantes.map(function(e,ri){ var l=G.notas[e.id]||{};
          return '<tr data-e="'+esc(e.id)+'"><td class="nm"><b>'+esc(e.nome)+'</b><small>'+esc(e.numero)+'</small></td>'+
            cols.map(function(c,ci){ var v=l[c.id]; return '<td><input inputmode="decimal" maxlength="5" data-r="'+ri+'" data-c="'+ci+'" value="'+(typeof v==='number'?String(v).replace('.',','):'')+'"'+(typeof v==='number'&&negN(c,v)?' class="neg"':'')+' aria-label="'+esc(c.nome)+' de '+esc(e.nome)+'"></td>'; }).join('')+
            '<td class="calc" data-m="macs"></td><td class="calc mt" data-m="mt"></td><td data-m="sit"></td>'+celAp(G,e,ri,novas)+'</tr>'; }).join('')+
        '</tbody></table></div>' : '<div class="gp-err" style="background:var(--surface2,#EEF2F8);color:var(--muted)">Esta turma ainda não tem estudantes matriculados.</div>')+
      '<div class="gp-foot" data-gp="foot"></div>'+
      (SOMA?avisoPesos(cols):'')+
      '<p class="gp-hint small muted" style="margin:10px 0 0">'+(SOMA ? 'Avaliação por somatório: '+(PTS?'escreva os pontos obtidos em cada avaliação, até ao valor dela':'escreva a nota de 0 a 20 em cada avaliação; o Gescolar converte para o valor dela')+'. Total = soma dos pontos (0 a 100%). Valores = Total ÷ 5 (50% = 10 valores, positiva). Enter ou ↓ passa ao estudante seguinte.'
        : 'Notas de 0 a 20 (pode usar vírgula: 12,5). Enter ou ↓ passa ao estudante seguinte. MT = (2 × MACS + AT) ÷ 3. AT = avaliação trimestral.')+'</p>';
    P.estudantes.forEach(function(e){ linha(e.id); });
    rodape();
    ligar();
  }
  function linha(eid){
    var tr=el.querySelector('tr[data-e="'+cssId(eid)+'"]'); if(!tr) return;
    var m=med(G.notas[eid]||{});
    tr.querySelector('[data-m=macs]').textContent=SOMA?(m.pct==null?'—':fmt(m.pct)+'%'):fmt(m.macs);
    var mt=tr.querySelector('[data-m=mt]'); mt.textContent=fmt(m.mt); mt.className='calc mt '+(m.mt==null?'':(Math.round(m.mt)>=aprov?'pos':'neg'));
    tr.querySelector('[data-m=sit]').innerHTML = m.mt==null ? '<span class="pill muted">Sem notas</span>' : !m.completa ? '<span class="pill warn">Parcial</span>' : Math.round(m.mt)>=aprov ? '<span class="pill ok">Positiva</span>' : '<span class="pill bad">Negativa</span>';
  }
  function cssId(s){ return String(s).replace(/["\\]/g,'\\$&'); }
  function rodape(){
    var f=el.querySelector('[data-gp=foot]'); if(!f) return;
    var mts=[], com=0; P.estudantes.forEach(function(e){ var m=med(G.notas[e.id]||{}); if(m.mt!=null){ mts.push(m.mt); com++; } });
    var pos=mts.filter(function(x){ return Math.round(x)>=aprov; }).length;
    f.innerHTML='<span>Com notas: <b>'+com+'/'+P.estudantes.length+'</b></span><span>Média da turma: <b>'+(mts.length?(function(x){ return SOMA?fmt(x*5)+'% · '+fmt(x)+' valores':fmt(x); })(mts.reduce(function(a,b){return a+b;},0)/mts.length):'—')+'</b></span><span>Positivas: <b>'+pos+'</b></span><span>Negativas: <b>'+(mts.length-pos)+'</b></span>'+(mts.length?'<span>Aproveitamento: <b>'+Math.round(pos*100/mts.length)+'%</b></span>':'');
  }
  function ligar(){
    Array.prototype.forEach.call(el.querySelectorAll('input[data-r]'),function(inp){
      inp.oninput=function(){
        var ri=+inp.getAttribute('data-r'), ci=+inp.getAttribute('data-c'), e=P.estudantes[ri], c=G.colunas[ci], v=lerMax(inp.value, maxDe(c));
        inp.classList.toggle('mau', isNaN(v)); inp.classList.toggle('neg', typeof v==='number' && !isNaN(v) && negN(c,v));
        var l=G.notas[e.id]=G.notas[e.id]||{};
        if(v===null || isNaN(v)) delete l[c.id]; else l[c.id]=v;
        linha(e.id); rodape(); marcarSujo(true);
      };
      inp.onkeydown=function(ev){
        var ri=+inp.getAttribute('data-r'), ci=+inp.getAttribute('data-c'), alvo=null;
        if(ev.key==='Enter'||ev.key==='ArrowDown') alvo=[ri+1,ci]; else if(ev.key==='ArrowUp') alvo=[ri-1,ci];
        if(!alvo) return; ev.preventDefault();
        var n=el.querySelector('input[data-r="'+alvo[0]+'"][data-c="'+alvo[1]+'"]'); if(n){ n.focus(); n.select(); }
      };
      inp.onfocus=function(){ inp.select(); };
    });
    Array.prototype.forEach.call(el.querySelectorAll('th[data-col]'),function(th){ th.onclick=function(){ coluna(+th.getAttribute('data-col')); }; });
    var a=el.querySelector('[data-gp=addacs]'); if(a) a.onclick=function(){ var id=proxId(); G.colunas.push({id:id,tipo:'ACS',nome:SOMA?'Avaliação '+id.slice(3):'ACS '+id.slice(3)}); if(SOMA) repartir(G.colunas); marcarSujo(true); desenhar(); };
    var p=el.querySelector('[data-gp=addacp]'); if(p) p.onclick=function(){ G.colunas.push({id:'acp',tipo:'ACP',nome:'AT'}); marcarSujo(true); desenhar(); };
    el.querySelector('[data-gp=pub]').onchange=function(){ pub=this.checked; marcarSujo(true); };
    el.querySelector('[data-gp=print]').onclick=function(){ window.print(); };
    el.querySelector('[data-gp=save]').onclick=guardar;
    ligarModo();
    ligarAp(el, P, G, novas, marcarSujo);
    ligarIA(el, P, op, { grelha:function(){ return G; }, notas:function(id){ return Object.keys(G.notas[id]||{}).length>0; }, tem:function(id){ return !!String(G.obs[id]||'').trim(); },
      aplicar:function(m){ Object.keys(m).forEach(function(id){ G.obs[id]=m[id]; novas[id]=1; }); marcarSujo(true); desenhar(); } });
  }
  function coluna(i){
    var c=G.colunas[i]; if(!c) return;
    var tem=P.estudantes.some(function(e){ return typeof (G.notas[e.id]||{})[c.id]==='number'; });
    GSD.pedir('Por exemplo: ACS 1, Teste, Trabalho.\nEscreva APAGAR para tirar a coluna'+(tem?' e as notas dela':'')+'.', c.nome, {titulo:'Nome da coluna', maximo:16}).then(function(nome){
    if(nome==null) return; nome=nome.trim();
    if(nome.toUpperCase()==='APAGAR'){
      if(G.colunas.length===1){ if(op.aviso) op.aviso('A pauta precisa de pelo menos uma coluna.'); return; }
      G.colunas.splice(i,1); Object.keys(G.notas).forEach(function(k){ delete G.notas[k][c.id]; }); marcarSujo(true); desenhar(); return;
    }
    if(nome){ c.nome=nome.slice(0,16); if(SOMA) return GSD.pedir('Escreva um número de 1 a 100, por exemplo 30.', c.peso||'', {titulo:'Quanto vale «'+c.nome+'» no total de 100?', entrada:'number', exemplo:'30'}).then(function(pz){ if(pz!=null && +pz>=1 && +pz<=100) c.peso=Math.round(+pz); marcarSujo(true); desenhar(); }); marcarSujo(true); desenhar(); }
    });
  }
  function guardar(){
    if(aGuardar) return;
    if(el.querySelector('input.mau')){ desenhar(SOMA&&PTS?'Há notas inválidas (a vermelho): cada nota vai de 0 até ao valor da avaliação.':'Há notas inválidas (a vermelho). As notas vão de 0 a 20.'); return; }
    var b=el.querySelector('[data-gp=save]'); aGuardar=true; b.disabled=true; b.textContent='A guardar…';
    op.guardar(G, pub).then(function(r){
      aGuardar=false;
      if(!r || !r.ok){ b.disabled=false; desenhar((r&&r.erro)||'Não foi possível guardar.'); return; }
      G=JSON.parse(JSON.stringify(r.grelha)); G.notas=G.notas||{}; G.obs=G.obs||{}; novas={}; pub=!!r.publicado; P.publicado=pub;
      marcarSujo(false); desenhar();
      if(op.aviso) op.aviso(pub ? 'Notas guardadas e publicadas às famílias' : 'Notas guardadas (ainda não publicadas)');
    });
  }
  desenhar();
  return { sujo:function(){ return sujo; } };
}
window.GSPauta = { montar:montar, medias:medias, mediasSem:mediasSem, soma:soma, resultadoComp:resultadoComp, fmt:fmt, TRI:TRI, SEM:SEM, NIV:NIV, EST_SEM:EST_SEM, EST_COMP:EST_COMP };
})();
