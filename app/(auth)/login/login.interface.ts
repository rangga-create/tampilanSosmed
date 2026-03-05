import { BaseResponse } from "@/app/lib/axios";

export interface LoginPayload {
    email: string;
    password: string;
}

export interface LoginResponse extends BaseResponse {
    message: string;
    user: {
        id: string;
        username: string;
        email : string;
    };
    access_token: string;
    refresh_token: string;
}