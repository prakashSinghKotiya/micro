

import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'


const globalprisma = global 
if(!globalprisma){

        const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL })


    globalprisma.prisma = new PrismaClient({ adapter })




}

export const prisma = globalprisma.prisma

