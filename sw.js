/* Gescolar · service worker (v6.8.0)
   Guarda as páginas e os ficheiros do site no aparelho, para abrirem sem internet.
   Regra: primeiro a rede (para vir sempre a versão mais nova); se a rede falhar ou demorar, a cópia guardada.
   Não toca nos pedidos ao servidor (POST): esses são tratados pelo offline.js. */
const VERSAO = 'gescolar-6.21.0';
const NUCLEO = ['professor.html', 'acesso.html', 'portal.html', 'direccao.html', 'entrar.html', 'checkout.js', 'gescolar.css', 'identidade.css', 'i18n.js', 'tema.js', 'dialogo.js', 'instalar.js', 'pauta.js', 'chamada.js', 'chat.js', 'planos.js', 'aulas.js', 'testes.js', 'offline.js?v=619', 'lib-xlsx.js', 'lib-html2pdf.js', 'logo.png', 'icone-192.png', 'icone-512.png', 'manifest.webmanifest'];
const FONTES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => Promise.all(NUCLEO.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gescolar-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function daCopia(req) {
  return caches.open(VERSAO).then(async c => {
    // páginas: ignora o que vem depois do «?». Ficheiros (ex.: offline.js?v=619): só a versão exacta, para nunca servir uma antiga.
    let r = await c.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (r) return r;
    // gescolar.co.mz/professor (sem .html) → professor.html
    const u = new URL(req.url);
    if (req.mode === 'navigate' && !/\.[a-z0-9]+$/i.test(u.pathname)) {
      r = await c.match(u.pathname.replace(/\/+$/, '') + '.html', { ignoreSearch: true });
      if (r) return r;
    }
    return null;
  });
}
function redePrimeiro(req) {
  const rede = fetch(req).then(r => { if (r && r.ok && r.type === 'basic') { const k = r.clone(); caches.open(VERSAO).then(c => c.put(req, k)).catch(() => {}); } return r; });
  const espera = new Promise(res => setTimeout(() => res(null), 4000));
  // rede até 4 s; depois disso, a cópia (se houver) e a rede continua a actualizar a cópia por trás
  return Promise.race([rede.catch(() => null), espera]).then(r => r || daCopia(req).then(c => c || rede)).catch(() => daCopia(req)).then(r => r || new Response('Sem internet e sem cópia guardada desta página.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
}
function copiaPrimeiro(req) {
  return caches.open(VERSAO).then(c => c.match(req).then(r => {
    const rede = fetch(req).then(n => { if (n && (n.ok || n.type === 'opaque')) c.put(req, n.clone()).catch(() => {}); return n; }).catch(() => null);
    return r || rede.then(n => n || new Response('', { status: 504 }));
  }));
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) { e.respondWith(redePrimeiro(req)); return; }
  if (FONTES.test(req.url)) e.respondWith(copiaPrimeiro(req));
});
