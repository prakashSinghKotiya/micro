

export const generateAccessToken = (userid) =>{
const payload = {
    id: userid
    }
const accesstoken = jwt.sign( payload,  process.env.ACCESS_TOKEN_SECRET,  { expiresIn: '15m' })
return accesstoken

}

export const generateRefreshToken = (userid) =>{
const payload = {
    id: userid , 
    jti : crypto.randomUUID() // we will use this id as key in redis 
    }
const refreshtoken = jwt.sign( payload,  process.env.REFRESH_TOKEN_SECRET,  { expiresIn: '7d' })
return refreshtoken 
}


export const verifyAccessToken = (accesstoken) =>{
    const accesstoken = jwt.verify(accesstoken , process.env.ACCESS_TOKEN_SECRET)
    return accesstoken
}

export const verifyRefreshToken = (accesstoken) =>{
    const refreshtoken = jwt.verify(accesstoken , process.env.ACCESS_TOKEN_SECRET)
    return refreshtoken
}