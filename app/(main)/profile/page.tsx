"use client";

import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Button,
  Flex,
  Image,
  Skeleton,
  SkeletonCircle,
  Center,
} from "@chakra-ui/react";
import {
  Heart,
  MessageCircle,
  MapPin,
  Calendar,
  Link as LinkIcon,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useProfile } from "./profile.service";
import { useMemo } from "react";

// Dummy user posts
const USER_POSTS = [
  {
    id: 1,
    content:
      "Alhamdulillah, progress backend project sudah mencapai 80%. Tinggal integrasi Socket.io untuk fitur chat real-time. #SMKMQ #NestJS",
    likes: 24,
    comments: 5,
    date: "Kemarin",
  },
  {
    id: 2,
    content:
      "Sedang mencoba styling Chakra UI v3 di Next.js 15. Tantangannya ada di pemahaman sistem composition-nya, tapi hasilnya memuaskan!",
    likes: 18,
    comments: 2,
    date: "3 hari yang lalu",
  },
];

// Placeholder skeletons
function ProfileHeaderSkeleton() {
  return (
    <Box
      bg="white"
      borderRadius="2xl"
      shadow="sm"
      overflow="hidden"
      border="1px solid"
      borderColor="gray.200"
    >
      <Box h="200px" bg="blue.500" />
      <Box px={6} pb={6}>
        <Flex justify="space-between" align="end" mt="-55px">
          <SkeletonCircle size="110px" borderWidth="5px" borderColor="white" />
          <Skeleton height="40px" width="120px" borderRadius="full" />
        </Flex>
        <VStack align="start" gap={2} mt={4}>
          <Skeleton height="32px" width="200px" />
          <Skeleton height="20px" width="120px" />
        </VStack>
        <Skeleton height="60px" mt={4} width="100%" />
        <VStack gap={2} mt={4}>
          <Skeleton height="16px" width="80%" />
          <Skeleton height="16px" width="75%" />
          <Skeleton height="16px" width="70%" />
        </VStack>
        <HStack gap={8} mt={6}>
          <Skeleton height="20px" width="60px" />
          <Skeleton height="20px" width="60px" />
        </HStack>
      </Box>
    </Box>
  );
}

// Error state
function ErrorState() {
  return (
    <Center>
      <VStack gap={4} align="center" py={12}>
        <AlertCircle size={48} color="red" />
        <Heading size="md" color="gray.700">
          Gagal Memuat Profil
        </Heading>
        <Text color="gray.600">Silakan refresh halaman untuk mencoba lagi</Text>
      </VStack>
    </Center>
  );
}

function PostSkeleton() {
  return (
    <>
      {[1, 2].map((i) => (
        <Box
          key={i}
          bg="white"
          p={6}
          borderRadius="xl"
          borderWidth="1px"
          borderColor="gray.200"
        >
          <HStack gap={3} mb={4}>
            <SkeletonCircle size="40px" />
            <VStack align="start" gap={1} flex={1}>
              <Skeleton height="16px" width="120px" />
              <Skeleton height="12px" width="80px" />
            </VStack>
          </HStack>
          <VStack gap={2} mb={4}>
            <Skeleton height="16px" width="100%" />
            <Skeleton height="16px" width="95%" />
            <Skeleton height="16px" width="90%" />
          </VStack>
          <HStack gap={6} pt={4} borderTop="1px solid" borderColor="gray.100">
            <Skeleton height="16px" width="60px" />
            <Skeleton height="16px" width="60px" />
          </HStack>
        </Box>
      ))}
    </>
  );
}

