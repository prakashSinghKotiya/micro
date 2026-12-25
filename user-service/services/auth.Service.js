import { prisma } from "../config/prisma.js"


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