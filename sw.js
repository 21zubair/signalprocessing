/* Looks for new papers once a day when the site is installed as an app and messages are switched on. Stores nothing else. */
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function look() {
  const c = await caches.open('se-follow'), m = await c.match('follow'), me = m ? await m.json() : { f: [], seen: '' }, r = await fetch('data/live/papers.json', { cache: 'no-cache' }); if (!r.ok || !me.seen) return; const P = await r.json(), F = new Set(me.f), L = P.papers.filter(p => p.n > me.seen && (!F.size || p.k.some(k => F.has(k))));
  if (!L.length || me.told === P.updated) return; await c.put('follow', new Response(JSON.stringify({ ...me, told: P.updated }))); await self.registration.showNotification(`${L.length} new papers`, { body: L[0].t, tag: 'se-papers', data: F.size ? '#news-mine' : '#news' });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'papers') e.waitUntil(look()); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.openWindow('./' + (e.notification.data || '#news'))); });
