"use client";
import dynamic from "next/dynamic";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Input,
  Textarea,
  Button,
  Flex,
  Circle,
  useDisclosure,
  Spinner,
  Image,
} from "@chakra-ui/react";
import { Camera, ArrowLeft, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFormik, FormikProvider, Form } from "formik";
import { ChangePassword } from "./changePassword";
import * as Yup from "yup";
import { useProfile, useUpdateProfile } from "../profile.service";
import { ProfileEditPayload } from "../profile.interface";
import { useUpload } from "@/hook/useUpload";
import LocationSearch from "@/components/ui/LocationSearch";
import { useRef } from "react";

const ProfileSchema = Yup.object().shape({
  name: Yup.string().required("Nama wajib diisi"),
  username: Yup.string()
    .min(3, "Minimal 3 karakter")
    .required("Username wajib diisi"),
  bio: Yup.string().max(250, "Bio maksimal 250 karakter"),
  location: Yup.string().nullable(),
});

function EditProfilePage() {
  const router = useRouter();
  const passwordChange = useDisclosure();
  const { upload: uploadAvatar, isUploading: loadingAvatar } = useUpload();
  const { upload: uploadSampul, isUploading: loadingSampul } = useUpload();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const sampulInputRef = useRef<HTMLInputElement>(null);
  const { data: profileData, isLoading } = useProfile();
  const mutation = useUpdateProfile();

  const formik = useFormik({
    initialValues: {
      name: profileData?.data?.name || "",
      username: profileData?.data?.username || "",
      bio: profileData?.data?.bio || "",
      location: profileData?.data?.location || "",
      avatar: profileData?.data?.avatar || "",
      sampul: profileData?.data?.sampul || "",
      // website: profileData?.data?.website || "",
    },
    enableReinitialize: true,
    validationSchema: ProfileSchema,
    onSubmit: (values: ProfileEditPayload) => {
      mutation.mutate(values);
    },
  });

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "avatar" | "sampul"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url =
        field === "avatar" ? await uploadAvatar(file) : await uploadSampul(file);
      formik.setFieldValue(field, url);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (isLoading) return <Text p={10}>Memuat data profil...</Text>;

  return (
    <FormikProvider value={formik}>
      <Form style={{ width: "100%" }}>
        {/* File Inputs */}
        <input
          type="file"
          hidden
          ref={avatarInputRef}
          accept="image/*"
          onChange={(e) => handleFileChange(e, "avatar")}
        />
        <input
          type="file"
          hidden
          ref={sampulInputRef}
          accept="image/*"
          onChange={(e) => handleFileChange(e, "sampul")}
        />

        <VStack flex={1} gap={6} align="stretch">
          {/* Header */}
          <HStack justify="space-between" mb={2}>
            <HStack gap={4}>
              <IconButton
                variant="ghost"
                onClick={() => router.back()}
                color="blue.900"
              >
                <ArrowLeft size={24} />
              </IconButton>
              <Heading size="md" color="blue.900">
                Edit Profil
              </Heading>
            </HStack>
            <Button
              type="submit"
              colorScheme="blue"
              size="sm"
              borderRadius="full"
              px={6}
            >
              Simpan Perubahan
            </Button>
          </HStack>

          {/* Cover Photo */}
          <Box
            bg="white"
            borderRadius="2xl"
            shadow="sm"
            border="1px solid"
            borderColor="blue.50"
            overflow="hidden"
          >
            <Box
              h="180px"
              bg="blue.500"
              position="relative"
              onClick={() => sampulInputRef.current?.click()}
              cursor="pointer"
              overflow="hidden"
            >
              {formik.values.sampul && (
                <Image
                  src={formik.values.sampul}
                  alt="Sampul"
                  w="full"
                  h="full"
                  objectFit="cover"
                />
              )}

              <Box
                position="absolute"
                top={0}
                left={0}
                w="full"
                h="full"
                bg="blackAlpha.400"
                display="flex"
                alignItems="center"
                justifyContent="center"
                _hover={{ bg: "blackAlpha.600" }}
                transition="0.3s"
              >
                <VStack gap={1} color="white">
                  {loadingSampul ? (
                    <Spinner size="md" />
                  ) : (
                    <>
                      <Camera size={28} />
                      <Text fontSize="xs" fontWeight="bold">
                        Ubah Foto Sampul
                      </Text>
                    </>
                  )}
                </VStack>
              </Box>
            </Box>

            {/* Avatar & Form Fields */}
            <Box px={8} pb={8}>
              <Flex justify="start" mt="-60px" mb={8}>
                <Box position="relative">
                  <Circle
                    size="120px"
                    bg="blue.100"
                    border="6px solid white"
                    overflow="hidden"
                    shadow="lg"
                  >
                    <Image
                      src={formik.values.avatar || "/default-avatar.png"}
                      alt="Avatar"
                      w="full"
                      h="full"
                      objectFit="cover"
                    />
                  </Circle>
                  <Circle
                    position="absolute"
                    bottom="5px"
                    right="5px"
                    size="35px"
                    bg="blue.600"
                    color="white"
                    border="3px solid white"
                    cursor="pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      avatarInputRef.current?.click();
                    }}
                  >
                    {loadingAvatar ? (
                      <Spinner size="xs" />
                    ) : (
                      <Camera size={16} />
                    )}
                  </Circle>
                </Box>
              </Flex>

              <VStack gap={6} align="stretch">
                <HStack gap={6} align="start">
                  <VStack align="start" flex={1} gap={1}>
                    <Text fontWeight="bold" color="blue.900" fontSize="sm">
                      Nama Lengkap
                    </Text>
                    <Input
                      name="name"
                      value={formik.values.name}
                      onChange={formik.handleChange}
                      size="lg"
                      bg="blue.50/30"
                      borderColor="blue.100"
                      color="blue.900"
                      fontWeight="medium"
                      _focus={{ bg: "white", borderColor: "blue.500" }}
                    />
                  </VStack>
                  <VStack align="start" flex={1} gap={1}>
                    <Text fontWeight="bold" color="blue.900" fontSize="sm">
                      Username
                    </Text>
                    <Input
                      name="username"
                      value={formik.values.username}
                      onChange={formik.handleChange}
                      size="lg"
                      bg="blue.50/30"
                      borderColor="blue.100"
                      color="blue.900"
                      fontWeight="medium"
                      _focus={{ bg: "white", borderColor: "blue.500" }}
                    />
                  </VStack>
                </HStack>

                <VStack align="start" gap={1}>
                  <Text fontWeight="bold" color="blue.900" fontSize="sm">
                    Bio
                  </Text>
                  <Textarea
                    name="bio"
                    value={formik.values.bio}
                    onChange={formik.handleChange}
                    size="lg"
                    bg="blue.50/30"
                    borderColor="blue.100"
                    color="blue.900"
                    fontWeight="medium"
                    minH="120px"
                    _focus={{ bg: "white", borderColor: "blue.500" }}
                  />
                  <Text fontSize="xs" color="blue.400" fontWeight="bold">
                    Tuliskan sesuatu yang menarik tentang diri Anda.
                  </Text>
                </VStack>

                <VStack align="start" gap={1}>
                  <Text fontWeight="bold" color="blue.900" fontSize="sm">             
                  </Text>
                  <LocationSearch formik={formik} />
                </VStack>

                <VStack align="start" gap={1}>
                  <Text fontWeight="bold" color="blue.900" fontSize="sm">
                    Website (URL)
                  </Text>
                  <Input
                    name="website"
                    // value={formik.values.website}
                    onChange={formik.handleChange}
                    size="lg"
                    bg="blue.50/30"
                    borderColor="blue.100"
                    color="blue.900"
                    fontWeight="medium"
                    _focus={{ bg: "white", borderColor: "blue.500" }}
                  />
                </VStack>
              </VStack>
            </Box>
          </Box>

          {/* Privasi & Keamanan */}
          <Box
            bg="white"
            p={6}
            borderRadius="2xl"
            border="1px solid"
            borderColor="red.100"
          >
            <Heading
              size="xs"
              color="red.600"
              mb={4}
              display="flex"
              alignItems="center"
              gap={2}
            >
              <Lock size={16} /> Privasi & Keamanan
            </Heading>
            <HStack justify="space-between">
              <VStack align="start" gap={0}>
                <Text fontWeight="bold" color="blue.900" fontSize="sm">
                  Ubah Kata Sandi
                </Text>
                <Text fontSize="xs" color="blue.400" fontWeight="bold">
                  Amankan akun Anda dengan sandi yang kuat
                </Text>
              </VStack>
              <Button
                size="sm"
                colorScheme="red"
                onClick={passwordChange.onOpen}
                disabled={!profileData?.data?.hasPassword}
              >
                Ubah Sandi
              </Button>
              {!profileData?.data?.hasPassword && (
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Tidak tersedia untuk akun Google
                </Text>
              )}
            </HStack>
          </Box>
        </VStack>
      </Form>
      {/* modal change password */}
      <ChangePassword
        isOpen={passwordChange.open}
        onClose={passwordChange.onClose}
      />
    </FormikProvider>
  );
}

// Komponen IconButton manual
const IconButton = ({ children, ...props }: any) => (
  <Button p={2} minW="auto" {...props}>
    {children}
  </Button>
);

export default dynamic(() => Promise.resolve(EditProfilePage), { ssr: false });
