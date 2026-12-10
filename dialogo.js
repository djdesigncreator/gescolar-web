/* Gescolar · janelas de confirmação, de pergunta e de aviso (v6.19)
   Substituem o confirm(), o prompt() e o alert() do navegador por janelas com a cara do Gescolar.
   GSD.confirmar(mensagem, opções) → Promise<true|false>
   GSD.se(condição, função que devolve a mensagem) → Promise<true|false>   (se a condição for falsa, responde logo «true», sem perguntar)
   GSD.pedir(mensagem, valor inicial, opções) → Promise<texto|null>
   GSD.avisar(mensagem, opções) → Promise
   Teclado: Enter confirma, Esc cancela. Clicar fora cancela. O foco volta a onde estava. */
(function(){
  var CSS = '.gsd-f{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:18px;background:rgba(8,17,31,.55);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;transition:opacity .16s ease}' +
    '.gsd-f.on{opacity:1}' +
    '.gsd{width:100%;max-width:440px;max-height:calc(100vh - 36px);overflow:auto;background:var(--surface,#fff);color:var(--ink,#0E1B2E);border:1px solid var(--line,#DCE4EF);border-radius:22px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);padding:24px 24px 20px;font-family:var(--f-body,"Source Sans 3",system-ui,-apple-system,"Segoe UI",sans-serif);transform:translateY(10px) scale(.97);transition:transform .2s cubic-bezier(.2,.9,.3,1.2)}' +
    '.gsd-f.on .gsd{transform:none}' +
    '.gsd-i{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;margin-bottom:14px;background:var(--blue-soft,#E6F0FD);color:var(--blue,#0A64DC)}' +
    '.gsd.perigo .gsd-i{background:var(--bad-soft,#FCE6E6);color:var(--bad,#CC3333)}.gsd.aviso .gsd-i{background:var(--warn-soft,#FFF1D6);color:var(--warn,#B87400)}' +
    '.gsd-t{font-family:var(--f-display,"Outfit","Montserrat",system-ui,sans-serif);font-weight:700;font-size:19px;line-height:1.25;letter-spacing:-.01em;margin:0 0 6px}' +
    '.gsd-m{font-size:14.5px;line-height:1.5;color:var(--muted,#5A6A80);margin:0}.gsd-m p{margin:0 0 8px}.gsd-m p:last-child{margin:0}' +
    '.gsd-c{width:100%;height:46px;margin-top:14px;padding:0 14px;border-radius:14px;border:1px solid var(--line,#DCE4EF);background:var(--surface,#fff);color:var(--ink,#0E1B2E);font:inherit;font-size:15px;box-sizing:border-box}' +
    '.gsd-c:focus{outline:none;border-color:var(--blue,#0A64DC);box-shadow:0 0 0 3px color-mix(in srgb,var(--blue,#0A64DC) 18%,transparent)}' +
    '.gsd-b{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:20px}' +
    '.gsd-b button{appearance:none;-webkit-appearance:none;height:44px;padding:0 20px;border-radius:999px;border:1px solid var(--line,#DCE4EF);background:var(--surface,#fff);color:var(--ink,#0E1B2E);font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;transition:transform .12s,box-shadow .15s,background .15s}' +
    '.gsd-b button:hover{background:var(--surface2,#F7F9FD)}.gsd-b button:active{transform:scale(.97)}' +
    '.gsd-b button:focus-visible{outline:2px solid var(--blue,#0A64DC);outline-offset:2px}' +
    '.gsd-b .gsd-ok{background:var(--blue,#0A64DC);border-color:var(--blue,#0A64DC);color:#fff;box-shadow:0 10px 22px -12px var(--blue,#0A64DC)}.gsd-b .gsd-ok:hover{background:var(--blue-2,#0852B6)}' +
    '.gsd.perigo .gsd-ok{background:var(--bad,#CC3333);border-color:var(--bad,#CC3333);color:var(--on-solid,#fff);box-shadow:0 10px 22px -12px var(--bad,#CC3333)}.gsd.perigo .gsd-ok:hover{background:var(--bad,#CC3333);filter:brightness(.92)}' +
    '@media (max-width:520px){.gsd-f{place-items:end center;padding:10px}.gsd{border-radius:22px 22px 18px 18px;transform:translateY(30px)}.gsd-b{flex-direction:column-reverse}.gsd-b button{width:100%}}' +
    '@media (prefers-reduced-motion:reduce){.gsd-f,.gsd{transition:none}}@media print{.gsd-f{display:none!important}}';
  function estilo(){ if(document.getElementById('gsd-css')) return; var s = document.createElement('style'); s.id = 'gsd-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function tr(t){ try{ return window.GSI18n && GSI18n.lingua !== 'pt' && GSI18n.t ? GSI18n.t(t) : t; }catch(e){ return t; } }
  var IC = { pergunta: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.2 9.3a2.9 2.9 0 0 1 5.6.9c0 1.9-2.8 2.4-2.8 4.1"/><path d="M12 17.6h.01"/></svg>',
    perigo: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 2.5 20h19L12 3.5z"/><path d="M12 10v4.5"/><path d="M12 17.3h.01"/></svg>',
    aviso: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V13"/><path d="M12 16.5h.01"/></svg>',
    escrever: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>' };
  // acções que não se desfazem: botão vermelho e, por defeito, o foco fica em «Cancelar»
  var PERIGO = /\b(apagar|apaga|eliminar|elimina|anular|anula|suspender|remover|retirar|recusar|descartar|desistir|desistente|cancelar a|falhado|perde-se|perdem-se|n[ãa]o (?:se )?(?:pode|d[áa]) (?:para )?(?:desfazer|voltar atr[áa]s)|sem guardar|por guardar)\b/i;
  // a pergunta (última frase com «?») vai para o título; o resto fica por baixo, como explicação
  function partir(msg){
    var t = String(msg == null ? '' : msg).trim(), linhas = t.split(/\n+/).map(function(x){ return x.trim(); }).filter(Boolean);
    var frases = []; for(var i = 0; i < linhas.length; i++){ var ps = linhas[i].split(/([.?!]+)\s+/); for(var j = 0; j < ps.length; j += 2){ var f = (ps[j] + (ps[j + 1] || '')).trim(); if(f) frases.push(f); } }
    var q = -1; for(var k = frases.length - 1; k >= 0; k--) if(/\?$/.test(frases[k])){ q = k; break; }
    if(frases.length < 2) return { titulo: t, corpo: [] };
    if(q < 0) return { titulo: frases[0], corpo: [frases.slice(1).join(' ')] };
    var antes = frases.slice(0, q).join(' '), depois = frases.slice(q + 1).join(' ');
    return { titulo: frases[q], corpo: [antes, depois].filter(Boolean) };
  }
  var fila = Promise.resolve();   // uma janela de cada vez
  function abrir(o){
    var p = fila.then(function(){ return new Promise(function(resolver){
      estilo();
      var antes = document.activeElement, partes = o.titulo ? { titulo: o.titulo, corpo: String(o.mensagem || '').split(/\n+/).filter(Boolean) } : partir(tr(o.mensagem));
      var perigo = o.perigo != null ? !!o.perigo : (o.tipo === 'confirmar' && PERIGO.test(String(o.mensagem || '')));
      var f = document.createElement('div'); f.className = 'gsd-f'; f.setAttribute('data-noi18n', '');
      f.innerHTML = '<div class="gsd' + (perigo ? ' perigo' : o.tipo === 'avisar' ? ' aviso' : '') + '" role="' + (o.tipo === 'avisar' ? 'alertdialog' : 'dialog') + '" aria-modal="true" aria-labelledby="gsd-t" aria-describedby="gsd-m">' +
        '<div class="gsd-i">' + (perigo ? IC.perigo : o.tipo === 'avisar' ? IC.aviso : o.tipo === 'pedir' ? IC.escrever : IC.pergunta) + '</div>' +
        '<h2 class="gsd-t" id="gsd-t">' + esc(partes.titulo) + '</h2>' +
        '<div class="gsd-m" id="gsd-m">' + partes.corpo.map(function(x){ return '<p>' + esc(x) + '</p>'; }).join('') + '</div>' +
        (o.tipo === 'pedir' ? '<input class="gsd-c" type="' + (o.entrada || 'text') + '"' + (o.maximo ? ' maxlength="' + o.maximo + '"' : '') + ' value="' + esc(o.valor == null ? '' : o.valor) + '" placeholder="' + esc(o.exemplo || '') + '" autocomplete="off">' : '') +
        '<div class="gsd-b">' + (o.tipo === 'avisar' ? '' : '<button type="button" class="gsd-nao">' + esc(tr(o.cancelar || 'Cancelar')) + '</button>') +
        '<button type="button" class="gsd-ok">' + esc(tr(o.ok || (o.tipo === 'avisar' ? 'Entendi' : o.tipo === 'pedir' ? 'Guardar' : perigo ? 'Sim, continuar' : 'Confirmar'))) + '</button></div></div>';
      document.body.appendChild(f);
      var ok = f.querySelector('.gsd-ok'), nao = f.querySelector('.gsd-nao'), campo = f.querySelector('.gsd-c'), feito = false;
      function fechar(v){ if(feito) return; feito = true; document.removeEventListener('keydown', tecla, true); f.classList.remove('on'); f.classList.add('sai'); f.style.pointerEvents = 'none'; setTimeout(function(){ f.remove(); }, 170); try{ if(antes && antes.focus && document.contains(antes)) antes.focus(); }catch(e){} resolver(v); }
      function sim(){ fechar(o.tipo === 'pedir' ? campo.value : true); }
      function naoQuer(){ fechar(o.tipo === 'pedir' ? null : o.tipo === 'avisar' ? true : false); }
      function tecla(e){
        if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); naoQuer(); }
        else if(e.key === 'Enter' && (o.tipo !== 'confirmar' || document.activeElement !== nao)){ e.preventDefault(); e.stopPropagation(); if(o.tipo === 'confirmar' && document.activeElement === nao) naoQuer(); else sim(); }
        else if(e.key === 'Tab'){ var L = [campo, nao, ok].filter(Boolean), i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); }
      }
      ok.onclick = sim; if(nao) nao.onclick = naoQuer;
      f.addEventListener('mousedown', function(e){ if(e.target === f) naoQuer(); });
      document.addEventListener('keydown', tecla, true);
      requestAnimationFrame(function(){ f.classList.add('on'); if(campo){ campo.focus(); campo.select(); } else (perigo && nao ? nao : ok).focus(); });
    }); });
    fila = p.catch(function(){});
    return p;
  }
  window.GSD = {
    confirmar: function(m, o){ o = o || {}; o.tipo = 'confirmar'; o.mensagem = m; return abrir(o); },
    se: function(cond, fn, o){ if(!cond) return Promise.resolve(true); return window.GSD.confirmar(typeof fn === 'function' ? fn() : fn, o); },
    pedir: function(m, valor, o){ o = o || {}; o.tipo = 'pedir'; o.mensagem = m; o.valor = valor; return abrir(o); },
    avisar: function(m, o){ o = o || {}; o.tipo = 'avisar'; o.mensagem = m; return abrir(o); }
  };
})();
