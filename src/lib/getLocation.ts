/** Selalu selesai: tanpa batas waktu, HP yang GPS-nya mati membuat layar memuat selamanya. */
export default function getLocation(
  timeout = 20000
): Promise<{ lat: number; long: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Browser tidak mendukung lokasi"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        resolve({ lat: latitude, long: longitude });
      },
      (error) => {
        console.log("Error getting current location", error);
        reject(error);
      },
      { enableHighAccuracy: true, timeout }
    );
  });
}
