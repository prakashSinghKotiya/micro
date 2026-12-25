export class Apperror extends Error{
    constructor(message , statusCode , code ){
        super(message)
        this.statusCode = statusCode
        this.code = code

        Error.captureStackTrace(this , this.constructor)
    }

}
export class Badreq extends Apperror {
    constructor(message , code = "BAD_REQUEST"){
        super(message, 400, 'Bad Request')
    }
}


export class ConflictError extends Apperror{
    constructor(message, code = "CONFLICT"){
        super(message, 409, code)
    }
}

export class ServiceUnavailableError extends Apperror{
    constructor ( message , code = "SERVICE_UNAVAILABLE"){
        super(message, 503, code)
    }   
}