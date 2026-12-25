import { json } from "express";
import { reqireredis } from "./cache.js"



export const createhmac =(email , otp )=>{
     return crypto.createHmac('sha256', HMAC_SECRET).update(email + ":" + otp).digest('hex');
}

export const generateAndStoreOtp = async (meta )=>{

    return reqireredis("otp-generation " , async ()=>{

             const otp = otpGenerator.generate(6, {
               upperCaseAlphabets: false,
               lowerCaseAlphabets: false,
               specialChars: false
          })
          const sessionId = crypto.randomUUID()
          const hashedotp = createhmac(meta.email, otp);

          redis.set(`redis:sessionid:${sessionId}` , JSON.stringify({
            
            otp: hashedotp,
            meta
            }), 'EX' , 1000)

            return { otp , sessionId  }
    })

}