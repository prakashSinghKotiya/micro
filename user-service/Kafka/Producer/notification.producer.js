import { connectProducer, producer } from "../../config/kafka.js"

// this producer will first connect to kafka server and than send messages inside the kakfa topics
// we have created the consumeer in notification service that will connect to the kafka server and subscribe to these topics

export class NotificationProducer {

    constructor(){
        this.isInitialised = false 
    }

   async initialised () {   // connecting to kafka server 
        if(!this.isInitialised){
            await connectProducer()
            this.isInitialised = true
        }
    }

    async sendMessage (topic , key , value ){ // this is the main fn that will send the value in kafka server topics 

        try{
       await this.initialised()

       const message = {
                    topic,
                    messages: [{
                         key: key || `${topic}-${Date.now()}`,
                         value: JSON.stringify(value),
                         timeStamp: Date.now().toString()
                    }]
               }

        const res = await producer.send(message)
               console.log("message send to consumer in topic " , topic)

        return res
            
    }catch(err){

                 console.error(`Failed to send message to kafka topic: ${topic}`, {
                    error: error.message,
                    stack: error.stack,
                    key
               })
               throw error;
          }

            }

    

    async sendOtpEmail(email , otp , ttlmin = 5){

        this.sendMessage(
            'notification.otp-email' , //inide this topic this will be send 

               `otp-${email}`, //key 
               {email, otp, ttlMinutes} //value 
        )
    }


     async sendWelcomeEmail(email, firstName){
          return this.sendMessage(
               "notification.verify-email",
               `welcome-${email}`,
               {email, firstName}
          )
     }


}