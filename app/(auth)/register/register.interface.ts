import { BaseResponse } from "@/app/lib/axios";

export interface RegisterPayload {
  username: string;
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponse extends BaseResponse {
  message: string;
  data: {
    id: string;
    name: string;
    username: string;
    email: string;
    password: string;
    isEmailVerified: boolean;
    emailVerificationToken: string | null;
    resetPasswordToken: string | null;
    resetPasswordExpires: Date | null;
    refreshToken: string | null;
    createdAt: string;
    updatedAt: string;
  };
}
