export interface ResendEmail {
    email: string;
}

export interface ResendEmailResponse{
   data:string;
}

export interface VerifikasiPayload{
    token:string;
    userId:string;
}

export interface VerifikasiResponse extends ResendEmailResponse{


}