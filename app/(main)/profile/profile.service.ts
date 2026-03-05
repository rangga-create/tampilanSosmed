import { api } from "@/app/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ProfileEditPayload, profileResponse } from "./profile.interface";
import Swal from "sweetalert2";

const getProfile = async (): Promise<profileResponse> => {
    return api.get('/auth/profile').then(res => res.data);
}

export const useProfile = ()=>{
      const { data, isFetching, isLoading, isError, error } = useQuery({
        queryKey: ['/auth/profile'],
        queryFn: () => getProfile(),

        staleTime: 5 * 60 * 1000, 
        gcTime: 10 * 60 * 1000, 
        retry: 2, 
        retryDelay: 1000, 
        refetchOnWindowFocus: false, 
        refetchOnMount: false,
      });
      return { data, isFetching, isLoading, isError, error };
}

// 1. Ubah GET menjadi PATCH atau POST sesuai Controller NestJS Anda
const updateProfile = async (
  payload: ProfileEditPayload,
): Promise<profileResponse> => {
  // Gunakan .patch jika di NestJS menggunakan @Patch
  return api.put("/profile/update", payload).then((n) => n.data);
};
 
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
 
  const mutation = useMutation({
    mutationFn: (payload: ProfileEditPayload) => updateProfile(payload),
    onSuccess: () => {
      // 2. Invalidate cache agar data profil di UI langsung terupdate
      queryClient.invalidateQueries({ queryKey: ["/auth/profile"] });
 
      Swal.fire({
        title: "Berhasil",
        text: "Profil Anda telah diperbarui",
        icon: "success",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      Swal.fire({
        title: "Gagal Memperbarui",
        text: error.response?.data?.message || "Terjadi kesalahan pada server",
        icon: "error",
      });
    },
  });
 
  return mutation;
};