async function getCurrentAddress(
  latitude: number,
  longitude: number
): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=id`;
    // Alamat hanya keterangan. Layanan peta yang lambat tidak boleh menahan presensi.
    const batas = new AbortController();
    const timer = setTimeout(() => batas.abort(), 5000);
    const response = await fetch(url, { signal: batas.signal }).finally(() =>
      clearTimeout(timer)
    );
    const data = await response.json();
    // console.log(data);

    // Ambil alamat dari respons
    const address = data.display_name || "Alamat tidak ditemukan";
    // console.log(address);
    // const address =
    //   `${data.address.village}, ${data.address.city}, ${data.address.state}` ||
    //   "Alamat tidak ditemukan";

    return address;
  } catch (error) {
    console.error("Error:", error);
    return "Terjadi kesalahan saat mendapatkan alamat";
  }
}

export default getCurrentAddress;
