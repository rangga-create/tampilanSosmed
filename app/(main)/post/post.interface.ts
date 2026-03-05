import { BaseResponse } from "@/app/lib/axios";
 
export interface PostPayload {
  content: string;
  medias: {
    url?: string;
    type?: string;
  }[];
}
 
export interface PostResponse extends BaseResponse {
  data: PostPayload;
}

