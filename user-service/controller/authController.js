import { sendotp, verifyOTP } from "../services/auth.Service.js";
import { getDeviceFingerprint } from "../utils/deviceFingerPrint.js";
import { Badreq } from "../utils/error";




const isProd = config.IS_PROD;

const cookieOptions = (maxAge) => ({
     httpOnly: true,
     secure: isProd,
     sameSite: isProd ? 'strict' : 'lax',
     maxAge,
});


export const  generateOtp = async(req,res,next)=>{

    const  {gmail , firstname , lastname , otp , password } = req.body 

    if(!gmail || !firstname || !lastname || !otp || !password ) {
        throw new Badreq('All fields are required', 400)
    }
    const {otpSessionId}  = sendotp(gmail , firstname , lastname , otp , password)

    res.cookie("otp_session", otpSessionId, cookieOptions(10 * 60 * 1000  )).status(200).json({
        success:true,
        message:'otp sent to your email'
    })
}


export const  verify = async(req,res,next)=>{

    const  {otp  } = req.body 
    const sessionId = req.coookie.otp_session 

    const user = await verifyOTP(otp , sessionId) // inside this only we re registering user ,creating acc   this user is created user detail

     res.clearCookie("otp_session");
     return res.status(201).json({
          success: true,
          message: "User Account created successfully",
          data: user
     })
   

}


export const  Login = async(req,res,next)=>{

       const {email, password} = req.body;
     if(!email || !password){
          throw new BadRequestError("Email and Password are required")
     }

    const deviceId = getDeviceFingerprint(req);
     const {accessToken, refreshToken, loggedInUser} = await authLogin(email, password, deviceId);
     res.cookie("accessToken", accessToken, cookieOptions(config.ACCESS_TOKEN_EXP_SEC * 1000))
     res.cookie("refreshToken", refreshToken, cookieOptions(config.REFRESH_TOKEN_EXP_SEC * 1000))
     .status(200).json({
          success: true,
          message: "Logged in successfully",
          loggedInUser
     })


   

}

