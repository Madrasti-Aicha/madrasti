/* مدرستي: مستقبِل الإشعارات في الخلفية (Firebase Cloud Messaging)
   المكان: جذر المستودع بجانب index.html
   الرابط النهائي: https://madrasti-aicha.github.io/madrasti/firebase-messaging-sw.js
   ملاحظة: إعداد Firebase هنا عام وليس سرًّا (هو نفسه في index.html). لا تضع هنا أي مفتاح سري. */

importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBJvCc4cj3hEbQx4h40Yfu39AZAApkyf4Y",
  authDomain: "madrasti-aicha-64db2.firebaseapp.com",
  projectId: "madrasti-aicha-64db2",
  storageBucket: "madrasti-aicha-64db2.firebasestorage.app",
  messagingSenderId: "720639275986",
  appId: "1:720639275986:web:5fcb970f50929418824e0b"
});

const messaging = firebase.messaging();

/* تفعيل النسخة الجديدة فورًا عند أي تحديث للملف */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/* رسائل البيانات فقط (data-only) من الـWorker: نعرض الإشعار بأنفسنا للتحكم في العاجل */
messaging.onBackgroundMessage(payload => {
  const d = (payload && payload.data) || {};
  const urgent = d.urgent === "1" || d.urgent === "true";
  const title = d.title || (urgent ? "🚨 مدرستي: تنبيه عاجل" : "مدرستي");
  const options = {
    body: d.body || "",
    tag: d.tag || undefined,
    renotify: !!d.tag,
    dir: "rtl",
    lang: "ar",
    requireInteraction: urgent,
    vibrate: urgent ? [300, 150, 300, 150, 600] : [200, 100, 200],
    data: { url: d.url || "./" }
  };
  return self.registration.showNotification(title, options);
});

/* الضغط على الإشعار: فتح التطبيق أو العودة إلى نافذته المفتوحة */
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "./", self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if (c.url.startsWith(self.registration.scope) && "focus" in c) return c.focus();
      }
      return self.clients.openWindow(target);
    })
  );
});
