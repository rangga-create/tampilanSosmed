import { useMutation, useQuery, } from "@tanstack/react-query";
import { api } from "../lib/axios";
import { ResendEmail, ResendEmailResponse, VerifikasiPayload } from "./interface";

export const useResendEmail = () => {
  const mutations = useMutation({
    mutationFn: (payload: ResendEmail): Promise<ResendEmailResponse> => {
      return api.post("/auth/resend-email-verifikasi", payload);
    },
    onSuccess: (res: ResendEmailResponse) => {
      alert(res.data);
    },
    onError: (err: any) => {
      alert(err.response.data.message || "terjadi kesalahan");
    },
  });
  return {
    mutations,
  };

};

export const useVerifikasiEmail = (token: string, userId: string) => {
    const {data, isFetching}= useQuery({
      queryKey: ["/auth/cek-email-verifikasi"],
      queryFn: () => {
        const params:VerifikasiPayload={token, userId};
        return api.get("/auth/cek-email-verifikasi", {params});
      },
        enabled: !!token === true && !!userId === true,
    });
    return {data, isFetching};  
  }
