const SW_VERSION = '__SW_VERSION__';
const CACHE_NAME = `ppl-tracker-shell-${SW_VERSION}`;
const REST_NOTIFICATION_TAG = 'ppl-rest-timer';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

let scheduledRestTimeout = null;
let scheduledEndsAtMs = null;
let lastNotifiedEndsAtMs = null;
let resolveScheduledWait = null;

function clearScheduledRestTimer() {
  if (scheduledRestTimeout !== null) {
    clearTimeout(scheduledRestTimeout);
    scheduledRestTimeout = null;
  }
  scheduledEndsAtMs = null;
  if (resolveScheduledWait) {
    const done = resolveScheduledWait;
    resolveScheduledWait = null;
    done();
  }
}

async function closeRestNotifications(tag = REST_NOTIFICATION_TAG) {
  try {
    const list = await self.registration.getNotifications({ tag });
    list.forEach((n) => n.close());
  } catch {
    // ignore unsupported getNotifications
  }
}

async function displayRestNotification({
  title = 'หมดเวลาพักแล้ว!',
  body = 'กดยืนยันเพื่อเริ่มเซตต่อไป',
  tag = REST_NOTIFICATION_TAG,
  silent = false,
  renotify = true,
  endsAtMs = null,
  requireInteraction = true,
  onlyWhenHidden = false,
}) {
  if (endsAtMs !== null && lastNotifiedEndsAtMs === endsAtMs && !renotify) {
    return;
  }

  if (onlyWhenHidden) {
    try {
      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });
      const anyVisible = windowClients.some(
        (client) => client.visibilityState === 'visible' && client.focused,
      );
      if (anyVisible) return;
    } catch {
      // proceed to show notification if clients check fails
    }
  }

  if (endsAtMs !== null) {
    lastNotifiedEndsAtMs = endsAtMs;
  }

  const options = {
    body,
    tag,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    renotify,
    silent,
    requireInteraction,
    vibrate: silent ? [240, 100, 240, 100, 420] : [200, 100, 200, 100, 350],
    data: {
      url: '/',
      endsAtMs,
    },
    actions: [
      {
        action: 'confirm',
        title: 'ยืนยัน / ลุยเซตต่อไป',
      },
    ],
  };

  try {
    await self.registration.showNotification(title, options);
  } catch {
    // Fallback without actions/vibrate for browsers (including iOS Safari) that restrict extended notification options
    try {
      const fallbackOptions = {
        body,
        tag,
        icon: '/icons/icon-192.png',
        data: {
          url: '/',
          endsAtMs,
        },
      };
      if (silent) {
        fallbackOptions.silent = true;
      }
      await self.registration.showNotification(title, fallbackOptions);
    } catch {
      // ignore if permission is missing
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' }))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SCHEDULE_REST_NOTIFICATION') {
    clearScheduledRestTimer();
    const endsAtMs = Number(data.endsAtMs);
    if (!Number.isFinite(endsAtMs)) return;

    const delayMs = Math.max(0, endsAtMs - Date.now());
    scheduledEndsAtMs = endsAtMs;
    const exerciseName = data.exerciseName || 'พักระหว่างเซต';
    const silent = Boolean(data.silent);
    const tag = data.tag || REST_NOTIFICATION_TAG;

    const waitPromise = new Promise((resolve) => {
      resolveScheduledWait = resolve;

      const finish = () => {
        if (resolveScheduledWait === resolve) {
          resolveScheduledWait = null;
        }
        resolve();
      };

      void closeRestNotifications(tag);

      scheduledRestTimeout = setTimeout(() => {
        scheduledRestTimeout = null;
        if (scheduledEndsAtMs !== endsAtMs) {
          finish();
          return;
        }
        void displayRestNotification({
          title: 'หมดเวลาพักแล้ว!',
          body: `กดยืนยันเพื่อเริ่มเซตต่อไป: ${exerciseName}`,
          tag,
          silent,
          renotify: false,
          endsAtMs,
          onlyWhenHidden: true,
        }).finally(finish);
      }, delayMs);
    });

    event.waitUntil(waitPromise);
    return;
  }

  if (data.type === 'SHOW_REST_NOTIFICATION') {
    event.waitUntil(
      displayRestNotification({
        title: data.title || 'หมดเวลาพักแล้ว!',
        body: data.body || 'กดยืนยันเพื่อเริ่มเซตต่อไป',
        tag: data.tag || REST_NOTIFICATION_TAG,
        silent: Boolean(data.silent),
        renotify: data.renotify !== false,
        endsAtMs: typeof data.endsAtMs === 'number' ? data.endsAtMs : null,
        onlyWhenHidden: Boolean(data.onlyWhenHidden),
      }),
    );
    return;
  }

  if (data.type === 'CANCEL_REST_NOTIFICATION') {
    clearScheduledRestTimer();
    lastNotifiedEndsAtMs = null;
    event.waitUntil(closeRestNotifications(data.tag || REST_NOTIFICATION_TAG));
  }
});

self.addEventListener('notificationclick', (event) => {
  const action = event.action;
  event.notification.close();

  event.waitUntil(
    (async () => {
      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      if (action === 'confirm') {
        clearScheduledRestTimer();
        lastNotifiedEndsAtMs = null;
        for (const client of windowClients) {
          client.postMessage({ type: 'REST_TIMER_CONFIRMED' });
        }
      }

      const existing = windowClients.find((c) => 'focus' in c);
      if (existing) {
        await existing.focus();
      } else if (self.clients.openWindow) {
        await self.clients.openWindow(event.notification.data?.url || '/');
      }
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network-first (bypassing HTTP cache), fallback to cached app shell when offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
          return response;
        })
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  // Static same-origin assets: cache-first with background fill
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      }),
    );
  }
});
