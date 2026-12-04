// Service worker do OtakuVerso (app instalável), 04/12/2026.
// Faz uma coisa só: se a internet cair ao abrir uma página, mostra /offline.html.
// Não guarda páginas, dados da conta nem respostas da API: tudo continua vindo da internet.
// Ao mudar este arquivo, troque a VERSAO para o navegador apagar o cache antigo.
const VERSAO = "otakuverso-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(VERSAO).then((cache) => cache.addAll([OFFLINE, "/icones/icone-192.png"])));
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  // Só a abertura de páginas (navegação). Imagens, scripts e a API seguem o caminho normal.
  if (evento.request.mode !== "navigate") return;
  evento.respondWith(fetch(evento.request).catch(() => caches.match(OFFLINE)));
});
