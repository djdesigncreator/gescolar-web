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
