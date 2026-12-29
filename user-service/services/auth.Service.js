import { prisma } from "../config/prisma.js"
import { NotificationProducer } from "../Kafka/Producer/notification.producer.js";
import { reqireredis } from "../utils/cache.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwtAuth.js";
import { generateAndStoreOtp, verifyotp } from "../utils/otp.js";
import bcrypt from "bcrypt"


export const sendotp = (gmail , firstname , lastname , otp , password )=>{

    const user = prisma.User.findUnique({
        where:{email: gmail}
    })

    if(existingUser){
          throw new ConflictError("user already exists");
     }

    const hashedPassword = await bcrypt.hash(password, 12);
     const meta = {firstName, lastName, email, hashedPassword};
     const {otp, otpSessionId} = await generateAndStoreOtp(meta);
     await NotificationProducer.sendOtpEmail(email, otp, (config.OTP_TTL) / 60);
     logger.info(`OTP email queued for : ${email}`);
     return {otpSessionId}
}


export const verifyOTP = async( otp , sessionId )=>{

    const metadata  = verifyotp(otp , sessionId)
         if(metadata === null){
          throw new BadRequestError("Invalid or expired OTP", "OTP_INVALID");
     }


    const user = await prisma.User.create({
        data: {
            firstname : metadata.firstName,
            lastname : metadata.lastName,
            email : metadata.email,
            password : metadata.hashedPassword,
            emailVerified: true

        }
    })

    await NotificationProducer.sendWelcomeEmail(metadata.email ,metadata.firstName)

    console.log(`User registered successfully : ${user.email}`)
     return user
}

export const authLogin = async(email, password, deviceId)=>{

    const existingUser = await prisma.User.findUnique({
        where :{
            email : email
        }
    })

    if(!existingUser){
          throw new UnauthorizedError("Invalid email or password", "INVALID_CREDENTIALS");
     }
     if(!existingUser.password){
          throw new BadRequestError(
               "This account was created with Google. Please sign in with Google.",
               "OAUTH_ONLY_ACCOUNT"
          );
     }

     const passwordcheck = bcrypt.compare(password, existingUser.password)
     if(!passwordcheck){
          throw new UnauthorizedError("Invalid email or password", "INVALID_CREDENTIALS");
     }

    const accessToken = generateAccessToken(existingUser.id);
     const refreshToken = generateRefreshToken(existingUser.id);
     const {jti} = jwt.decode(refreshToken); // findind the jti from acess token , we store this in redis for refresh token


     await reqireredis("session creation" ,()=>{

        redis.set(`refresh:${existingUser.id}:${deviceId}`, jti, 'EX', config.REFRESH_TOKEN_EXP_SEC) // saving refresh token  

       
        // to redis with unique id jti will be helpful for  refreshing the token

     })

     const { password: _password , ...user} = existingUser //Destructuring with Rest Syntax hiding pass field 
     redis.set(`user:${existingUser.id}` , JSON.stringify(user) , "EX" , config.REDIS_USER_TTL) //CACHING USER DATA IN REDIS 

     return { accessToken, refreshToken, loggedInUser: user } // returning  to controller 


}


export const rotateRefToken = async(refreshtoken,deviceId)=>{

    const {id:userId , jti} = verifyRefreshToken(refreshToken); // findind the jti from acess token , we store this in redis for refresh token
    
    return requireRedis('token rotation', async () => {
          const storedJti = await redis.get(`refresh:${userId}:${deviceId}`);

          if(!storedJti){
               throw new ForbiddenError("Session Expired", "Login AGAIN")
          }
          if(storedJti !== jti){
               await redis.del(`refresh:${userId}:${deviceId}`);
               throw new ForbiddenError("Refresh token reused", "LOGIN AGAIN")
          }


        const accessToken = generateAccessToken(existingUser.id);
        const refreshToken = generateRefreshToken(existingUser.id);
        const {jti:newjti} = jwt.decode(refreshToken);
       
        await redis.set(`refresh:${userId}:${deviceId}`, newjti, 'EX', config.REFRESH_TOKEN_EXP_SEC) 


     return { accessToken, refreshToken, } // returning  to controller 


})}


export const googleAuthLogin = async(idtoken, deviceId) => {

}
