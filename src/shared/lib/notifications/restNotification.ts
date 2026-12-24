const REST_NOTIFICATION_TAG = 'ppl-rest-timer';

export interface RestNotificationPayload {
  title: string;
  body: string;
  silent?: boolean;
  renotify?: boolean;
  endsAtMs?: number | null;
  onlyWhenHidden?: boolean;
}

function canNotify(): boolean {
  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Notification.permission === 'granted'
  );
}

async function getActiveServiceWorker(): Promise<ServiceWorker | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    if (navigator.serviceWorker.controller) {
      return navigator.serviceWorker.controller;
    }
    const reg = await navigator.serviceWorker.getRegistration();
    return reg?.active ?? null;
  } catch {
    return null;
  }
}

export async function scheduleBackgroundRestNotification(
  endsAtMs: number,
  exerciseName: string,
  silent: boolean,
): Promise<void> {
  if (!canNotify()) return;
  const sw = await getActiveServiceWorker();
  if (!sw) return;

  try {
    sw.postMessage({
      type: 'SCHEDULE_REST_NOTIFICATION',
      endsAtMs,
      exerciseName,
      silent,
      tag: REST_NOTIFICATION_TAG,
    });
  } catch {
    // ignore postMessage errors
  }
}

export async function showRestNotification(payload: RestNotificationPayload): Promise<void> {
  if (!canNotify()) return;

  const sw = await getActiveServiceWorker();
  if (sw) {
    try {
      sw.postMessage({
        type: 'SHOW_REST_NOTIFICATION',
        title: payload.title,
        body: payload.body,
        silent: Boolean(payload.silent),
        renotify: payload.renotify !== false,
        endsAtMs: payload.endsAtMs ?? null,
        onlyWhenHidden: Boolean(payload.onlyWhenHidden),
        tag: REST_NOTIFICATION_TAG,
      });
      return;
    } catch {
      // fall through to registration or window Notification
    }
  }

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(payload.title, {
          body: payload.body,
          tag: REST_NOTIFICATION_TAG,
          icon: '/icons/icon-192.png',
          silent: Boolean(payload.silent),
        });
        return;
      }
    } catch {
      // fall through to window Notification
    }
  }

  // Fallback for dev / non-SW desktop browsers
  try {
    new Notification(payload.title, {
      body: payload.body,
      tag: REST_NOTIFICATION_TAG,
      silent: Boolean(payload.silent),
    });
  } catch {
    // Ignore on browsers that require ServiceWorkerRegistration.showNotification
  }
}

export async function cancelBackgroundRestNotification(): Promise<void> {
  const sw = await getActiveServiceWorker();
  if (sw) {
    try {
      sw.postMessage({
        type: 'CANCEL_REST_NOTIFICATION',
        tag: REST_NOTIFICATION_TAG,
      });
      return;
    } catch {
      // ignore
    }
  }

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const list = await reg?.getNotifications({ tag: REST_NOTIFICATION_TAG });
      list?.forEach((n) => n.close());
    } catch {
      // ignore
    }
  }
}

export function subscribeRestNotificationConfirm(onConfirm: () => void): () => void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return () => {};
  }

  const handler = (event: MessageEvent) => {
    if (event.data && event.data.type === 'REST_TIMER_CONFIRMED') {
      onConfirm();
    }
  };

  navigator.serviceWorker.addEventListener('message', handler);
  return () => {
    navigator.serviceWorker.removeEventListener('message', handler);
  };
}
