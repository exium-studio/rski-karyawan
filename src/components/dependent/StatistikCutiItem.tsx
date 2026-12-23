import {
  Badge,
  Button,
  HStack,
  Icon,
  StackProps,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { RemixiconComponentType } from "@remixicon/react";
import chartColors from "../../constant/chartColors";
import { useLightDarkColor } from "../../constant/colors";
import backOnClose from "../../lib/backOnClose";
import CContainer from "../independent/wrapper/CContainer";
import CustomDrawer from "../independent/wrapper/CustomDrawer";
import DrawerHeader from "./DrawerHeader";

interface Props extends StackProps {
  index?: number;
  data: any;
  icon: RemixiconComponentType;
}

export default function StatistikCutiItem({
  data,
  icon,
  index,
  ...props
}: Props) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  // SX
  const lightDarkColor = useLightDarkColor();

  // MySQL bisa mengirim "1", 1, atau true
  const isUnlimited = !!Number(data?.tipecuti?.is_unlimited);

  return (
    <>
      <CContainer
        p={4}
        borderRadius={12}
        bg={lightDarkColor}
        minH={"100px"}
        cursor={"pointer"}
        className="clicky"
        onClick={onOpen}
        justify={"center"}
        {...props}
      >
        <Icon
          as={icon}
          mb={2}
          color={`${chartColors[(index as number) % chartColors.length]}`}
        />

        <Text fontWeight={500} mb={2} noOfLines={1}>
          {data.nama}
        </Text>

        <HStack align={"end"} gap={1}>
          <Text fontSize={24} lineHeight={1} fontWeight={600} mt={"auto"}>
            {isUnlimited ? data.used_kuota : data.sisa_kuota}
          </Text>
          <Text lineHeight={1.4} opacity={0.4} fontSize={12}>
            {isUnlimited ? "hari terpakai" : `sisa dari ${data.kuota} hari`}
          </Text>
        </HStack>
      </CContainer>

      <CustomDrawer
        id="detail-statistik-cuti"
        name={data.nama}
        isOpen={isOpen}
        onOpen={onOpen}
        onClose={onClose}
        header={<DrawerHeader title={`${data.nama}`} />}
        footer={
          <Button onClick={backOnClose} className="btn-solid clicky">
            Mengerti
          </Button>
        }
      >
        <CContainer px={6}>
          <HStack>
            {data.is_need_requirement && (
              <Badge
                w={"fit-content"}
                borderRadius={"full"}
                mb={2}
                colorScheme="ap"
              >
                Perlu Syarat
              </Badge>
            )}

            {data.cuti_administratif && (
              <Badge
                w={"fit-content"}
                borderRadius={"full"}
                mb={2}
                colorScheme="ap"
              >
                Dihitung Masuk
              </Badge>
            )}
          </HStack>

          <Text opacity={0.4} mb={4}>
            {data.keterangan}
          </Text>

          <HStack align={"end"} my={2}>
            <Icon
              as={icon}
              color={`${chartColors[(index as number) % chartColors.length]}`}
              fontSize={52}
            />

            <HStack align={"end"} gap={1}>
              <Text fontSize={52} lineHeight={1} fontWeight={600} mt={"auto"}>
                {data.used_kuota}
              </Text>

              <Text fontSize={16} opacity={0.4}>
                {isUnlimited
                  ? "hari terpakai"
                  : `dari ${data.kuota} hari terpakai, sisa ${data.sisa_kuota} hari`}
              </Text>
            </HStack>

            {/* <Text ml={"auto"} fontWeight={500}>
              Terpakai
            </Text> */}
          </HStack>
        </CContainer>
      </CustomDrawer>
    </>
  );
}
