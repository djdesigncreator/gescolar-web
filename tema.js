/* Gescolar · tema claro / escuro (v6.16)
   Carrega no <head>, antes do CSS pintar, para a página nunca piscar com o tema errado.
   A escolha fica guardada neste aparelho (localStorage «gs_tema»). Sem escolha: tema claro. */
(function(){
  var CHAVE = 'gs_tema', raiz = document.documentElement;
  function lido(){ try{ return localStorage.getItem(CHAVE) === 'dark' ? 'dark' : 'light'; }catch(e){ return 'light'; } }
  var tema = lido();
  function aplicar(t){
    tema = t === 'dark' ? 'dark' : 'light';
    raiz.setAttribute('data-theme', tema);
    raiz.style.colorScheme = tema;
    var m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', tema === 'dark' ? '#08111F' : '#0A64DC');
    var bs = document.querySelectorAll('[data-gs-tema]');
    for(var i = 0; i < bs.length; i++){ bs[i].innerHTML = icone(); bs[i].setAttribute('title', rotulo()); bs[i].setAttribute('aria-label', rotulo()); bs[i].setAttribute('aria-pressed', tema === 'dark' ? 'true' : 'false'); }
  }
  var SOL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var LUA = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  function icone(){ return tema === 'dark' ? SOL : LUA; }
  function rotulo(){ return tema === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'; }
  function mudar(t){ try{ localStorage.setItem(CHAVE, t === 'dark' ? 'dark' : 'light'); }catch(e){} aplicar(t); }
  function estilo(){
    if(document.getElementById('gs-tema-css')) return;
    var s = document.createElement('style'); s.id = 'gs-tema-css';
    s.textContent = '.gs-tema{appearance:none;-webkit-appearance:none;display:inline-grid;place-items:center;width:30px;height:30px;flex:none;padding:0;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;opacity:.9;transition:opacity .15s,transform .15s}' +
      '.gs-tema:hover{opacity:1;transform:rotate(-12deg)}.gs-tema:focus-visible{outline:2px solid var(--blue,#0A64DC);outline-offset:2px}.gs-tema svg{display:block}' +
      '@media print{.gs-tema{display:none!important}}@media (prefers-reduced-motion:reduce){.gs-tema{transition:none}.gs-tema:hover{transform:none}}';
    (document.head || raiz).appendChild(s);
  }
  aplicar(tema);
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-gs-tema]') : null;
    if(b){ e.preventDefault(); mudar(tema === 'dark' ? 'light' : 'dark'); }
  });
  // outro separador mudou o tema: acompanhar
  window.addEventListener('storage', function(e){ if(e.key === CHAVE) aplicar(lido()); });
  window.GSTema = {
    atual: function(){ return tema; },
    mudar: mudar,
    alternar: function(){ mudar(tema === 'dark' ? 'light' : 'dark'); },
    botao: function(classe){ estilo(); return '<button type="button" class="gs-tema' + (classe ? ' ' + classe : '') + '" data-gs-tema data-noi18n title="' + rotulo() + '" aria-label="' + rotulo() + '" aria-pressed="' + (tema === 'dark' ? 'true' : 'false') + '">' + icone() + '</button>'; }
  };
})();

/* v6.21.1 · olho para ver a palavra-passe
   Qualquer campo de palavra-passe (também os que as páginas desenham depois) ganha um botão com um olho:
   carregar mostra o que se escreveu; carregar outra vez volta a esconder. */
(function(){
  var OLHO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var FECHADO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10.4 10.4 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 4.2-5.1M9.9 5.2A9.6 9.6 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2M2 2l20 20"/></svg>';
  function estilo(){
    if(document.getElementById('gs-olho-css')) return;
    var s = document.createElement('style'); s.id = 'gs-olho-css';
    s.textContent = '.gs-olho-w{position:relative;display:block}.gs-olho-w>input{padding-right:46px!important;width:100%;box-sizing:border-box}' +
      '.gs-olho{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:38px;height:38px;display:grid;place-items:center;border:0;background:transparent;color:var(--muted,#6B7A90);cursor:pointer;border-radius:8px;padding:0}' +
      '.gs-olho:hover{color:var(--ink,#0B1B2E)}.gs-olho:focus-visible{outline:2px solid var(--blue,#0A64DC);outline-offset:-2px}.gs-olho svg{display:block}' +
      '@media print{.gs-olho{display:none!important}}';
    (document.head || document.documentElement).appendChild(s);
  }
  function ligar(inp){
    if(inp.getAttribute('data-gs-olho') || !inp.parentNode) return;
    inp.setAttribute('data-gs-olho', '1'); estilo();
    var w = document.createElement('span'); w.className = 'gs-olho-w';
    var cs = window.getComputedStyle ? getComputedStyle(inp) : null;
    if(cs){ w.style.marginTop = cs.marginTop; w.style.marginBottom = cs.marginBottom; if(cs.display === 'inline-block' || cs.display === 'inline'){ w.style.display = 'inline-block'; w.style.width = cs.width; } }
    inp.style.marginTop = '0'; inp.style.marginBottom = '0';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'gs-olho'; b.setAttribute('data-noi18n', '');
    function pintar(){ var vis = inp.type === 'text'; b.innerHTML = vis ? FECHADO : OLHO; var t = vis ? 'Esconder a palavra-passe' : 'Mostrar a palavra-passe'; b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', vis ? 'true' : 'false'); }
    b.addEventListener('mousedown', function(e){ e.preventDefault(); });   // não tira o cursor do campo
    b.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); var fim = inp.selectionEnd; inp.type = inp.type === 'password' ? 'text' : 'password'; pintar(); try{ inp.focus(); if(fim != null) inp.setSelectionRange(fim, fim); }catch(x){} });
    // ao enviar o formulário volta a esconder (o navegador não guarda o texto à vista)
    if(inp.form) inp.form.addEventListener('submit', function(){ inp.type = 'password'; pintar(); });
    pintar(); w.appendChild(b);
  }
  function varrer(r){ var l = (r || document).querySelectorAll ? (r || document).querySelectorAll('input[type="password"]:not([data-gs-olho])') : []; for(var i = 0; i < l.length; i++) ligar(l[i]); }
  function arrancar(){
    varrer(document);
    if(window.MutationObserver) new MutationObserver(function(ms){ for(var i = 0; i < ms.length; i++){ var a = ms[i].addedNodes; for(var j = 0; j < a.length; j++){ var n = a[j]; if(n.nodeType !== 1) continue; if(n.tagName === 'INPUT' && n.type === 'password') ligar(n); else if(n.querySelector && n.querySelector('input[type="password"]')) varrer(n); } } })
      .observe(document.documentElement, { childList: true, subtree: true });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
