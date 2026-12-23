// Service worker SIKA: halaman offline dan push notification.
// File ini tidak diproses Babel, jadi tulis dengan sintaks yang didukung HP lama.
// Jangan menyimpan index.html di cache: isinya menunjuk nama file JS yang berubah
// setiap rilis, sehingga versi usang akan menampilkan layar putih.

var CACHE = "sika-offline-v1";
var CACHE_LAMA = ["pwabuilder-page"];
var HALAMAN_OFFLINE = "/offline.html";

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(function (cache) {
        return cache.add(new Request(HALAMAN_OFFLINE, { cache: "reload" }));
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    Promise.all(
      CACHE_LAMA.map(function (nama) {
        return caches.delete(nama);
      })
    )
      .then(function () {
        // Diaktifkan oleh service worker versi lama
        if (self.registration.navigationPreload) {
          return self.registration.navigationPreload.disable();
        }
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(function () {
      return caches.match(HALAMAN_OFFLINE);
    })
  );
});

self.addEventListener("push", function (event) {
  var pesan = {};
  try {
    pesan = event.data ? event.data.json() : {};
  } catch (e) {
    pesan = {};
  }
  var notifikasi = pesan.notification || {};
  var data = pesan.data || {};
  var tujuan = data.tipe === "pengumuman" ? "/beranda" : "/inbox";

  event.waitUntil(
    self.registration.showNotification(notifikasi.title || "SIKA", {
      body: notifikasi.body || "",
      icon: "/logo192.png",
      data: { url: tujuan },
    })
  );
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var url = new URL(
    (event.notification.data && event.notification.data.url) || "/",
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(function (jendela) {
        if (jendela.length > 0) {
          return jendela[0].focus().then(function (w) {
            return w.navigate ? w.navigate(url) : w;
          });
        }
        return self.clients.openWindow(url);
      })
  );
});