function ProfilePage() {
  const router = useRouter();
  const { data: profileData, isLoading, isError } = useProfile();
  const user = useMemo(() => profileData?.data, [profileData]);

  // Format joined date
  const joinedDate = useMemo(() => {
    if (!user?.createdAt) return "Januari 2026";
    return new Date(user.createdAt).toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
  }, [user?.createdAt]);

  if (isError) return <ErrorState />;

  return (
    <VStack flex={1} gap={6} align="stretch">
      {/* PROFILE HEADER */}
      {isLoading ? (
        <ProfileHeaderSkeleton />
      ) : (
        <Box
          bg="white"
          borderRadius="2xl"
          shadow="sm"
          overflow="hidden"
          border="1px solid"
          borderColor="gray.200"
        >
          {/* Sampul */}
          <Box
            position="relative"
            h="200px"
            w="full"
            overflow="hidden"
            borderTopRadius="2xl"
          >
            {user?.sampul ? (
              <Image
                src={user.sampul}
                alt="Cover Photo"
                w="full"
                h="full"
                objectFit="cover"
              />
            ) : (
              <Box bg="blue.500" w="full" h="full" />
            )}
          </Box>

          {/* Avatar */}
          <Box
            position="absolute"
            top={145} // 200px sampul - 55px offset avatar
            left={322}
            w="110px"
            h="110px"
            borderRadius="full"
            border="5px solid white"
            overflow="hidden"
            shadow="md"
          >
            {user?.avatar ? (
              <Image
                src={user.avatar}
                alt={user.name || "Avatar"}
                w="110px"
                h="110px"
                objectFit="cover"
                borderRadius="full"
              />
            ) : (
              <Box w="full" h="full" bg="blue.200" />
            )}
          </Box>

          {/* Konten profil */}
          <Box px={6} pb={6} pt={8}>
            <Flex justify="space-between" align="center" mt={8}>
              <Box /> {/* spacer */}
              <Button
                onClick={() => router.push("/profile/edit")}
                borderRadius="full"
                px={6}
                colorScheme="blue"
              >
                Edit Profil
              </Button>
            </Flex>

            <VStack align="start" gap={1} mt={4} ml={0}>
              <Heading size="xl" fontWeight="black" color="black">
                {user?.name || "User"}
              </Heading>
              <Text color="gray.500" fontSize="md">
                @{user?.username || "username"}
              </Text>
            </VStack>

            <Text mt={4} color="gray.700" fontSize="md" lineHeight="1.6">
              {user?.bio ||
                "Fullstack Developer | Student at SMK Madinatul Quran. Passionately building the future with NestJS and Next.js. 🚀"}
            </Text>

            <HStack
              gap={6}
              mt={4}
              color="gray.500"
              fontSize="sm"
              flexWrap="wrap"
            >
              <HStack gap={1}>
                <MapPin size={16} />
                <Text>{user?.location || "Jonggol, Indonesia"}</Text>
              </HStack>
              <HStack gap={1}>
                <LinkIcon size={16} />
                <Text
                  color="blue.600"
                  cursor="pointer"
                  _hover={{ textDecoration: "underline" }}
                >
                  github.com/{user?.username || "username"}
                </Text>
              </HStack>
              <HStack gap={1}>
                <Calendar size={16} />
                <Text>Bergabung {joinedDate}</Text>
              </HStack>
            </HStack>

            <HStack gap={8} mt={6}>
              <HStack gap={1}>
                <Text fontWeight="bold" fontSize="lg">
                  128
                </Text>
                <Text color="gray.500" fontSize="sm">
                  Mengikuti
                </Text>
              </HStack>
              <HStack gap={1}>
                <Text fontWeight="bold" fontSize="lg">
                  1,024
                </Text>
                <Text color="gray.500" fontSize="sm">
                  Pengikut
                </Text>
              </HStack>
            </HStack>
          </Box>
        </Box>
      )}

      {/* USER POSTS */}
      <VStack gap={4} align="stretch">
        {isLoading ? (
          <PostSkeleton />
        ) : (
          USER_POSTS.map((post) => (
            <Box
              key={post.id}
              bg="white"
              p={6}
              borderRadius="xl"
              borderWidth="1px"
              borderColor="gray.200"
            >
              <HStack gap={3} mb={4}>
                <Box w="40px" h="40px" borderRadius="full" overflow="hidden">
                  {user?.avatar ? (
                    <Image
                      src={user.avatar}
                      alt={user.name || "Avatar"}
                      w="40px"
                      h="40px"
                      objectFit="cover"
                      borderRadius="full"
                    />
                  ) : (
                    <Box w="full" h="full" bg="blue.100" />
                  )}
                </Box>
                <VStack align="start" gap={0}>
                  <Text fontWeight="bold" fontSize="sm">
                    {user?.name || "User"}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {post.date}
                  </Text>
                </VStack>
              </HStack>
              <Text fontSize="md" color="gray.800" mb={4} lineHeight="1.6">
                {post.content}
              </Text>
              <HStack
                gap={6}
                borderTop="1px solid"
                borderColor="gray.100"
                pt={4}
              >
                <HStack
                  gap={2}
                  color="gray.600"
                  cursor="pointer"
                  _hover={{ color: "red.500" }}
                >
                  <Heart size={20} />
                  <Text fontSize="sm">{post.likes}</Text>
                </HStack>
                <HStack
                  gap={2}
                  color="gray.600"
                  cursor="pointer"
                  _hover={{ color: "blue.500" }}
                >
                  <MessageCircle size={20} />
                  <Text fontSize="sm">{post.comments}</Text>
                </HStack>
              </HStack>
            </Box>
          ))
        )}
      </VStack>
    </VStack>
  );
}

export default ProfilePage;
