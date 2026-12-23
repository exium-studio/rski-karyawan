import {
  Badge,
  Button,
  HStack,
  StackProps,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useLightDarkColor } from "../../constant/colors";
import backOnClose from "../../lib/backOnClose";
import formatDate from "../../lib/formatDate";
import req from "../../lib/req";
import timeSince from "../../lib/timeSince";
import CContainer from "../independent/wrapper/CContainer";
import CustomDrawer from "../independent/wrapper/CustomDrawer";
import DrawerHeader from "./DrawerHeader";
import SafeHtml from "./safe-html";

interface Props extends StackProps {
  data: any;
}

export default function PengumumanItem({ data, ...props }: Props) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  // SX
  const lightDarkColor = useLightDarkColor();

  const [dibaca, setDibaca] = useState<boolean>(!!data.is_read);
  useEffect(() => {
    setDibaca(!!data.is_read);
  }, [data.is_read]);

  useEffect(() => {
    if (isOpen && !dibaca) {
      setDibaca(true);
      req.post(`/api/pengumuman/${data.id}/baca`).catch((e) => {
        console.log(e);
      });
    }
  }, [isOpen, dibaca, data.id]);

  return (
    <>
      <CContainer
        cursor={"pointer"}
        className={"clicky"}
        gap={1}
        borderRadius={12}
        p={4}
        bg={lightDarkColor}
        onClick={onOpen}
        {...props}
      >
        <HStack align={"start"} justify={"space-between"}>
          <Text fontSize={16} fontWeight={dibaca ? 450 : 600}>
            {data.judul}
          </Text>
          {!dibaca && (
            <Badge colorScheme="red" borderRadius={"full"} flexShrink={0}>
              Baru
            </Badge>
          )}
        </HStack>
        {/* <Text noOfLines={props.noOfLines || 2}>{data.konten}</Text> */}
        <HStack mt={"auto"} pt={2} justify={"space-between"}>
          <Text fontSize={12} opacity={0.4}>
            {timeSince(data.created_at)}
          </Text>
          <Text fontSize={12} opacity={0.4}>
            berakhir {formatDate(data.tgl_berakhir, "short")}
          </Text>
        </HStack>
      </CContainer>

      <CustomDrawer
        id={`pengumuman-detail-${data.id}`}
        isOpen={isOpen}
        onOpen={onOpen}
        onClose={onClose}
        header={<DrawerHeader title="Detail Pengumuman" />}
        footer={
          <>
            <Button className="btn-solid clicky" onClick={backOnClose}>
              Mengerti
            </Button>
          </>
        }
      >
        <CContainer px={6} gap={1}>
          <Text fontWeight={550} fontSize={16}>
            {data.judul}
          </Text>

          <CContainer>
            <SafeHtml html={data.konten} />
          </CContainer>

          <HStack mt={"auto"} pt={2} justify={"space-between"}>
            <Text fontSize={12} opacity={0.4}>
              {timeSince(data.created_at)}
            </Text>
            <Text fontSize={12} opacity={0.4}>
              berakhir {formatDate(data.tgl_berakhir, "short")}
            </Text>
          </HStack>
        </CContainer>
      </CustomDrawer>
    </>
  );
}
