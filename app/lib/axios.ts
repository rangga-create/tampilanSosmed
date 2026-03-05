import axios from "axios";
import { request } from "https";
import Cookies from "js-cookie";
import { cookies } from "next/dist/server/request/cookies";
import Swal from "sweetalert2";

export const api = axios.create({
  baseURL: "http://localhost:8700",
  headers: {
    "Content-Type": "application/json",
  }, // URL Backend NestJS
});

// Interceptor untuk menyisipkan token di setiap request
api.interceptors.request.use((config) => {
  const token = Cookies.get("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = Cookies.get("refresh_token");

        // Ambil ID User (bisa disimpan di cookie atau decode dari token)
        // Sesuai requirement controller Anda yang butuh header 'id'
        const id = Cookies.get("uuid");
        const { data } = await axios.post(
          "http://localhost:8700/auth/refresh",
          {},
          {
            headers: {
              Authorization: `Bearer ${refreshToken}`,
              id: id, // Menyesuaikan req.headers.id di controller NestJS
            },
          },
        );
        // 2. Simpan token baru ke Cookie
        Cookies.set("access_token", data.access_token);
        Cookies.set("refresh_token", data.refresh_token);
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        return api(originalRequest);

      } catch (refreshError) {
        // console.log("Unauthorized");
        // Cookies.remove("access_token");
        // Cookies.remove("refresh_token");
        // Cookies.remove("uuid");

        // window.location.href = "/login";
        Swal.fire({
          title: "Sesi Berakhir",
          text: "Silakan login kembali untuk melanjutkan",
          icon: "warning",
        });

        // window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export interface BaseResponse {
  message: string;
  data: [] | {};
}
