const jwt = require('jwt-simple')
const moment = require('moment')
const config = require('../../config');
const roles = require('./roles');
let mongoose = require('mongoose');
const { map } = require('underscore');
let Tours = mongoose.model("Tours");
let External = mongoose.model("External_Booking");
let NotifyUser = require('../controllers/messages/lomodeboaMessagesController.js');
let NotifyDriver = require('../controllers/messages/lomodeboaMessagesController.js');
let reject = require('../controllers/externalBooking/lomodeboaBookingController.js');
var documentStatus = require('../../config/documentStatus.json');


function bookingCancel(){
   var serverTime = moment().format("YYYY-MM-DDTHH:mm:ss.SSS") + "Z";
   var dateSup = moment().utcOffset("+12:00").add(config.HOURS_TO_ACCEPT_BOOKING.value, "hours").format("YYYY-MM-DDTHH:mm:ss.SSS");

   console.log(`DRIVER RESPONSE TIMEOUT VALIDATION: CRON validation for unanswered booking requests. Server Date/Time: ${serverTime}`);
   console.log(`DRIVER RESPONSE TIMEOUT VALIDATION: Filtering External Request before: ${dateSup}`);

   var query = {
      "$and": [
        { "$expr": {"$lte": [ "date_created", new Date(dateSup) ]} },
        { "status" : "pending" }
      ]
    }

   //External.find(query).populate('id_company', '_id logo name email.email').populate('seats.booking_tracks.main_passanger', '_id logo name email.email')
   External.find(query).populate({ path: 'tickets.company_affiliate.tour.company', model: 'Companies_', select: '_id name' })
    .exec(function(err, extern) {
      if (err) {
        console.log('Error gettting External_Bookings for DRIVER RESPONSE TIMEOUT VALIDATION: ' + err.toString());
      } else {

        if (extern.length > 0){
          console.log(`DRIVER RESPONSE TIMEOUT VALIDATION:: There are [${extern.length}] External_bookings for validation in date range`);
          var dateTrackFormat;
          var dateTrackComparision;
          var tzone;
          var dateLimit;
          var rejectCounter =0;
          for (var i = 0; i < extern.length; i++) {
            tzone = extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.departure.timezone.zoneName;
            dateTrackFormat = extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.date_departure + " " + extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure;
            dateTrackComparision = moment(dateTrackFormat).format("YYYY-MM-DDTHH:mm:ss.SSS");

            dateLimit = getLimitDate(tzone, extern[i].date_created, dateTrackComparision);

            if (moment().tz(tzone) >= dateLimit){
              let data = {
                idTour: extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour._id,
                idBooking: extern[i].id_booking,
                status: documentStatus.REJECTAUTO,
                typeBooking:  (extern[i].tickets[extern[i].tickets.length -1].passanger_type == 'box' || extern[i].tickets[extern[i].tickets.length -1].passanger_type== 'folder') ? 'packages' : 'passanger'
              }
              rejectCounter +=  reject.automaticRejectedBooking(data) == true ? 1 : 0;
              var subForUser = (extern[i].tickets[extern[i].tickets.length -1].passanger_type == 'box' || extern[i].tickets[extern[i].tickets.length -1].passanger_type== 'folder') ? 'AUT_CR_BOOKING_REJECT_CLIENT' : 'AUT_BOOKING_REJECT_CLIENT';
              var subForDriver =(extern[i].tickets[extern[i].tickets.length -1].passanger_type == 'box' || extern[i].tickets[extern[i].tickets.length -1].passanger_type== 'folder') ? 'AUT_CR_BOOKING_REJECT_DRIVER' : 'AUT_BOOKING_REJECT_DRIVER';

              var reqUser ={
                "sender" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company._id,
                "senderName" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company.name,
                "receiver" : extern[i].client.company, //////AGREGAR
                "idTour" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour._id,
                "departure" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure,
                "dateTour" : moment(extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.date_departure+ " " + extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure).format() ,
                "idTrack" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track._id,   //////AGREGAR
                "origin" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.departure.city,
                "arrival" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.city,
                "zoneName" : tzone,
                "typeMessage" : subForUser,
                "idBooking" : extern[i].id_booking,
              };
              var reqDriver ={
                "sender" : extern[i].client.company,
                "senderName" : extern[i].client.name,
                "receiver" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.company._id,
                "idTour" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour._id,
                "departure" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure,
                "dateTour" : moment (extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.date_departure + " " + extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.time_departure).format(),
                "idTrack" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track._id,   //////AGREGAR
                "origin" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.departure.city,
                "arrival" : extern[i].tickets[extern[i].tickets.length -1].company_affiliate.tour.track.arrival.city,
                "zoneName" : tzone,
                "typeMessage" : subForDriver,
                "idBooking" : extern[i].id_booking,
              };

                  if(reqUser.receiver !== undefined && reqUser.sender !== undefined){
                    NotifyUser.newNotificationFunction(reqUser);
                  }

                  if(reqDriver.receiver !== undefined && reqDriver.sender!== undefined){
                    NotifyDriver.newNotificationFunction(reqDriver);
                  }
            }
          }
          console.log(`DRIVER RESPONSE TIMEOUT VALIDATION:: [${rejectCounter}] Bookings were rejected`);
        }else{
          console.log('DRIVER RESPONSE TIMEOUT VALIDATION:: There are no External_Bookings for evaluation', extern);
        }

      };
   });



}

function getLimitDate(zoneName, dateCreated, dateTrack){
  /////dateCreated is type DATE//////
  currDate = moment(dateCreated).tz(zoneName);
  //console.log("DATECREATED string: ", currDate);
  endDate= moment(dateTrack);
  //console.log("ENDDATE string: ", endDate);
  //console.log("NOW string: " + moment().format());
  duration = moment.duration(endDate.diff(currDate));
  hours = duration.asHours();
  //console.log("Hours: " , hours);
  if (hours>=config.HOURS_TO_ACCEPT_BOOKING.condition){
    //limitDate = moment(currDate).add(config.HOURS_TO_ACCEPT_BOOKING.value,'hours').format("YYYY-MM-DDTHH:mm:ss.SSS") + "Z";
    limitDate = moment(currDate).add(config.HOURS_TO_ACCEPT_BOOKING.value,'hours');
    //console.log("DATELIMIT 12: ", limitDate);
     
  }else{
    //limitDate = moment(currDate).add((hours * config.HOURS_TO_ACCEPT_BOOKING.default),'hours').format("YYYY-MM-DDTHH:mm:ss.SSS") + "Z";
    limitDate = moment(currDate).add((hours * config.HOURS_TO_ACCEPT_BOOKING.default),'hours');
    //console.log("DATELIMIT avg: ", limitDate);
  }
  return limitDate;
}

exports.bookingCancel = bookingCancel;
