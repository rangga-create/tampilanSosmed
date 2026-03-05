import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/app/lib/axios";
import Swal from "sweetalert2";
import { PostPayload, PostResponse } from "./post.interface";
 
// 1. Fungsi API Service
const createPost = async (payload: PostPayload): Promise<PostResponse> => {
  return api.post("/posts", payload).then((res) => res.data);
};
 
// 2. Custom Hook Mutation
export const useCreatePost = () => {
  const queryClient = useQueryClient();
 
  const mutation = useMutation({
    mutationFn: (payload: PostPayload) => createPost(payload),
    onSuccess: () => {
      // Invalidate cache agar list postingan di timeline langsung terbaru
      // Pastikan queryKey ini sama dengan yang digunakan di hook getPosts
      queryClient.invalidateQueries({ queryKey: ["/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/posts/my"] });
 
      Swal.fire({
        title: "Berhasil",
        text: "Postingan Anda telah diterbitkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      Swal.fire({
        title: "Gagal Membuat Postingan",
        text: error.response?.data?.message || "Terjadi kesalahan pada server",
        icon: "error",
      });
    },
  });
 
  return mutation;
};