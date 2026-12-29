

export const getProfile = (req,res,next)=>{
    const userId = req.user 
    if(!user ){
        throw new BadRequestError("User Id is missing");
    }
    const user = UserData(user )
    if(!user){
        return res.status(404).json({message: "User not found"})
    }

    return res.status(200).json({message: "User profile fetched successfully", user})
}