import { connectProducer, consumer, producer } from "../../config/kafka.js"

// this producer will first connect to kafka server and than send messages inside the kakfa topics
// we have created the consumeer in notification service that will connect to the kafka server and subscribe to these topics

export class EmailConsumer  {

    async start(){

        await consumer.connect()

        await consumer.subscribe({
            topics: 'notification.otp-email' ,
            fromBeginning:false
        })

        await consumer.run({
            eachMessage: async ({topic , partition , message})=> {

                await this.handleMessage( topic , message)
                 
            }
        })
    }


    async handleMessage (topics , message ){
        switch(topics){
            case notification.otp-email: {
                this.handleOtpEmail(message)
                break ;
            }

             case notification.verify-email: {
                this.handleWelcomeEmail(message)
                break ;
            }
        }

    }



    async handleOtpEmail(data) {
          const { email, otp, ttlMinutes } = data;

          if (!email || !otp) {
               throw new Error('Missing required fields: email or otp');
          }

          await emailService.sendOtpEmail(email, otp, ttlMinutes || 5);
          logger.info(`OTP email sent to ${email}`);
     }


     
    async handleWelcomeEmail(data) {
          const { email, otp, ttlMinutes } = data;

          if (!email || !otp) {
               throw new Error('Missing required fields: email or otp');
          }

          await emailService.sendWelcomeEmail(email, otp, ttlMinutes || 5);
          logger.info(`OTP email sent to ${email}`);
     }



     async stop() {
          await consumer.disconnect();
          console.log('Email consumer disconnected');
     }

}