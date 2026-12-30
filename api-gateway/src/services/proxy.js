/* this proxy is responsibel for routing the req to partiular services
used circuit braker with 5 intial thresold req if 5 req fail we open the curcuit means it will no more send req and immmidiately
fail them instantly and periodically check in evey min is the sevice up if the servie is up the circtly again get closed and it
start sending req to that service

*/



class CircuitBreaker {
     constructor(serviceName, threshold = config.CIRCUIT_BREAKER_THRESHOLD, timeout = config.CIRCUIT_BREAKER_TIMEOUT) {
          this.serviceName = serviceName;
          this.failureCount = 0;
          this.threshold = threshold;
          this.timeout = timeout;
          this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
          this.nextAttempt = Date.now();
     }


     async execute (req){
                 if (this.state === 'OPEN') {
               if (Date.now() < this.nextAttempt) {
                    throw new ServiceUnavailableError(
                         `Service ${this.serviceName} is temporarily unavailable. Circuit breaker is OPEN.`
                    );
               } 

                this.state = "HALF_OPEN"
                console.log("circuit  doing a half request ")
            
            }
               try{
                const res = await req()
                this.onSuccess();
                return res;

               }catch(err){
                this.onfailed
                throw err;
               }
        
            }

    async onSuccess(){
             this.failureCount = 0;
          if (this.state === 'HALF_OPEN') {
               this.state = 'CLOSED';  // closing circuit breker  on success res 
               logger.info(`Circuit breaker CLOSED for ${this.serviceName}`);
          }
    }

    async onfailed(){
        this.failureCount++;

          if (this.failureCount >= this.threshold) {
               this.state = 'OPEN';  // opening  circuit breaker cuz the failure count of service is > threashold 
               this.nextAttempt = Date.now() + this.timeout;
               logger.error(
                    `Circuit breaker OPEN for ${this.serviceName}. Next attempt at ${new Date(this.nextAttempt).toISOString()}`
               );
          }
    }

}


const circuitBreakerStart = {
     userService: new CircuitBreaker('user-service'),
     searchService: new CircuitBreaker('search-service'),
     adminService: new CircuitBreaker('admin-service'),
     notificationService: new CircuitBreaker('notification-service'),
     bookingService: new CircuitBreaker('booking-service'),
     paymentService: new CircuitBreaker('payment-service'),
     inventoryService: new CircuitBreaker('inventory-service')
};


function createProxy(serviceName, serviceUrl) {
     const circuitBreaker = circuitBreakerStart[serviceName];

     if (!circuitBreaker) {
          throw new Error(`No circuit breaker found for service: ${serviceName}`);
     }

     return async (req, res, next) => {
          try {
               // Extract path (remove /api prefix only)
               // Gateway: /api/users/auth/login -> Service: /auth/login
               // Gateway: /api/users/user/profile -> Service: /user/profile
               const pathParts = req.path.split('/').filter(Boolean);
               // Remove 'users' (first part), keep the rest
               // ['users', 'auth', 'login'] -> ['auth', 'login'] -> '/auth/login'
               const servicePath = '/' + pathParts.slice(1).join('/');

               const result = await forwardRequest(
                    serviceUrl,
                    servicePath + (req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : ''),
                    req.method,
                    req.body,
                    req.headers,
                    circuitBreaker
               );

               // Forward response headers (except some)
               const excludeHeaders = ['connection', 'keep-alive', 'transfer-encoding', 'host'];
               Object.keys(result.headers).forEach((key) => {
                    if (!excludeHeaders.includes(key.toLowerCase())) {
                         res.setHeader(key, result.headers[key]);
                    }
               });

               // Send response
               res.status(result.status).json(result.data);
          } catch (err) {
               next(err);
          }
     };
}