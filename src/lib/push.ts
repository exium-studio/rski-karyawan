import req from "./req";

const KUNCI_TOKEN = "__push_token";

const config = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};
const vapidKey = process.env.REACT_APP_FIREBASE_VAPID_KEY;

/** iPhone baru mendukung setelah aplikasi ditambahkan ke Layar Utama (iOS 16.4+). */
export function pushDidukung(): boolean {
  return (
    !!vapidKey &&
    Object.values(config).every(Boolean) &&
    "Notification" in window &&
    "PushManager" in window &&
    "serviceWorker" in navigator
  );
}

export function izinPush(): NotificationPermission {
  return pushDidukung() ? Notification.permission : "denied";
}

export function tokenPush(): string | null {
  return localStorage.getItem(KUNCI_TOKEN);
}

export function lupakanTokenPush() {
  localStorage.removeItem(KUNCI_TOKEN);
}

/**
 * Mendaftarkan HP ini untuk akun yang sedang login. Bila izin belum diberikan,
 * panggil langsung dari klik tombol karena iOS menolak permintaan izin otomatis.
 */
export async function daftarkanPush(): Promise<boolean> {
  if (!pushDidukung()) return false;
  if ((await Notification.requestPermission()) !== "granted") return false;

  // Dimuat hanya saat dipakai agar tidak menambah ukuran awal aplikasi
  const [{ getApps, initializeApp }, { getMessaging, getToken }] =
    await Promise.all([import("firebase/app"), import("firebase/messaging")]);
  const app = getApps()[0] || initializeApp(config);
  const token = await getToken(getMessaging(app), {
    vapidKey,
    serviceWorkerRegistration: await navigator.serviceWorker.ready,
  });
  if (!token) return false;

  await req.post(`/api/device-token`, {
    device_token: token,
    platform: "web",
    device_info: navigator.userAgent.slice(0, 1000),
  });
  localStorage.setItem(KUNCI_TOKEN, token);
  return true;
}
