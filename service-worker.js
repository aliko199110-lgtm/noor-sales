// Service Worker - نور للمياه
// الإصدار: يُستخدم لتفريغ الكاش القديم عند كل تحديث، غيّره مع كل نشر جديد
const CACHE_NAME = 'noor-sales-v40';

const APP_SHELL = [
  './نور_مبيعات_v40.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// التثبيت: تخزين الملفات الأساسية في الكاش
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// التفعيل: حذف أي كاش قديم من إصدارات سابقة
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// الجلب: شبكة أولًا مع رجوع للكاش عند فقدان الاتصال (مناسب لتطبيق يُحدَّث باستمرار)
self.addEventListener('fetch', (event) => {
  // لا نتدخل في طلبات غير GET (مثل نداءات API الخارجية للذكاء الاصطناعي أو جوجل)
  if (event.request.method !== 'GET') return;

  // لا نتدخل في طلبات عبر أصول خارجية (CDN، Google APIs..) - نتركها تمر للشبكة مباشرة
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // نخزّن نسخة طازجة في الكاش لاستخدامها عند انقطاع الاتصال لاحقًا
        const respClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, respClone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
