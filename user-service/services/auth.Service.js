import { prisma } from "../config/prisma.js"
import { generateAndStoreOtp, verifyotp } from "../utils/otp.js";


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
     await notificationProducer.sendOtpEmail(email, otp, (config.OTP_TTL) / 60);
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

    console.log(`User registered successfully : ${user.email}`)
     return user
}