export interface ErrorType{
    response?:{
        data?:{
            message : string
        }
        status?:number
    }
    message :string
}