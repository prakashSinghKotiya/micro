import { ServiceUnavailableError } from "./error.js";


export const reqireredis  =( operation , fn )=> {
    try {
        return await fn
    }catch(err){

        if(err.statusCode) throw error 

         throw new ServiceUnavailableError(
               'Authentication store is temporarily unavailable. Please try again in a moment.',
               'AUTH_STORE_UNAVAILABLE'
          );

    }

    
}