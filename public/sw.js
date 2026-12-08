// Service worker do OtakuVerso (app instalável), 04/12/2026.
// Faz uma coisa só: se a internet cair ao abrir uma página, mostra /offline.html.
// Não guarda páginas, dados da conta nem respostas da API: tudo continua vindo da internet.
// 08/12/2026: também mostra as notificações no aparelho (Web Push) e abre o link ao tocar.
// Ao mudar este arquivo, troque a VERSAO para o navegador apagar o cache antigo.
const VERSAO = "otakuverso-v2"; // antes: "otakuverso-v1"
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

// ---------- Notificações no aparelho (08/12/2026) ----------
// O servidor manda { titulo, texto, link, tag }. Sem dados, mostra um aviso genérico.
self.addEventListener("push", (evento) => {
  let dados = {};
  try {
    dados = evento.data ? evento.data.json() : {};
  } catch {
    dados = { texto: evento.data ? evento.data.text() : "" };
  }
  const titulo = dados.titulo || "OtakuVerso";
  evento.waitUntil(
    self.registration.showNotification(titulo, {
      body: dados.texto || "Você tem uma novidade no OtakuVerso.",
      icon: "/icones/icone-192.png",
      badge: "/icones/icone-192.png",
      tag: dados.tag || undefined,
      data: { link: dados.link || "/" },
    }),
  );
});

// Tocar na notificação: foca uma aba do site que já esteja aberta, ou abre uma nova no link do aviso.
self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const destino = new URL((evento.notification.data && evento.notification.data.link) || "/", self.location.origin).href;
  evento.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((abas) => {
      for (const aba of abas) {
        if (new URL(aba.url).origin === self.location.origin && "focus" in aba) {
          return aba.focus().then((a) => (a && "navigate" in a ? a.navigate(destino) : a));
        }
      }
      return self.clients.openWindow(destino);
    }),
  );
});
