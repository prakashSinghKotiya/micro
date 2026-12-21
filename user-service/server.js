
import cookieParser from "cookie-parser"
import express from "express"
import cors from "cors"
import helmet from "helmet"

const app = express()

app.use(cookieParser())
app.use(cors())
app.use(corsMiddleware)
app.use(helmet())
app.use(express.json())


app.use("/" , (req,res)=>{
    res.send("live ")
})

app.use(errorHandler)


function startServer(){
try{
    app.listen(3000, ()=>{
    console.log("server is running on port 3000");
})
}catch(err){
    logger.error(err) 
    process.exit(1)

}
}

startServer()
