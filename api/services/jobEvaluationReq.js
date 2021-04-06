const jwt = require('jwt-simple')
const moment = require('moment')
const config = require('../../config');
const roles = require('./roles');
let mongoose = require('mongoose');
const { map } = require('underscore');
let Tours = mongoose.model("Tours");
let NotifyUser = require('../controllers/messages/lomodeboaMessagesController.js');
let NotifyDriver = require('../controllers/messages/lomodeboaMessagesController.js');


function evaluationRequests(){
   var serverTime = moment().format();
   var linf = moment().utcOffset("-12:00").subtract(1, "days").format("YYYY-MM-DDTHH:mm:ss.SSS") + "Z";
   var lsup = moment().utcOffset("+12:00").subtract(1, "days").format("YYYY-MM-DDTHH:mm:ss.SSS") + "Z";

   console.log(`EVALUATION REQUESTS: CRON Mailing for evaluation request starts. Server Date/Time: ${serverTime}`);
   console.log(`EVALUATION REQUESTS: Filtering Start: ${linf}`);
   console.log(`EVALUATION REQUESTS: Filtering End: ${lsup}`);
   //var abrev = moment("2020-08-17T23:00:00-06:00").tz.guess();
   //var abrev = moment.tz.guess();
   //var d ="2020-08-17T23:00:00-06:00";
   //var abrev = moment.utc(d).toDate().getTimezoneOffset();
   //var abrev2 = moment.tz.zone().abbr(abrev);
   //var abrev2 = moment.tz(d, "UTC")
   //var abrev2 = moment().utcOffset("-11:00").format();
   //var abrev3 = moment().utcOffset("+12:00").format();
   //console.log("ABREV: " + abrev);
   //console.log("inf: " + abrev2);
   //console.log("sup: " + abrev3);
   //console.log("inf-1: " + linf);
   //console.log("sup-1: " + lsup);
   var query = {
      "$and": [
        { "$expr": {"$gte": [{ "$dateFromString": { "dateString": "$shortdate" }}, new Date(linf) ]} },
        { "$expr": {"$lt": [{ "$dateFromString": { "dateString": "$shortdate" }}, new Date(lsup) ]} }
      ]
    }

   Tours.find(query).populate('id_company', '_id logo name email.email').populate('seats.booking_tracks.main_passanger', '_id logo name email.email')
    .exec(function(err, tours) {
      if (err) {
        console.log('Error gettting tours for mailing evaluation request: ' + err.toString());
      } else {
         //console.log("Contador query: " + tours.toString());
        if (tours.length > 0){
          console.log(`EVALUATION REQUESTS: There are [${tours.length}] TOURS for in date range to analize`);

          for (var i = 0; i < tours.length; i++) {
            try {
              var mapa = new Map(mapTracks(tours[i].route.tracks));
              //console.log("MAPA: " + mapa.get('Cuenca - Loja').zoneName);
              for (var j = 0; j < tours[i].seats.length; j++) {
                for (var k = 0; k < tours[i].seats[j].booking_tracks.length; k++) {
                  var dateCompareInf = moment().tz(mapa.get(tours[i].seats[j].booking_tracks[k].track).zoneName).subtract(1,'days').format();
                  var dateCompareSup = moment().tz(mapa.get(tours[i].seats[j].booking_tracks[k].track).zoneName).format();
                  var tripDate = mapa.get(tours[i].seats[j].booking_tracks[k].track).departure
                  console.log('INF: ' + dateCompareInf);
                  console.log('SUP: ' + dateCompareSup);
                  console.log('CUR: ' + tripDate);
                  if (tripDate > dateCompareInf && tripDate < dateCompareSup && tours[i].seats[j].booking_tracks[k].status=='paid' && tours[i].seats[j].booking_tracks[k].req_status=='ok'){
                    console.log('entra');
                    //Create
                    var reqUser ={
                      "sender" : tours[i].id_company._id,
                      "senderName" : tours[i].id_company.name,
                      "receiver" : tours[i].seats[j].booking_tracks[k].main_passanger._id,
                      "idTour" : tours[i]._id,
                      "departure" : mapa.get(tours[i].seats[j].booking_tracks[k].track).departureTime,
                      "dateTour" : mapa.get(tours[i].seats[j].booking_tracks[k].track).departure,
                      "idTrack" : mapa.get(tours[i].seats[j].booking_tracks[k].track).id,
                      "origin" : mapa.get(tours[i].seats[j].booking_tracks[k].track).origin,
                      "arrival" : mapa.get(tours[i].seats[j].booking_tracks[k].track).arrival,
                      "zoneName" : mapa.get(tours[i].seats[j].booking_tracks[k].track).zoneName,
                      "typeMessage" : "EVAL_REQ_CLIENT",
                      "idBooking" : "",
                    };
                    var reqDriver ={
                      "sender" : tours[i].seats[j].booking_tracks[k].main_passanger._id,
                      "senderName" : tours[i].seats[j].booking_tracks[k].main_passanger.name,
                      "receiver" : tours[i].id_company._id,
                      "idTour" : tours[i]._id,
                      "departure" : mapa.get(tours[i].seats[j].booking_tracks[k].track).departureTime,
                      "dateTour" : mapa.get(tours[i].seats[j].booking_tracks[k].track).departure,
                      "idTrack" : mapa.get(tours[i].seats[j].booking_tracks[k].track).id,
                      "origin" : mapa.get(tours[i].seats[j].booking_tracks[k].track).origin,
                      "arrival" : mapa.get(tours[i].seats[j].booking_tracks[k].track).arrival,
                      "zoneName" : mapa.get(tours[i].seats[j].booking_tracks[k].track).zoneName,
                      "typeMessage" : "EVAL_REQ_DRIVER",
                      "idBooking" : "",
                    };
                    NotifyUser.newNotificationFunction(reqUser);
                    NotifyDriver.newNotificationFunction(reqDriver);

                  }else if (tripDate > dateCompareInf && tripDate < dateCompareSup && tours[i].seats[j].booking_tracks[k].status=='paid' && tours[i].seats[j].booking_tracks[k].req_status=='cancelled') {
                    var reqUser ={
                      "sender" : tours[i].id_company._id,
                      "senderName" : tours[i].id_company.name,
                      "receiver" : tours[i].seats[j].booking_tracks[k].main_passanger._id,
                      "idTour" : tours[i]._id,
                      "departure" : mapa.get(tours[i].seats[j].booking_tracks[k].track).departureTime,
                      "dateTour" : mapa.get(tours[i].seats[j].booking_tracks[k].track).departure,
                      "idTrack" : mapa.get(tours[i].seats[j].booking_tracks[k].track).id,
                      "origin" : mapa.get(tours[i].seats[j].booking_tracks[k].track).origin,
                      "arrival" : mapa.get(tours[i].seats[j].booking_tracks[k].track).arrival,
                      "zoneName" : mapa.get(tours[i].seats[j].booking_tracks[k].track).zoneName,
                      "typeMessage" : "EVAL_REQ_CLIENT_CANCELLED",
                      "idBooking" : "",
                    };
                    NotifyUser.newNotificationFunction(reqUser);
                  }
                  
                }
              }

            } catch (error) {
              console.log(`EVALUATION REQUESTS: ERROR: ${error} IN tourID: ${tours[i]._id}`);
            }
          }
          //console.log("Contador: " + tours[0].seats[0].booking_tracks[0].main_passanger.name);
          //console.log("Contador: " + tours[0].seats[0].booking_tracks[0].main_passanger.email.email);
        }else{
          console.log('EVALUATION REQUESTS: There are no TOURS for evaluation');
        }

      };
   });



}

