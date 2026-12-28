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

export const producer = kafka.producer({
    allowAutoTopicCreation: true,  // topic automatically created if not exists not goo for productions
     transactionTimeout: 30000,
     idempotent: true,  // prevents dublicate delivery
     maxInFlightRequests: 5,
     retry: {
          retries: 5,
     },
});


//singleton connecction
let isConnected = false 

producer.on(producer.events.DISCONNECT , ()=> {isConnected= false })
producer.on(producer.events.CONNECT , ()=> {isConnected= true})

export const isProducerReady =()=>{ isConnected }

export const connectProducer = async () => {
   if(!isConnected){
    await producer.connect();
    isConnected = true
    console.log("Kafka Producer Connected");
   }
};

export const disconnectProducer = async () => {
   if(isConnected){
    await producer.disconnect();
    console.log("Kafka Producer Connected");
   }
};


process.on("SIGINT", async () => {
    await disconnectProducer();
    process.exit(0);
  } )

process.on("SIGTERM", async () => {
    await disconnectProducer();
    process.exit(0);
  } )