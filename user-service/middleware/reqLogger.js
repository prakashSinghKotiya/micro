
export const reqLogger =(req  , res , next)=>{

    res.on("finish" , ()=>{

        logger.info(`[${req.method} ]  status : ${req.statusCode} , ${req.originalurl}  `)

    })

    next()

}