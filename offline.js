/* se a página ainda não tiver o dialogo.js (cópia antiga em memória), usa as janelas do navegador */
if(!window.GSD) window.GSD={confirmar:function(m,o){return Promise.resolve(window.confirm((o&&o.titulo?o.titulo+'\n\n':'')+m));},se:function(c,f,o){return Promise.resolve(!c||window.confirm((o&&o.titulo?o.titulo+'\n\n':'')+(typeof f==='function'?f():f)));},pedir:function(m,v,o){return Promise.resolve(window.prompt((o&&o.titulo?o.titulo+'\n':'')+m,v==null?'':v));},avisar:function(m,o){window.alert((o&&o.titulo?o.titulo+'\n\n':'')+m);return Promise.resolve(true);}};
/* ============================================================
   Gescolar · modo offline (v6.5.2)
   Usado pela área do professor, pelo portal das famílias e pela Direcção. Sem internet:
     · as páginas já abertas neste aparelho continuam a abrir (cópia local);
     · a chamada, as notas e os pagamentos em numerário ficam guardados numa fila neste aparelho;
     · quando a internet volta, a fila segue sozinha para o servidor.
   Pagamentos, SMS, chat e aulas online precisam sempre de internet.
   Dados: IndexedDB «gescolar-offline» (cópias de leitura + fila de envio). Nada sai do aparelho além do servidor do Gescolar.
   ============================================================ */
