import { Button, HStack, Icon, Text, useToast } from "@chakra-ui/react";
import { RiNotification3Line } from "@remixicon/react";
import { useEffect, useState } from "react";
import { useLightDarkColor } from "../../constant/colors";
import { daftarkanPush, izinPush, pushDidukung } from "../../lib/push";

export default function AktifkanNotifikasi() {
  const [izin, setIzin] = useState(izinPush());
  const [loading, setLoading] = useState<boolean>(false);
  const toast = useToast();
  const lightDarkColor = useLightDarkColor();

  // Token FCM bisa berganti, jadi daftarkan ulang setiap aplikasi dibuka
  useEffect(() => {
    if (izinPush() === "granted") {
      daftarkanPush().catch((e) => console.error("Push gagal didaftarkan", e));
    }
  }, []);

  if (!pushDidukung() || izin !== "default") return null;

  function aktifkan() {
    setLoading(true);
    daftarkanPush()
      .then((berhasil) => {
        toast({
          status: berhasil ? "success" : "warning",
          title: berhasil
            ? "Notifikasi HP aktif"
            : "Izin notifikasi belum diberikan",
          position: "top",
          isClosable: true,
        });
      })
      .catch((e) => {
        console.error(e);
        toast({
          status: "error",
          title: "Notifikasi gagal diaktifkan, silahkan coba lagi nanti",
          position: "top",
          isClosable: true,
        });
      })
      .finally(() => {
        setLoading(false);
        setIzin(izinPush());
      });
  }

  return (
    <HStack mx={5} p={4} gap={3} borderRadius={12} bg={lightDarkColor}>
      <Icon as={RiNotification3Line} fontSize={24} color={"p.500"} />
      <Text flex={1} fontSize={14}>
        Aktifkan notifikasi agar pengumuman langsung muncul di HP Anda
      </Text>
      <Button
        size={"sm"}
        colorScheme="ap"
        className="btn-ap clicky"
        onClick={aktifkan}
        isLoading={loading}
      >
        Aktifkan
      </Button>
    </HStack>
  );
}
