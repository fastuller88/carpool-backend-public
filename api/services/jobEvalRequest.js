const jwt = require('jwt-simple')
const moment = require('moment')
const config = require('../../config');
const roles = require('./roles');
let mongoose = require('mongoose');
const { map } = require('underscore');
let External = mongoose.model("External_Booking");
let ExternalUp = mongoose.model("External_Booking");
let NotifyUser = require('../controllers/messages/lomodeboaMessagesController.js');
let NotifyDriver = require('../controllers/messages/lomodeboaMessagesController.js');
var documentStatus = require('../../config/documentStatus.json');


function evaluationRequests(){
   var serverTime = moment().format();
   var dateSup = moment().utcOffset("+12:00").format("YYYY-MM-DDTHH:mm:ss.SSS");

   console.log(`EVALUATION REQUESTS: CRON Mailing for evaluation request starts. Server Date/Time: ${serverTime}`);
   console.log(`EVALUATION REQUESTS: Filtering limit: ${dateSup}`);

   var query = {
    "$and": [
      { "$expr": {"$lte": [ "date_created", new Date(dateSup) ]} },
      { "eval_req_sent" : false }
    ]
  }

  External.find(query).populate({ path: 'tickets.company_affiliate.tour.company', model: 'Companies_', select: '_id name' })
    .exec(function(err, extern) {
      if (err) {
        console.log('Error gettting external bookings for mailing evaluation request: ' + err.toString());
      } else {
        if (extern.length > 0){
          console.log(`EVALUATION REQUESTS: There are [${extern.length}] Bookings in date range to analize`);
          for (var i = 0; i < extern.length; i++) {
            try {
              var dateTrackFormat;
              var tzone;
              var dateLimit;
              var evalCounter =0;
              tzone = extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.timezone.zoneName;
              dateTrackFormat = extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.date_departure + " " + extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure;
  
              //dateLimit = moment(dateTrackFormat).tz(tzone).add(extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.duration, 'seconds');
              dateLimit = moment.tz(dateTrackFormat, tzone).add(extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.duration, 'seconds');
  
              if (moment().tz(tzone) >= dateLimit){
                if (extern[i].status == documentStatus.CANCELLED){
                  var reqUser ={
                    "sender" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company._id,
                    "senderName" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company.name,
                    "receiver" : extern[i].client.company,
                    "idTour" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour._id,
                    "departure" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure,
                    "dateTour" : moment.tz((extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.date_departure+ " " + extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure), tzone).format() ,
                    "idTrack" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track._id,
                    "origin" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.departure.city,
                    "arrival" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.city,
                    "zoneName" : tzone,
                    "typeMessage" : "EVAL_REQ_CLIENT_CANCELLED",
                    "idBooking" : extern[i].id_booking,
                  };
                  NotifyUser.newNotificationFunction(reqUser);
                  ExternalUp.findOneAndUpdate({ "_id": extern[i]._id }, {$set: { "eval_req_sent": true }}).exec();
                  evalCounter ++;
                }else if (extern[i].status == documentStatus.VALID){
                  var reqUser ={
                    "sender" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company._id,
                    "senderName" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company.name,
                    "receiver" : extern[i].client.company,
                    "idTour" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour._id,
                    "departure" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure,
                    "dateTour" : moment.tz((extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.date_departure+ " " + extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure), tzone).format() ,
                    "idTrack" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track._id,
                    "origin" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.departure.city,
                    "arrival" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.city,
                    "zoneName" : tzone,
                    "typeMessage" : "EVAL_REQ_CLIENT",
                    "idBooking" : extern[i].id_booking,
                  };
                  var reqDriver ={
                    "sender" : extern[i].client.company,
                    "senderName" : extern[i].client.name,
                    "receiver" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company._id,
                    "idTour" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour._id,
                    "departure" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure,
                    "dateTour" : moment.tz((extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.date_departure + " " + extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure), tzone).format(),
                    "idTrack" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track._id,
                    "origin" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.departure.city,
                    "arrival" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.city,
                    "zoneName" : tzone,
                    "typeMessage" : "EVAL_REQ_DRIVER",
                    "idBooking" : extern[i].id_booking,
                  };

                  if(reqUser.receiver !== undefined && reqUser.sender !== undefined){
                    console.log("sending notifi to user");
                    NotifyUser.newNotificationFunction(reqUser);
                  }

                  if(reqDriver.receiver !== undefined && reqDriver.sender!== undefined){
                    console.log("sending notifi to driver");
                    NotifyDriver.newNotificationFunction(reqDriver);
                  }

                  ExternalUp.findOneAndUpdate({ "_id": extern[i]._id }, {$set: { "eval_req_sent": true }}).exec();;
                  evalCounter ++;
                }
              }
            } catch (error) {
              console.log(`EVALUATION REQUESTS: ERROR: ${error} IN External_Booking ID: ${extern[i]._id}`);
            }
          } 
          console.log(`EVALUATION REQUESTS: [${evalCounter} Evaluation requests were sent`);
        }else{
          console.log('EVALUATION REQUESTS: There are no Bookings for evaluation');
        }

      };
   });



}

exports.evaluationRequests = evaluationRequests;
