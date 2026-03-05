import { api } from "@/app/lib/axios";
import { useMutation } from "@tanstack/react-query";
import Swal from "sweetalert2";

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  maskedEmail: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  message: string;
  token: string;
}

export interface ResetPasswordPayload {
  password: string;
}

export interface ResetPasswordResponse {
  message: string;
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    username: string;
    name: string;
  };
}

// Service untuk forgot password
const forgotPassword = (
  payload: ForgotPasswordPayload
): Promise<ForgotPasswordResponse> => {
  return api.post("/auth/forgot-password", payload).then((res) => res.data);
};

export const useForgotPassword = () => {
  const mutation = useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPassword(payload),
    onSuccess: (res: ForgotPasswordResponse) => {
      console.log("Forgot password success", res);
      Swal.fire({
        title: "Sukses!",
        text: res.message,
        icon: "success",
      });
    },
    onError: (error: any) => {
      console.log("Forgot password error", error);
      Swal.fire({
        title: "Gagal",
        text: error.response?.data?.message || "Terjadi kesalahan",
        icon: "error",
      });
    },
  });
  return mutation;
};

// Service untuk verify OTP
const verifyOtp = (payload: VerifyOtpPayload): Promise<VerifyOtpResponse> => {
  return api.post("/auth/verify-otp", payload).then((res) => res.data);
};

export const useVerifyOtp = () => {
  const mutation = useMutation({
    mutationFn: (payload: VerifyOtpPayload) => verifyOtp(payload),
    onSuccess: (res: VerifyOtpResponse) => {
      console.log("Verify OTP success", res);
      // Store token di sessionStorage/localStorage untuk digunakan di reset password
      sessionStorage.setItem("resetPasswordToken", res.token);
      Swal.fire({
        title: "Sukses!",
        text: res.message,
        icon: "success",
      });
    },
    onError: (error: any) => {
      console.log("Verify OTP error", error);
      Swal.fire({
        title: "Gagal",
        text: error.response?.data?.message || "Terjadi kesalahan",
        icon: "error",
      });
    },
  });
  return mutation;
};

// Service untuk reset password
const resetPassword = (
  payload: ResetPasswordPayload,
  token: string
): Promise<ResetPasswordResponse> => {
  return api
    .post("/auth/reset-password", payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .then((res) => res.data);
};

export const useResetPassword = () => {
  const mutation = useMutation({
    mutationFn: (payload: ResetPasswordPayload) => {
      const token = sessionStorage.getItem("resetPasswordToken") || "";
      return resetPassword(payload, token);
    },
    onSuccess: (res: ResetPasswordResponse) => {
      console.log("Reset password success", res);
      // Simpan tokens ke localStorage
      localStorage.setItem("access_token", res.access_token);
      localStorage.setItem("refresh_token", res.refresh_token);
      // Hapus reset token session
      sessionStorage.removeItem("resetPasswordToken");
      Swal.fire({
        title: "Sukses!",
        text: "Password berhasil diubah. Anda akan dialihkan ke halaman utama...",
        icon: "success",
      });
    },
    onError: (error: any) => {
      console.log("Reset password error", error);
      Swal.fire({
        title: "Gagal",
        text: error.response?.data?.message || "Terjadi kesalahan",
        icon: "error",
      });
    },
  });
  return mutation;
};
