var app = require('./app');
const config = require('./config');
var port = config.PORT;
var https = require('https');
var fs = require('fs');
const server = app.listen(port);
var cron = require('node-cron');
var jobs = require('./api/services/jobEvalRequest.js');
var cronCancel = require('node-cron');
var jobBookingCancel = require('./api/services/jobBookingCancel.js')
const moment = require('moment-timezone');




/////////CRON JOB mailing requesting evaluation ///////////////////

cron.schedule('0 8,20 * * *', jobs.evaluationRequests, {
    scheduled: true,
    timezone: "America/Lima"
});
// cron.schedule('* * * * *', jobs.evaluationRequests);


///////CRON JOB booking cancel  ///////////////////////////////////

cronCancel.schedule('5 * * * *', jobBookingCancel.bookingCancel);

/*var sum = moment("2020-09-27 15:00").tz("America/New_York").add(15320.4,'seconds');
var curr = moment("2020-09-27 22:00").tz("America/New_York");
console.log("demo : ", moment().tz("America/New_York"));
console.log("DateSumm " ,sum );
console.log("DateCurr " , curr);
console.log("IF: ", curr >= sum);
console.log("New Format: " , moment.tz("2020-09-27 22:00", "America/New_York"));*/


const io = require('socket.io')(server, {
    log: false,
    agent: false,
    // origins: 'https://www.vayallevando.com, https://vayallevando.com',
    transports: ['websocket', 'polling'] // Fix CORS error!
});

var mongoose = require("mongoose");
let Messages = mongoose.model("Messages");

io.origins('*:*')

io.sockets.on('connection', function(socket) {
    socket.on('disconnect', function() {
        console.log("++++++++++++++++++++ a user disconnect con socket id: " + socket.id);
        socket.broadcast.emit('userDisconnect', { user: socket.id });
    });

    console.log("++++++++++++++++++++ a user connected con socket id: " + socket.id);
    io.emit('userJoin', { user: socket.id });

    socket.on('ROOM', function(room) {
        console.log("******************** user connected in room " + room)
        socket.join(room.toString());
        io.emit('USER_JOINED', { user: socket.id, room: room });
    });

    socket.on('SEND_MESSAGE', function(data) {
        if (data.seat) {
            console.log(data)
            console.log("--------------------- asiento " + data.seat.seat.number + "para el room " + data.room);
            io.in(data.room).emit('MESSAGE', data.seat.seat);
            //socket.broadcast.to(room).emit('MESSAGE', data);
        } else {
            io.in(data.room).emit('MESSAGE', {});
        }
    });

    socket.on('SEND_CHAT', function(data) {
        if (data) {
            console.log(data)
            console.log("-------------------mandando chat al room" + data.room);
            io.in(data.room).emit('CHAT', data);
        } else {
            io.in(data.room).emit('CHAT', data.message);
        }
    });
});




// app.post("/subscribe", (req, res) => {
//   // Get pushSubscription object
//   const subscription = req.body;

//   // Send 201 - resource created
//   res.status(201).json({});

//   // Create payload
//   const payload = JSON.stringify({ title: "Push Test" });

//   // Pass object into sendNotification
//   webpush
//     .sendNotification(subscription, payload)
//     .catch(err => console.error(err));
// });






// var CronJob = require('cron').CronJob;  
// new CronJob('* * * * * *', function() {  
//     console.log('This is a test batch job started at ' + new Date());  
// }, null, true, '');  






/*
var credentials = {
  key: fs.readFileSync("./ssl/mitierra.key", 'utf8'), //la clave SSL, que es el primer archivo que generamos ;)
  cert: fs.readFileSync("./ssl/mitierra.cert", 'utf8') //el certificado
};

var httpsServer = https.createServer(credentials, app);
httpsServer.listen(3000);
*/
console.log('Escuchando por el puerto: ' + port);

