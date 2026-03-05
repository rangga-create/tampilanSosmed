import { BaseResponse } from "@/app/lib/axios";

export interface profileResponse extends BaseResponse{
  data: {
    id: string;
    name: string;
    username: string;
    email: string;
    bio : string | null
    avatar?: string | null;
    sampul : string | null;
    location : string | null
    isEmailVerified: boolean;
    createdAt: string;
    updatedAt: string;
    hasPassword?: boolean; // ada jika API mendukung
  };

}

export interface ProfileEditPayload {
  name: string;
  bio: string;
  avatar: string;
  sampul: string;
  location: string;
  username: string;
}