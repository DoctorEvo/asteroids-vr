/* 3D VR Asteroids - offline service worker.
 *
 * Cache automatically on the first online visit; play offline after that.
 * Deliberately evictable: the page never requests persistent storage, so
 * the browser may reclaim this copy under storage pressure. The next
 * online visit simply caches it again.
 *
 * Updates replace, they do not accumulate: bump CACHE_VERSION on each
 * release, the new worker precaches into its own cache, and activation
 * deletes every older cache. Navigations are network-first, so an online
 * visit picks up a revised game and refreshes the offline copy; offline,
 * the cached copy is served.
 */
'use strict';

var CACHE_VERSION = 'asteroids-next-v2-2026-12-24';
var PRECACHE = [
  './index.html',
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE_VERSION ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    /* Online: fresh game, and refresh the offline copy with it.
       Offline: the cached game. */
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) {
            cache.put('./index.html', copy);
          });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html', { ignoreSearch: true });
      })
    );
    return;
  }

  /* Manifest, icon and anything else same-origin: cache first,
     refresh in the background when online. */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
