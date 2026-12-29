import { prisma } from "../config/prisma.js"

//redis caching  hit and miss

export const UserData = async (userId)=>{
    const usercacheData = Redis.get()

      const cacheduser = await redis.get(`user:${userId}` )
      if(cacheduser){
        console.log("cache hit")
        return cacheduser
      }

      const userdata = prisma.User.findUnique({
        where:{
            id:userId
        }
      })

      if(!userdata){
         throw new NotFoundError('User not found');
      }

      console.log("cache miss and again cached ")

      const { password: _password, ...safeUser } = userdata; //excluding userpass
      
      await redis.set(`user:${userId}`, JSON.stringify(safeUser), "EX",config.REDIS_USER_TTL) // caching user data in redis for an hour

      return safeUser;

}