window.GSOffline = (function () {
  'use strict';

  /* Regras de escrita: como identificar o registo, o que responder sem rede e como reflectir a alteração nas leituras guardadas.
     Cada página escolhe as suas em GSOffline.criar({ ler:{...}, escrever:{ '/rota-guardar': GSOffline.regras.chamada('/rota-ler') } }) */
  var regras = {
    chamada: function (rotaLer) { return {
      nome: 'Chamada', rotaLer: rotaLer,
      chave: function (b) { return 'ch|' + b.turma + '|' + b.data + '|' + Number(b.tempo); },
      rotulo: function (b) { return 'Chamada · ' + String(b.data || '').split('-').reverse().join('/'); },
      resposta: function (b) { var c = { F: 0, A: 0, J: 0 }; Object.keys(b.marcas || {}).forEach(function (k) { var t = String(b.marcas[k] || '').toUpperCase(); if (c[t] !== undefined) c[t]++; });
        return { ok: true, offline: true, chamada: null, faltas: c.F, atrasos: c.A, justificadas: c.J, sms: 0 }; },
      casa: function (r, c, b) { return r === rotaLer && c.turma === b.turma && c.data === b.data && Number(c.tempo) === Number(b.tempo); },
      aplicar: function (d, b) { if (d && d.chamada) { d.chamada.marcas = copia(b.marcas || {}); d.chamada.sumario = b.sumario || ''; d.chamada.feita = true; } return d; }
    }; },
    pauta: function (rotaLer) { return {
      nome: 'Notas', rotaLer: rotaLer,
      chave: function (b) { return 'pa|' + b.turma + '|' + b.disciplina + '|' + Number(b.trimestre); },
      rotulo: function (b) { return 'Notas · ' + Number(b.trimestre) + 'º período'; },
      resposta: function (b) { return { ok: true, offline: true, grelha: copia(b.grelha || {}), publicado: !!b.publicado }; },
      casa: function (r, c, b) { return r === rotaLer && c.turma === b.turma && c.disciplina === b.disciplina && Number(c.trimestre) === Number(b.trimestre); },
      aplicar: function (d, b) { if (d && d.pauta) { d.pauta.grelha = copia(b.grelha || {}); d.pauta.publicado = !!b.publicado; } return d; },
      conflito: { corpo: function (b) { return { turma: b.turma, disciplina: b.disciplina, trimestre: Number(b.trimestre) }; }, valor: function (d) { return d && d.pauta ? d.pauta.grelha : null; } }
    }; },
    // pagamento em numerário na secretaria: o corpo leva { propinas:[ids], idem, provisorio, info:{ total, nome } }
    balcao: function (rotaLer) { return {
      nome: 'Pagamento', rotaLer: rotaLer,
      chave: function (b) { return 'cx|' + (b.propinas || []).slice().sort().join(','); },
      rotulo: function (b) { var i = b.info || {}; return 'Pagamento em numerário · ' + (i.nome || '') + (i.total ? ' · ' + Number(i.total).toLocaleString('pt-PT') + ' MT' : ''); },
      resposta: function (b) { return { ok: true, offline: true, pagamento: null, estado: 'pago', documento: b.provisorio || '', total: (b.info && b.info.total) || 0 }; },
      casa: function (r) { return r === rotaLer; },
      aplicar: function (d, b) { var ids = {}; (b.propinas || []).forEach(function (i) { ids[i] = 1; });
        if (d && d.estudantes) { var mudou = false;
          d.estudantes.forEach(function (e) { var tocou = false; (e.propinas || []).forEach(function (p) { if (ids[p.id] && p.estado !== 'paga') { p.estado = 'paga'; p.por_enviar = true; tocou = true; } });
            if (tocou) { mudou = true; e.divida = (e.propinas || []).filter(function (p) { return p.estado === 'atrasada'; }).reduce(function (s, p) { return s + (p.total || 0); }, 0); } });
          if (mudou && d.totais) { var t = { cobrado: 0, divida: 0, multas: 0, atraso: 0 };
            d.estudantes.forEach(function (e) { (e.propinas || []).forEach(function (p) { if (p.estado === 'paga') t.cobrado += p.total || 0; if (p.estado === 'atrasada') { t.divida += p.total || 0; t.multas += p.multa || 0; } }); if (e.divida > 0) t.atraso++; });
            d.totais = t; } }
        return d; }
    }; }
  };
  var ESPERA = 40000;   // ms sem resposta = tratar como «sem rede»

  function chaveLer(rota, corpo) { return rota + '|' + JSON.stringify(corpo || {}); }
  function marca(v) { var s = JSON.stringify(v == null ? null : v), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return s.length + ':' + h; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function copia(v) { return JSON.parse(JSON.stringify(v)); }

  /* ---------- armazenamento (IndexedDB; em memória se o navegador não deixar) ---------- */
  var bd = null, MEM = { copias: {}, fila: {} }, memId = 0;
  function abrirBD() {
    if (bd) return bd;
    bd = new Promise(function (res0) {
      // v6.5.2: se a base de dados do navegador não responder em 2,5 s, trabalha em memória (nunca prende o ecrã)
      var feito = false, res = function (v) { if (!feito) { feito = true; res0(v); } };
      setTimeout(function () { res(null); }, 2500);
      try {
        var r = indexedDB.open('gescolar-offline', 1);
        r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains('copias')) d.createObjectStore('copias', { keyPath: 'k' }); if (!d.objectStoreNames.contains('fila')) d.createObjectStore('fila', { keyPath: 'id', autoIncrement: true }); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
        r.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
    return bd;
  }
  function tx(loja, modo, f) {
    return abrirBD().then(function (d) {
      if (!d) return f(null);
      return new Promise(function (res0) {
        var out, t, feito = false, res = function (v) { if (!feito) { feito = true; res0(v); } };
        setTimeout(function () { res(out); }, 3000);
        try { t = d.transaction(loja, modo); } catch (e) { res(f(null)); return; }
        var rq; try { rq = f(t.objectStore(loja)); } catch (e) { res(undefined); return; }
        if (rq && 'onsuccess' in rq) rq.onsuccess = function () { out = rq.result; };
        t.oncomplete = function () { res(out); };
        t.onerror = t.onabort = function () { res(undefined); };
      });
    });
  }
  function ler(k) { return tx('copias', 'readonly', function (s) { return s ? s.get(k) : MEM.copias[k]; }); }
  function gravar(reg) { return tx('copias', 'readwrite', function (s) { if (s) return s.put(reg); MEM.copias[reg.k] = reg; }); }
  function todasCopias() { return tx('copias', 'readonly', function (s) { return s ? s.getAll() : Object.keys(MEM.copias).map(function (k) { return MEM.copias[k]; }); }).then(function (L) { return L || []; }); }
  function apagarCopia(k) { return tx('copias', 'readwrite', function (s) { if (s) return s.delete(k); delete MEM.copias[k]; }); }
  function limparCopias() { return tx('copias', 'readwrite', function (s) { if (s) return s.clear(); MEM.copias = {}; }); }
  function filaTodos() { return tx('fila', 'readonly', function (s) { return s ? s.getAll() : Object.keys(MEM.fila).map(function (i) { return MEM.fila[i]; }); }).then(function (L) { return (L || []).sort(function (a, b) { return a.id - b.id; }); }); }
  function filaPor(it) { return tx('fila', 'readwrite', function (s) { if (s) return s.put(it); if (!it.id) it.id = ++memId; MEM.fila[it.id] = it; return { result: it.id }; }); }
  function filaTirar(id) { return tx('fila', 'readwrite', function (s) { if (s) return s.delete(id); delete MEM.fila[id]; }); }

  /* ---------- criar a ligação para uma página ---------- */
  function criar(op) {
    // op: { proxy, token():string, dono:string, sair():void, aviso(texto):void, ler:{rota:1}, escrever:{rota:regra}, inicio:'/rota', baixo:px }
    var LER = op.ler || {}, ESCREVER = op.escrever || {};
    var ES = { rede: navigator.onLine !== false, pendentes: 0, aEnviar: false, problemas: 0 }, ouvintes = [], barra = null, painelAberto = false;

    function pedir(rota, corpo) {
      if (navigator.onLine === false) return Promise.resolve({ rede: false });
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, rel = ctl ? setTimeout(function () { ctl.abort(); }, ESPERA) : null;
      return fetch(op.proxy + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + op.token() }, body: JSON.stringify(corpo || {}), signal: ctl ? ctl.signal : undefined })
        .then(function (r) {
          if (rel) clearTimeout(rel);
          return r.json().then(function (d) { return { rede: true, st: r.status, d: d }; }, function () {
            // 502/503/504 sem JSON = servidor a acordar ou a ser actualizado: tratar como falta de rede
            return r.status >= 502 ? { rede: false } : { rede: true, st: r.status, d: { ok: false, erro: 'Resposta inválida do servidor.' } };
          });
        })
        .catch(function () { if (rel) clearTimeout(rel); return { rede: false }; });
    }
    function meus() { return filaTodos().then(function (L) { return L.filter(function (i) { return i.dono === op.dono; }); }); }
    function contar() { return meus().then(function (L) { ES.pendentes = L.length; ES.problemas = L.filter(function (i) { return i.estado && i.estado !== 'espera'; }).length; pintar(); ouvintes.forEach(function (f) { try { f(ES); } catch (e) {} }); return L; }); }
    function rede(v) { if (ES.rede !== v) { ES.rede = v; pintar(); } }

    // junta a uma leitura o que ainda está na fila para o mesmo registo
    function comPendentes(rota, corpo, d) {
      return meus().then(function (L) { L.forEach(function (i) { var R = ESCREVER[i.rota]; if (R && R.casa(rota, corpo, i.corpo)) { d = R.aplicar(d, i.corpo); d._por_enviar = true; } }); return d; });
    }
    // depois de o servidor aceitar: as cópias de leitura guardadas ficam já com a alteração
    function nasCopias(W, corpo) {
      return todasCopias().then(function (L) { return Promise.all(L.filter(function (r) { return r.dono === op.dono && r.r && W.casa(r.r, r.c || {}, corpo); }).map(function (r) { r.v = W.aplicar(r.v, corpo); r.h = null; return gravar(r); })); });
    }
    function kLer(W, corpo) { return W.conflito ? chaveLer(W.rotaLer, W.conflito.corpo(corpo)) : null; }
    // sem cópia exacta da chamada: usa a da mesma turma e tempo de outra semana (mesma lista de alunos), em branco
    function chamadaModelo(rota, corpo) {
      if (!corpo || !corpo.data) return Promise.resolve(null);
      var tent = [-7, 7, -14, 14, -21].map(function (n) { var d = new Date(corpo.data + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }), i = 0;
      function seg() { if (i >= tent.length) return Promise.resolve(null);
        return ler(chaveLer(rota, { turma: corpo.turma, data: tent[i++], tempo: corpo.tempo })).then(function (r) {
          if (!r || !r.v || !r.v.chamada) return seg();
          var d = copia(r.v); d.chamada.data = corpo.data; d.chamada.marcas = {}; d.chamada.sumario = ''; d.chamada.feita = false; d.chamada.chamada_id = null; d.chamada.feita_por = ''; return d; }); }
      return seg();
    }

    function api(rota, corpo) {
      try { return api0(rota, corpo).catch(function (e) { try { console.error('[offline]', e); } catch (z) {} return { ok: false, erro: 'Não foi possível concluir. Tente de novo.' }; }); }
      catch (e) { return Promise.resolve({ ok: false, erro: 'Não foi possível concluir. Tente de novo.' }); }
    }
    function api0(rota, corpo) {
      corpo = corpo || {};
      var k = chaveLer(rota, corpo), W = ESCREVER[rota];
      return pedir(rota, corpo).then(function (x) {
        if (x.rede) {
          rede(true);
          if (x.st === 401) { op.sair(); return x.d; }
          if (LER[rota] && x.d && x.d.ok) {
            var reg = { k: k, r: rota, c: corpo, v: x.d, em: Date.now(), dono: op.dono, h: null };
            Object.keys(ESCREVER).forEach(function (r) { var R = ESCREVER[r]; if (R.conflito && R.rotaLer === rota) reg.h = marca(R.conflito.valor(x.d)); });
            try { gravar(reg).catch(function () {}); } catch (e) {}
            if (!ES.pendentes) return x.d;   // nada na fila: devolve já, sem esperar pelo armazenamento
            return comPendentes(rota, corpo, copia(x.d)).catch(function () { return x.d; });
          }
          if (W && x.d && x.d.ok) {
            // guardado no servidor: a cópia local de leitura fica igual ao que foi enviado, e sai da fila o que houvesse deste registo
            return nasCopias(W, corpo)
              .then(function () { return meus(); }).then(function (L) { return Promise.all(L.filter(function (i) { return i.chave === W.chave(corpo); }).map(function (i) { return filaTirar(i.id); })); })
              .then(contar).then(function () { return x.d; }, function () { return x.d; });
          }
          return x.d;
        }
        // ----- sem rede -----
        rede(false);
        if (W) {
          var ch = W.chave(corpo), kl2 = kLer(W, corpo);
          return Promise.all([meus(), kl2 ? ler(kl2) : null]).then(function (r) {
            var antes = r[0].filter(function (i) { return i.chave === ch; })[0], cp = r[1];
            var it = { dono: op.dono, rota: rota, corpo: copia(corpo), chave: ch, em: Date.now(), estado: 'espera', erro: '', forcar: false,
              base: antes ? antes.base : (cp && cp.dono === op.dono ? cp.h : null), rotulo: W.rotulo(corpo) };
            if (antes) it.id = antes.id;
            return filaPor(it).then(function () { if (op.naFila) { try { op.naFila(it); } catch (e) {} } });
          }).then(contar).then(function () { return W.resposta(corpo); });
        }
        if (LER[rota]) {
          return ler(k).then(function (r) {
            if (r && r.dono === op.dono) return r.v ? copia(r.v) : null;
            return (corpo.data && corpo.tempo !== undefined && corpo.turma) ? chamadaModelo(rota, corpo) : null;
          }).then(function (d) {
            if (!d) return { ok: false, sem_rede: true, erro: 'Sem internet, e esta página ainda não tinha sido aberta neste aparelho. Ligue-se à internet para a abrir a primeira vez.' };
            d._offline = true;
            return comPendentes(rota, corpo, d);
          });
        }
        return { ok: false, sem_rede: true, erro: 'Sem internet. Esta parte precisa de ligação: tente de novo quando a rede voltar.' };
      });
    }

    /* ---------- enviar a fila ---------- */
    function sincronizar(manual) {
      if (ES.aEnviar) return Promise.resolve();
      if (navigator.onLine === false) { rede(false); return Promise.resolve(); }
      ES.aEnviar = true; pintar();
      var enviados = 0;
      return meus().then(function (L) {
        var i = 0;
        function seg() {
          if (i >= L.length) return null;
          var it = L[i++], W = ESCREVER[it.rota];
          if (!W) return seg();   // registo de outra página: fica na fila até essa página o enviar
          if ((it.estado === 'erro' || it.estado === 'conflito') && !manual && !it.forcar) return seg();
          var antes = Promise.resolve(true);
          if (W.conflito && it.base && !it.forcar) antes = pedir(W.rotaLer, W.conflito.corpo(it.corpo)).then(function (x) {
            if (!x.rede) return null;
            if (x.st === 401) return 'sessao';
            if (x.d && x.d.ok && marca(W.conflito.valor(x.d)) !== it.base) { it.estado = 'conflito'; it.erro = 'Alguém alterou estas notas no servidor depois de as ter aberto.'; return filaPor(it).then(function () { return false; }); }
            return true;
          });
          return antes.then(function (pode) {
            if (pode === null) { rede(false); return null; }
            if (pode === 'sessao') { it.estado = 'sessao'; it.erro = 'A sessão terminou. Entre de novo para enviar.'; return filaPor(it).then(function () { return null; }); }
            if (pode === false) return seg();
            return pedir(it.rota, it.corpo).then(function (x) {
              if (!x.rede) { rede(false); return null; }
              rede(true);
              if (x.st === 401) { it.estado = 'sessao'; it.erro = 'A sessão terminou. Entre de novo para enviar.'; return filaPor(it).then(function () { return null; }); }
              if (x.d && x.d.ok) { enviados++; if (op.enviado) { try { op.enviado(it, x.d); } catch (e) {} } return filaTirar(it.id).then(function () { return nasCopias(W, it.corpo); }).then(seg); }
              it.estado = 'erro'; it.forcar = false; it.erro = (x.d && x.d.erro) || 'O servidor não aceitou.'; return filaPor(it).then(seg);
            });
          });
        }
        return seg();
      }).then(function () { ES.aEnviar = false; return contar(); }).then(function (L) {
        if (enviados && op.aviso) op.aviso(enviados === 1 ? '1 alteração enviada para o servidor' : enviados + ' alterações enviadas para o servidor');
        if (painelAberto) painel();
        return L;
      }, function () { ES.aEnviar = false; pintar(); });
    }

    /* ---------- deixar páginas prontas para abrir sem rede ---------- */
    function preparar(lista) {
      var i = 0;
      function seg() {
        if (i >= lista.length || navigator.onLine === false) return;
        var p = lista[i++], k = chaveLer(p[0], p[1]);
        ler(k).then(function (r) {
          if (r && r.dono === op.dono && Date.now() - r.em < 6 * 3600e3) return seg();
          api(p[0], p[1]).then(function () { setTimeout(seg, 350); });
        });
      }
      setTimeout(seg, 1500);
    }

    /* ---------- aviso no ecrã ---------- */
    function css() {
      if (document.getElementById('gs-off-css')) return;
      var s = document.createElement('style'); s.id = 'gs-off-css';
      s.textContent = '#gs-off{position:fixed;right:12px;bottom:calc(' + (op.baixo === undefined ? 84 : op.baixo) + 'px + env(safe-area-inset-bottom,0px));z-index:9000;display:none;align-items:center;gap:8px;border:0;border-radius:999px;padding:9px 14px;font:600 13px/1 Outfit,system-ui,sans-serif;color:#fff;background:#0B2A4A;box-shadow:0 10px 26px -10px rgba(7,28,51,.7);cursor:pointer}' +
        '#gs-off i{width:9px;height:9px;border-radius:50%;background:#FFC20E;flex:none}#gs-off.sem i{background:#FF7A59}#gs-off.env i{animation:gsoff 1s linear infinite}' +
        '@keyframes gsoff{50%{opacity:.25}}' +
        '#gs-off-p{position:fixed;inset:0;z-index:9001;background:rgba(7,28,51,.45);display:flex;align-items:flex-end;justify-content:center}' +
        '#gs-off-p .cx{width:100%;max-width:520px;max-height:80vh;overflow:auto;background:#fff;color:#0E1B2E;border-radius:24px 24px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));font:15px/1.45 system-ui,sans-serif}' +
        '#gs-off-p h3{font:700 19px Outfit,system-ui,sans-serif;margin:0 0 4px}#gs-off-p p{margin:0 0 12px;color:#5A6A80;font-size:14px}' +
        '#gs-off-p .it{border:1px solid #E1E8F2;border-radius:16px;padding:12px;margin-bottom:8px}#gs-off-p .it b{display:block;font:600 15px Outfit,system-ui,sans-serif}#gs-off-p .it small{color:#5A6A80;display:block;margin-top:2px}' +
        '#gs-off-p .it .er{color:#CC3333}#gs-off-p .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}' +
        '#gs-off-p button{border:1px solid #E1E8F2;background:#fff;color:#0E1B2E;border-radius:999px;padding:8px 14px;font:600 13.5px Outfit,system-ui,sans-serif;cursor:pointer}#gs-off-p button.pri{background:#0A64DC;border-color:#0A64DC;color:#fff}#gs-off-p button.per{color:#CC3333}';
      document.head.appendChild(s);
    }
    function pintar() {
      css();
      if (!barra) { barra = document.createElement('button'); barra.id = 'gs-off'; barra.type = 'button'; barra.onclick = function () { painel(); }; document.body.appendChild(barra); }
      var t = '';
      if (ES.aEnviar) t = 'A enviar…';
      else if (ES.pendentes) t = ES.pendentes + ' por enviar' + (ES.rede ? '' : ' · sem internet') + (ES.problemas ? ' · ver' : '');
      else if (!ES.rede) t = 'Sem internet · modo offline';
      barra.className = (ES.rede ? '' : 'sem') + (ES.aEnviar ? ' env' : '');
      barra.innerHTML = '<i></i><span>' + esc(t) + '</span>';
      barra.style.display = t ? 'flex' : 'none';
    }
    function fecharPainel() { var p = document.getElementById('gs-off-p'); if (p) p.remove(); painelAberto = false; }
    function painel() {
      css(); fecharPainel(); painelAberto = true;
      meus().then(function (L) {
        if (!painelAberto) return;
        var p = document.createElement('div'); p.id = 'gs-off-p';
        var EST = { espera: 'À espera de internet', erro: 'O servidor não aceitou', conflito: 'Alterado por outra pessoa', sessao: 'Sessão terminada' };
        p.innerHTML = '<div class="cx"><h3>' + (ES.rede ? 'Alterações por enviar' : 'Sem internet') + '</h3><p>' +
          (ES.rede ? 'Estas alterações estão guardadas neste aparelho e ainda não chegaram ao servidor.' : (op.textoSemRede || 'Pode continuar a trabalhar. O que guardar fica neste aparelho e segue sozinho quando a internet voltar.')) + '</p>' +
          (L.length ? L.map(function (i) {
            return '<div class="it"><b>' + esc(i.rotulo) + '</b><small>Guardado às ' + new Date(i.em).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) + ' · ' + esc(EST[i.estado] || EST.espera) + '</small>' +
              (i.erro ? '<small class="er">' + esc(i.erro) + '</small>' : '') +
              '<div class="bt">' + (i.estado === 'conflito' ? '<button data-f="' + i.id + '" class="pri">Enviar a minha versão</button>' : '') + '<button data-x="' + i.id + '" class="per">Descartar</button></div></div>';
          }).join('') : '<div class="it"><small>Não há nada por enviar.</small></div>') +
          '<div class="bt" style="justify-content:flex-end;margin-top:12px"><button data-fechar>Fechar</button>' + (L.length ? '<button class="pri" data-agora>Enviar agora</button>' : '') + '</div></div>';
        document.body.appendChild(p);
        p.onclick = function (e) {
          var b = e.target.closest ? e.target.closest('button') : null;
          if (e.target === p || (b && b.hasAttribute('data-fechar'))) { fecharPainel(); return; }
          if (!b) return;
          if (b.hasAttribute('data-agora')) { b.disabled = true; b.textContent = 'A enviar…'; sincronizar(true); return; }
          var id = Number(b.getAttribute('data-x') || b.getAttribute('data-f')), it = L.filter(function (z) { return z.id === id; })[0]; if (!it) return;
          if (b.hasAttribute('data-x')) { GSD.confirmar('Descartar esta alteração? O que fez sem internet neste registo perde-se.', { ok: 'Sim, descartar' }).then(function (ok) { if (ok) filaTirar(id).then(contar).then(painel); }); return; }
          return GSD.se(true, function(){ return 'Enviar a sua versão? Substitui o que está agora no servidor para este registo.'; }).then(function(_ok){ if(!_ok) return;
          it.forcar = true; it.estado = 'espera'; it.erro = ''; filaPor(it).then(function () { sincronizar(true); });
        }.bind(this));};
      });
    }

    window.addEventListener('online', function () { rede(true); sincronizar(false); });
    window.addEventListener('offline', function () { rede(false); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && ES.pendentes) sincronizar(false); });
    setInterval(function () { if (ES.pendentes && navigator.onLine !== false) sincronizar(false); }, 45000);
    contar().then(function (L) { if (L.length) sincronizar(false); });

    return { api: api, pedir: pedir, sincronizar: sincronizar, preparar: preparar, estado: function () { return ES; }, pendentes: function () { return meus().then(function (L) { return L.length; }); },
      aoMudar: function (f) { ouvintes.push(f); }, limpar: limparCopias, painel: painel,
      temInicio: function () { return ler(chaveLer(op.inicio || '/prof/inicio', {})).then(function (r) { return !!(r && r.dono === op.dono); }); } };
  }

  // regista o service worker (guarda as páginas no aparelho para abrirem sem rede)
  function instalar() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  return { criar: criar, instalar: instalar, regras: regras, _marca: marca, _chaveLer: chaveLer };
})();
