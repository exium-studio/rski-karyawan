const MAKS_PER_SESI = 5;
let terkirim = 0;

/** Mengirim error tampilan ke backend agar layar putih di HP karyawan bisa dilacak. */
export default function kirimLogError(error: unknown, tambahan = "") {
  const baseUrl = process.env.REACT_APP_API_BASE_URL;
  if (!baseUrl || terkirim >= MAKS_PER_SESI) return;
  terkirim += 1;

  const e = error instanceof Error ? error : new Error(String(error));
  const token = localStorage.getItem("__auth_token");

  // fetch biasa, supaya error pada axios sendiri tetap bisa dilaporkan
  fetch(`${baseUrl.replace(/\/$/, "")}/api/client-log`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      message: `${e.name}: ${e.message}`.slice(0, 1000),
      stack: `${e.stack || ""}\n${tambahan}`.slice(0, 5000),
      url: window.location.pathname,
      versi_aplikasi: process.env.REACT_APP_VERSION || "",
    }),
  }).catch(() => undefined);
}