function mapTracks(arr){
  var m = new Map();
  for (var i = 0; i < arr.length; i++){
    var dep = moment(arr[i].shortdate+" "+arr[i].departure).tz(arr[i].lugar_origen.timezone.zoneName).format();
    console.log("DEP: " + dep);
    m.set(arr[i].tramo, {'zoneName': arr[i].lugar_origen.timezone.zoneName, 'departure': dep, 'departureTime': arr[i].departure, 'id': arr[i].id, 'origin': arr[i].lugar_origen.city, 'arrival' : arr[i].lugar_destino.city});
  }
  return m;
}

exports.evaluationRequests = evaluationRequests;





   /*Tours.find(query).populate('id_company', '_id logo name email.email').populate('seats.booking_tracks.main_passanger', '_id logo name email.email')
    .map( d => 
    Object.assign(
      d,
      {
        "seats.booking_tracks": d.seats.booking_tracks.map( c => 
          Object.assign(c,   
            { "track_detail": d.route.tracks.map(p => p.lugar_destino)[d.route.tracks.map(p => p.tramo).indexOf(c.seats.booking_tracks.track)] }
          )
        )
      }
    )
  ).exec(function(err, tours) {
    if (err) {
      console.log('Error gettting tours for mailing evaluation request: ' + err.toString());
    } else {
       console.log("Contador query: " + tours.toString());

       //console.log("Contador: " + tours[0].seats[0].booking_tracks[0].main_passanger.name);
       //console.log("Contador: " + tours[0].seats[0].booking_tracks[0].main_passanger.email.email);
    };
 });*/  