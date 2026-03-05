"use client";
import dynamic from "next/dynamic";
import {
  Box,
  Button,
  Input,
  VStack,
  HStack,
  Text,
  Heading,
  Container,
  Flex,
  Center,
  Field,
} from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, RefreshCcw, Lock, Eye, EyeOff } from "lucide-react";
import { useState, useRef } from "react";
import { maskEmail } from "@/app/utils/email-masking";
import { useVerifyOtp, useResetPassword } from "./forgot-password.service";

type ResetPasswordStep = "otp" | "newPassword" | "success";

function ResetPasswordOTPPage({ email }: { email: string }) {
  const router = useRouter();
  const [step, setStep] = useState<ResetPasswordStep>("otp");
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const inputRefs = useRef<HTMLInputElement[]>([]);

  const verifyOtpMutation = useVerifyOtp();
  const resetPasswordMutation = useResetPassword();

  // Logika untuk berpindah input OTP secara otomatis
  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Pindah ke kolom berikutnya jika terisi
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Logika untuk tombol backspace (hapus dan mundur)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && index > 0 && otp[index] === "") {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerifyOtp = () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      return;
    }

    verifyOtpMutation.mutate(
      { email, otp: otpCode },
      {
        onSuccess: () => {
          setStep("newPassword");
        },
      }
    );
  };

  const handleResetPassword = () => {
    if (!newPassword || !confirmPassword) {
      return;
    }

    if (newPassword !== confirmPassword) {
      return;
    }

    resetPasswordMutation.mutate(
      { password: newPassword },
      {
        onSuccess: () => {
          setStep("success");
          setTimeout(() => {
            router.push("/");
          }, 2000);
        },
      }
    );
  };

  const handleKeyPressOtp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleVerifyOtp();
    }
  };

  const handleKeyPressPassword = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleResetPassword();
    }
  };

  return (
    <Box>
      {step === "otp" && (
        <VStack gap={10} align="stretch" w="full">
          {/* Header */}
          <VStack gap={3} textAlign="center">
            <Center bg="blue.50" w="80px" h="80px" borderRadius="2xl" mb={2}>
              <ShieldCheck size={40} color="#2563eb" />
            </Center>
            <Heading size="3xl" color="blue.600" fontWeight="black">
              Verifikasi Kode
            </Heading>
            <Text color="blue.900" fontWeight="bold" fontSize="lg">
              Masukkan 6-digit kode keamanan
            </Text>
            <Text color="blue.400" fontWeight="medium">
              Kode telah dikirim ke email <strong>{maskEmail(email)}</strong>. Kode berlaku selama 5 menit.
            </Text>
          </VStack>

          {/* Input OTP 6-Digit */}
          <HStack justify="center" gap={3} w="full">
            {otp.map((data, index) => (
              <Input
                key={index}
                ref={(el) => {
                  if (el) inputRefs.current[index] = el as HTMLInputElement;
                }}
                type="text"
                maxLength={1}
                value={data}
                onChange={(e) => handleOtpChange(e.target, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onKeyPress={handleKeyPressOtp}
                w={{ base: "45px", md: "60px" }}
                h={{ base: "55px", md: "75px" }}
                textAlign="center"
                fontSize="2xl"
                fontWeight="black"
                color="blue.900"
                bg="blue.50/30"
                borderColor="blue.100"
                borderRadius="xl"
                disabled={verifyOtpMutation.isPending}
                _focus={{
                  bg: "white",
                  borderColor: "blue.500",
                  ring: "3px",
                  ringColor: "blue.50",
                }}
              />
            ))}
          </HStack>

          {/* Tombol Aksi */}
          <VStack gap={6} w="full">
            <Button
              bg="blue.600"
              color="white"
              h="16"
              w="full"
              borderRadius="2xl"
              fontWeight="black"
              fontSize="lg"
              disabled={otp.join("").length !== 6 || verifyOtpMutation.isPending}
              loading={verifyOtpMutation.isPending}
              _hover={{
                bg: "blue.700",
                shadow: "2xl",
                transform: "translateY(-2px)",
              }}
              gap={3}
              onClick={handleVerifyOtp}
            >
              Verifikasi Sekarang <ArrowRight size={24} />
            </Button>

            <HStack justify="center" gap={2}>
              <Text color="blue.900" fontWeight="medium" fontSize="sm">
                Tidak menerima kode?
              </Text>
              <Button variant="ghost" size="sm">
                <RefreshCcw size={14} style={{ marginRight: "8px" }} />
                Kirim Ulang
              </Button>
            </HStack>
          </VStack>
        </VStack>
      )}

      {step === "newPassword" && (
        <VStack gap={10} align="stretch" w="full">
          {/* Header */}
          <VStack gap={3} textAlign="center">
            <Center bg="blue.50" w="80px" h="80px" borderRadius="2xl" mb={2}>
              <ShieldCheck size={40} color="#2563eb" />
            </Center>
            <Heading size="3xl" color="blue.600" fontWeight="black">
              Buat Password Baru
            </Heading>
            <Text color="blue.900" fontWeight="bold" fontSize="lg">
              Pastikan password kuat dan aman
            </Text>
            <Text color="blue.400" fontWeight="medium">
              Password harus mengandung huruf besar, kecil, angka, dan karakter spesial.
            </Text>
          </VStack>

          {/* Form Area */}
          <VStack gap={6} align="stretch" w="full">
            {/* Password Baru */}
            <Field.Root w="full">
              <Field.Label fontWeight="bold" color="blue.900" mb={2}>
                Password Baru
              </Field.Label>
              <Box position="relative" w="full">
                <Flex
                  position="absolute"
                  left={5}
                  top="50%"
                  transform="translateY(-50%)"
                  zIndex={10}
                  color="blue.500"
                >
                  <Lock size={22} />
                </Flex>
                <Input
                  w="full"
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password baru"
                  h="16"
                  pl={14}
                  pr={14}
                  bg="blue.50/30"
                  borderRadius="2xl"
                  borderColor="blue.100"
                  fontSize="md"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={resetPasswordMutation.isPending}
                  _focus={{
                    bg: "white",
                    borderColor: "blue.500",
                    ring: "3px",
                    ringColor: "blue.50",
                  }}
                />
                <Box
                  position="absolute"
                  right={5}
                  top="50%"
                  transform="translateY(-50%)"
                  cursor="pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#3b82f6" />
                  ) : (
                    <Eye size={20} color="#3b82f6" />
                  )}
                </Box>
              </Box>
            </Field.Root>

            {/* Konfirmasi Password */}
            <Field.Root w="full">
              <Field.Label fontWeight="bold" color="blue.900" mb={2}>
                Konfirmasi Password
              </Field.Label>
              <Box position="relative" w="full">
                <Flex
                  position="absolute"
                  left={5}
                  top="50%"
                  transform="translateY(-50%)"
                  zIndex={10}
                  color="blue.500"
                >
                  <Lock size={22} />
                </Flex>
                <Input
                  w="full"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Konfirmasi password baru"
                  h="16"
                  pl={14}
                  pr={14}
                  bg="blue.50/30"
                  borderRadius="2xl"
                  borderColor={
                    newPassword && confirmPassword && newPassword !== confirmPassword
                      ? "red.300"
                      : "blue.100"
                  }
                  fontSize="md"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onKeyPress={handleKeyPressPassword}
                  disabled={resetPasswordMutation.isPending}
                  _focus={{
                    bg: "white",
                    borderColor: "blue.500",
                    ring: "3px",
                    ringColor: "blue.50",
                  }}
                />
                <Box
                  position="absolute"
                  right={5}
                  top="50%"
                  transform="translateY(-50%)"
                  cursor="pointer"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#3b82f6" />
                  ) : (
                    <Eye size={20} color="#3b82f6" />
                  )}
                </Box>
              </Box>
            </Field.Root>

            {newPassword && confirmPassword && newPassword !== confirmPassword && (
              <Text color="red.500" fontSize="sm" fontWeight="medium">
                ❌ Password tidak cocok
              </Text>
            )}

            {newPassword === confirmPassword && confirmPassword && (
              <Text color="green.500" fontSize="sm" fontWeight="medium">
                ✅ Password cocok
              </Text>
            )}

            <Button
              bg="blue.600"
              color="white"
              h="16"
              w="full"
              borderRadius="2xl"
              fontWeight="black"
              fontSize="lg"
              mt={4}
              onClick={handleResetPassword}
              disabled={
                !newPassword ||
                !confirmPassword ||
                newPassword !== confirmPassword ||
                resetPasswordMutation.isPending
              }
              loading={resetPasswordMutation.isPending}
              _hover={{
                bg: "blue.700",
                shadow: "2xl",
                transform: "translateY(-2px)",
              }}
              gap={3}
            >
              Ubah Password <ArrowRight size={24} />
            </Button>
          </VStack>
        </VStack>
      )}

      {step === "success" && (
        <VStack gap={10} align="stretch" w="full">
          <VStack gap={3} textAlign="center">
            <Center bg="green.50" w="80px" h="80px" borderRadius="2xl" mb={2}>
              <ShieldCheck size={40} color="#16a34a" />
            </Center>
            <Heading size="3xl" color="green.600" fontWeight="black">
              Password Berhasil Diubah!
            </Heading>
            <Text color="green.900" fontWeight="bold" fontSize="lg">
              Akun Anda sekarang aman
            </Text>
            <Text color="green.400" fontWeight="medium">
              Silahkan login dengan password baru Anda. Anda akan diarahkan ke halaman login dalam beberapa detik...
            </Text>
          </VStack>
        </VStack>
      )}
    </Box>
  );
}

export default dynamic(() => Promise.resolve(ResetPasswordOTPPage), { ssr: false });