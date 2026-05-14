// Helpers cho Web Notification API — show toast hệ thống khi tab ẩn/blur.
// Cần permission của user, sẽ tự request khi gọi ensurePermission().

let permissionPromise: Promise<NotificationPermission> | null = null;

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function ensurePermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  if (permissionPromise) return permissionPromise;
  permissionPromise = Notification.requestPermission().finally(() => {
    permissionPromise = null;
  });
  return permissionPromise;
}

interface ShowOptions {
  body?: string;
  icon?: string;
  tag?: string; // notifications cùng tag sẽ replace nhau, tránh spam
  onClick?: () => void;
}

export function showBrowserNotification(title: string, opts: ShowOptions = {}): void {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return;

  try {
    const n = new Notification(title, {
      body: opts.body,
      icon: opts.icon || '/favicon.ico',
      tag: opts.tag,
    });
    if (opts.onClick) {
      n.onclick = () => {
        try { window.focus(); } catch { /* ignore */ }
        opts.onClick?.();
        n.close();
      };
    }
    // Tự đóng sau 6s để không đọng trên màn hình
    setTimeout(() => { try { n.close(); } catch { /* ignore */ } }, 6000);
  } catch {
    // ignore — vd: Notification constructor không hoạt động trong service worker context
  }
}

/** Tab/window đang ẩn hoặc không focus — dùng để quyết định có show notification không. */
export function isTabHidden(): boolean {
  if (typeof document === 'undefined') return false;
  return document.hidden || !document.hasFocus();
}
