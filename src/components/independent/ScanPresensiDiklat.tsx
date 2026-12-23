import {
  Alert,
  AlertDescription,
  AlertIcon,
  Button,
  Icon,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { RiQrScan2Line } from "@remixicon/react";
import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";
import DisclosureHeader from "../dependent/DisclosureHeader";
import useBackOnClose from "../../hooks/useBackOnClose";
import backOnClose from "../../lib/backOnClose";
import getLocation from "../../lib/getLocation";
import req from "../../lib/req";
import ComponentSpinner from "./ComponentSpinner";
import CContainer from "./wrapper/CContainer";

const JEDA_PINDAI_MS = 200;
const LEBAR_MAKS = 640;

type Hasil = { status: "success" | "error"; pesan: string };

/** Lokasi hanya pelengkap, jadi presensi tetap dikirim bila lokasi tidak didapat. */
async function lokasiSingkat() {
  try {
    return await getLocation(5000);
  } catch {
    return {};
  }
}

export default function ScanPresensiDiklat() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  useBackOnClose("scan-presensi-diklat", isOpen, onOpen, onClose);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [kode, setKode] = useState<string | undefined>(undefined);
  const [hasil, setHasil] = useState<Hasil | undefined>(undefined);

  const memindai = isOpen && !kode && !hasil;

  useEffect(() => {
    if (!isOpen) {
      setKode(undefined);
      setHasil(undefined);
    }
  }, [isOpen]);

  // Kamera hanya menyala selama memindai
  useEffect(() => {
    if (!memindai) return;

    let aktif = true;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const pindai = () => {
      if (!aktif) return;
      const video = videoRef.current;
      if (video && ctx && video.videoWidth > 0) {
        const skala = Math.min(1, LEBAR_MAKS / video.videoWidth);
        canvas.width = Math.floor(video.videoWidth * skala);
        canvas.height = Math.floor(video.videoHeight * skala);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const gambar = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qr = jsQR(gambar.data, gambar.width, gambar.height, {
          inversionAttempts: "dontInvert",
        });
        if (qr?.data) {
          setKode(qr.data);
          return;
        }
      }
      timer = setTimeout(pindai, JEDA_PINDAI_MS);
    };

    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "environment" },
        });
        if (!aktif) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
        pindai();
      } catch (e) {
        console.error(e);
        if (aktif) {
          setHasil({
            status: "error",
            pesan:
              "Kamera tidak bisa dibuka. Izinkan akses kamera pada pengaturan browser, lalu coba lagi.",
          });
        }
      }
    })();

    return () => {
      aktif = false;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [memindai]);

  useEffect(() => {
    if (!kode) return;

    let aktif = true;
    lokasiSingkat()
      .then((lokasi) => req.post(`/api/presensi-diklat`, { kode, ...lokasi }))
      .then((r) => {
        if (aktif) setHasil({ status: "success", pesan: r.data.message });
      })
      .catch((e) => {
        console.log(e);
        const pesan = e?.response?.data?.message;
        if (aktif) {
          setHasil({
            status: "error",
            pesan:
              typeof pesan === "string"
                ? pesan
                : "Terjadi kendala, silahkan periksa jaringan atau hubungi SIM RS",
          });
        }
      });

    return () => {
      aktif = false;
    };
  }, [kode]);

  return (
    <>
      <Button
        flexShrink={0}
        colorScheme="ap"
        className="btn-ap clicky"
        size={"lg"}
        leftIcon={<Icon as={RiQrScan2Line} />}
        onClick={onOpen}
      >
        Scan QR Presensi Diklat
      </Button>

      <Modal isOpen={isOpen} onClose={backOnClose} size={"full"}>
        <ModalOverlay />
        <ModalContent m={0} borderRadius={0}>
          <ModalHeader>
            <DisclosureHeader title="Presensi Diklat" />
          </ModalHeader>

          <ModalBody>
            <CContainer gap={4} align={"center"}>
              {memindai && (
                <>
                  <Text textAlign={"center"}>
                    Arahkan kamera ke QR di layar panitia. Pindai sekali saat
                    masuk dan sekali lagi saat pulang.
                  </Text>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    style={{
                      width: "100%",
                      maxWidth: 480,
                      borderRadius: 12,
                      background: "#000",
                    }}
                  />
                </>
              )}

              {kode && !hasil && (
                <>
                  <ComponentSpinner minH={"200px"} />
                  <Text>Mencatat presensi...</Text>
                </>
              )}

              {hasil && (
                <Alert status={hasil.status} borderRadius={8}>
                  <AlertIcon />
                  <AlertDescription>{hasil.pesan}</AlertDescription>
                </Alert>
              )}
            </CContainer>
          </ModalBody>

          <ModalFooter>
            <CContainer gap={2}>
              {hasil?.status === "error" && (
                <Button
                  colorScheme="ap"
                  className="btn-ap clicky"
                  onClick={() => {
                    setKode(undefined);
                    setHasil(undefined);
                  }}
                >
                  Pindai Ulang
                </Button>
              )}
              <Button className="btn-solid clicky" onClick={backOnClose}>
                {hasil?.status === "success" ? "Selesai" : "Tutup"}
              </Button>
            </CContainer>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
