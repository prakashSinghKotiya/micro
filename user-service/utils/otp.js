import { json } from "express";
import { reqireredis } from "./cache.js"
import otpGenerator  from "otp-generator"
import crypto from "crypto"



const RATE_MAX = parseInt(config.OTP_RATE_MAX_PER_HOUR || '5', 10);
const ATTEMPT_MAX = parseInt(config.OTP_MAX_VERIFY_ATTEMPTS || '5', 10);
const OTP_TTL = parseInt(config.OTP_TTL || '300', 10);
const HMAC_SECRET = config.OTP_HMAC_SECRET



export async function redisRatelimit (key , seconds){  // function for setting rate limiting for creating redis otp

     const res = await redis.multi.set(key ,0, "EX" ,seconds , "NX").incr(key ).exec()

     for([err] of res){
           if (err) throw err;
     }

      return res[1][1];

}



export const createhmac =(email , otp )=>{
     return crypto.createHmac('sha256', HMAC_SECRET).update(email + ":" + otp).digest('hex');
}

export const generateAndStoreOtp = async (meta )=>{

    return reqireredis("otp-generation " , async ()=>{ // redis wraper so we dont use try catch everywhere global trycatch helper fn

     const rediskey  = `otp:rate:${meta.email}`
     const sentCount = await redisRatelimit(rediskey, 3600) // rate limiting only 5 otp geeration in an hr saving it in redis

               if(sentCount > RATE_MAX){
               throw new TooManyRequestsError(
                    "Too many OTP requests. Try again later.",
                    "OTP_RATE_LIMIT"
               )
          }

             const otp = otpGenerator.generate(6, {
               upperCaseAlphabets: false,
               lowerCaseAlphabets: false,
               specialChars: false
          })
          const sessionId = crypto.randomUUID()
          const hashedotp = createhmac(meta.email, otp);

          redis.set(`otp:session:${sessionId}` , JSON.stringify({ //saving otp in redis for 5 min 
            
            otp: hashedotp,
            meta
            }), 'EX' , 1000)

            return { otp , sessionId  }
    })

}


export const verifyotp = async (otp , sessionId )=>{

    return reqireredis("otp-verify " , async ()=>{


     const redisdata = await redis.get(`otp:session:${sessionId}`)
     if(!redisdata ) { return null }

     const {hashedotp: storedOtp, meta} = JSON.parse(redisdata)

      const attemptkey  = `otp:attempts:${meta.email}`

      const attemptcount = redisRatelimit(attemptkey, OTP_TTL )

      if(attemptcount >  ATTEMPT_MAX) {
           throw new TooManyRequestsError("Too many attempts to verify OTP");

      }

      const hashedotp = createhmac(meta.email, meta.otp);

      let matches = false 
          try{
          matches = crypto.timingSafeEqual(
              Buffer.from(hashedotp),
              Buffer.from(storedOtp) )
               }catch(err){
          return matches = false
               }

      
          if(matches){
               await redis.del(`otp:session:${sessionId}`, attemptkey); // deleting otp session and attpempt ratelimiting
               await redis.del(`otp:rate:${meta.email}`);
               return meta;
          }else{
               // This attempt was already counted above.
               return null;
          }

           
    })

}