import { Badreq } from "../utils/error";



const isProd = config.IS_PROD;

const cookieOptions = (maxAge) => ({
     httpOnly: true,
     secure: isProd,
     sameSite: isProd ? 'strict' : 'lax',
     maxAge,
});
export const  sendOtp = (req,res,next)=>{

    const  {gmail , firstname , lastname , otp , password } = req.body 

    if(!gmail || !firstname || !lastname || !otp || !password ) {
        throw new Badreq('All fields are required', 400)
    }
    // logic to send otp 

}