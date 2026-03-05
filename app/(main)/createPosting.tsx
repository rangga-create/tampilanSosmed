"use client";
import {
  Box,
  Button,
  VStack,
  HStack,
  Text,
  Spinner,
  Image,
  Textarea,
  Flex,
  Portal,
  IconButton,
} from "@chakra-ui/react";
import { Image as ImageIcon, X, Globe, Trash2 } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRef } from "react";
import { useCreatePost } from "./post/post.service";
import { useUpload } from "@/hook/useUpload";

export function CreatePostModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { upload, isUploading } = useUpload();
  const mutation = useCreatePost();
  const formik = useFormik({
    initialValues: {
      content: "",
      medias: [] as { url: string; type: "image" | "video" }[],
    },
    validationSchema: Yup.object({
      content: Yup.string().required("Konten tidak boleh kosong"),
    }),
    onSubmit: (values) => {
      // Di sini panggil hook create post Anda nantinya
      console.log("Payload siap kirim ke Backend:", values);

      mutation.mutate(values, {
        onSuccess: () => {
          onClose(); // Tutup modal hanya jika berhasil
          formik.resetForm();
        },
      });
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // 1. Upload file ke Cloudinary/Server via Hook
      const url = await upload(file);

      // 2. Simpan URL hasil upload ke state Formik
      const newMedia = {
        url: url,
        type: file.type.startsWith("video") ? "video" : ("image" as const),
      };

      formik.setFieldValue("medias", [...formik.values.medias, newMedia]);

      // Reset input file agar bisa pilih file yang sama lagi jika perlu
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error("Gagal upload:", err);
    }
  };

  const removeMedia = (index: number) => {
    const updated = formik.values.medias.filter((_, i) => i !== index);
    formik.setFieldValue("medias", updated);
  };
  if (!isOpen) return null;

  return (
    <Portal>
      {/* Overlay Gelap */}
      <Box
        position="fixed"
        inset={0}
        bg="blackAlpha.600"
        zIndex={2000}
        display="flex"
        alignItems="center"
        justifyContent="center"
        onClick={onClose}
      >
        {/* Konten Modal */}
        <Box
          bg="white"
          w="full"
          maxW="lg"
          borderRadius="2xl"
          shadow="2xl"
          onClick={(e) => e.stopPropagation()} // Agar tidak close saat klik dalam kotak
        >
          {/* Header Modal */}
          <Flex
            justify="space-between"
            align="center"
            p={4}
            borderBottom="1px solid"
            borderColor="blue.50"
          >
            <IconButton variant="ghost" onClick={onClose} color="blue.900">
              <X size={20} />
            </IconButton>
            <Text fontWeight="black" color="blue.900">
              Buat Postingan Baru
            </Text>
            <Box w="40px" /> {/* Spacer untuk keseimbangan */}
          </Flex>

          {/* Body Modal */}
          <VStack p={5} align="stretch" gap={4}>
            <HStack gap={3}>
              <Box w="45px" h="45px" bg="blue.600" borderRadius="full" />
              <VStack align="start" gap={0}>
                <Text fontWeight="bold" color="blue.900">
                  Ahmad Zaki
                </Text>
                <HStack gap={1} color="blue.600">
                  <Globe size={12} />
                  <Text fontSize="xs" fontWeight="bold">
                    Publik
                  </Text>
                </HStack>
              </VStack>
            </HStack>

            <Textarea
              name="content"
              placeholder="Apa yang Anda pikirkan?"
              size="lg"
              minH="150px"
              fontSize="xl"
              value={formik.values.content}
              onChange={formik.handleChange}
              color="blue.900"
              fontWeight="medium"
              _placeholder={{ color: "blue.200" }}
              resize="none"
              autoFocus
            />

            {/* Media Preview Placeholder (Opsional) */}
            {/* Hidden Input */}
            <input
              type="file"
              hidden
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,video/*"
            />

            {/* Preview */}
            {formik.values.medias.length > 0 && (
              <HStack overflowX="auto" py={2} gap={3}>
                {formik.values.medias.map((media, index) => (
                  <Box
                    key={index}
                    position="relative"
                    minW="100px"
                    h="100px"
                    borderRadius="lg"
                    overflow="hidden"
                  >
                    <Image
                      src={media.url}
                      w="full"
                      h="full"
                      objectFit="cover"
                      alt="media"
                    />

                    <IconButton
                      aria-label="Remove"
                      size="xs"
                      colorPalette="red"
                      position="absolute"
                      top={1}
                      right={1}
                      onClick={() => {
                        const updated = formik.values.medias.filter(
                          (_, i) => i !== index,
                        );
                        formik.setFieldValue("medias", updated);
                      }}
                    >
                      <Trash2 size={12} />
                    </IconButton>
                  </Box>
                ))}
              </HStack>
            )}

            {/* Upload Trigger */}
            <Box
              border="2px dashed"
              borderColor="blue.100"
              borderRadius="xl"
              p={6}
              textAlign="center"
              cursor={isUploading ? "not-allowed" : "pointer"}
              _hover={!isUploading ? { bg: "blue.50" } : {}}
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              <VStack gap={1}>
                {isUploading ? (
                  <Spinner color="blue.500" />
                ) : (
                  <ImageIcon size={24} color="#2563eb" />
                )}
                <Text fontSize="xs" color="blue.800" fontWeight="bold">
                  {isUploading ? "Sedang Mengunggah..." : "Tambah Foto/Video"}
                </Text>
              </VStack>
            </Box>
          </VStack>

          {/* Footer Modal */}
          <Flex p={4} borderTop="1px solid" borderColor="blue.50" justify="end">
            <Button
              bg="blue.600"
              color="white"
              px={8}
              borderRadius="full"
              fontWeight="bold"
              loading={mutation.isPending}
              onClick={() => formik.handleSubmit()}
              disabled={!formik.values.content || mutation.isPending}
            >
              Kirim Postingan
            </Button>
          </Flex>
        </Box>
      </Box>
    </Portal>
  );
}
