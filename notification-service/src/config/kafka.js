import { Kafka, logLevel } from "kafkajs";

export const kafka = new Kafka({
    clientId: "user-service",
    brokers: ["localhost:9092"],
    logLevel: logLevel.ERROR,
    retry : {
         initialRetryTime: 300,
          retries: 8,
          maxRetryTime: 30000,
    }
})

export const consumer = kafka.consumer({

     groupId: 'notification-service-group',
     sessionTimeout: 30000,
     heartbeatInterval: 3000,
});




export const disconnectconsumer = async () => {
   if(isConnected){
    await consumer.disconnect();
    process.exit(0)
    console.log("Kafka Producer Connected");
   }
};


process.on("SIGINT", async () => {
    await disconnectconsumer();
    
  } )

process.on("SIGTERM", async () => {
    await disconnectconsumer();
    
  } )