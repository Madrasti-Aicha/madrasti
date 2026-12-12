/* مدرستي: مستقبِل الإشعارات في الخلفية (Web Push مباشر، دون Firebase SDK)
   المكان: جذر المستودع بجانب index.html
   الرابط النهائي: https://madrasti-aicha.github.io/madrasti/firebase-messaging-sw.js
   لا يحتوي هذا الملف على أي مفتاح أو سر. */

/* تفعيل النسخة الجديدة فورًا عند أي تحديث للملف */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/* وصول إشعار: الحمولة JSON من الـWorker {title, body, tag, urgent, url} */
self.addEventListener("push", event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (e) { d = { body: event.data ? event.data.text() : "" }; }
  const urgent = d.urgent === true || d.urgent === "1" || d.urgent === "true";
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
  event.waitUntil(self.registration.showNotification(title, options));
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
