import { api } from "@/app/lib/axios";
import { RegisterPayload, RegisterResponse } from "./register.interface";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import Swal from "sweetalert2";

const register = (
  payload: RegisterPayload
): Promise<RegisterResponse> => {
  return api.post("/auth/register", payload).then((res) => res.data);
};

export const useRegister = () => {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),

    onSuccess: (res) => {
      Swal.fire({
        title: "Registrasi Berhasil",
        text: res.message || "Silakan login menggunakan akun Anda.",
        icon: "success",
      }).then(() => {
        router.push("/login");
      });
    },

    onError: (error: any) => {
      Swal.fire({
        title: "Registrasi Gagal",
        text:
          error.response?.data?.message ||
          "Terjadi kesalahan saat mendaftar.",
        icon: "error",
      });

      console.error("REGISTER ERROR:", error);
    },
  });

  return mutation;
};
