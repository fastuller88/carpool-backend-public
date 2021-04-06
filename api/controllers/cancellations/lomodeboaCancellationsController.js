"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require('moment-timezone');

let Company = mongoose.model("Companies_");
let CompanyMailing = mongoose.model("Companies_");
let Messages = mongoose.model("Messages");
let MessagesList = mongoose.model("Messages");
let Tours = mongoose.model("Tours");
let ToursUp = mongoose.model("Tours");
let External = mongoose.model("External_Booking");
var answerCodes = require('../../../config/answer_codes.json');
var documentStatus = require('../../../config/documentStatus.json');
let reject = require('../../controllers/externalBooking/lomodeboaBookingController.js');
let NotifyUser = require('../../controllers/messages/lomodeboaMessagesController.js');
let NotifyDriver = require('../../controllers/messages/lomodeboaMessagesController.js');

let TimeTable = require('../../controllers/lomodeboaTimeTableController.js');

let Settings = mongoose.model("Settings");
let CompanySystem = mongoose.model("Companies_");
var mailCodes = require('../../../config/mailnotification_codes.json');
var mailService = require('../../services/mail');
var mailContent = require('../../services/contentMail');
const config = require('../../../config');
const { anySeries } = require("async");
const { response, query } = require("express");

exports.cancelTour = function(req, res) {
  console.log("CANCELLING TOUR... ");
  var data = req.body;
  var counter = {rejUsers: 0, cancelUsers: 0, rejBoxes: 0, cancelBoxes: 0, rejFolders: 0, cancelFolders: 0, sanction: false}
  //Tours.findOneAndUpdate({ _id: data.idTour },{ $set: {"cancelled" : true} }, { new: true }).populate('id_company', '_id name')
  Tours.findOne({ _id: data.idTour }).populate('id_company', '_id name')
    .exec(function(err, tour){
    if (err) {
      console.log('Error: ' + err.toString());
      res.send(err);
    } else {
      if (tour!=null){
        var currDate = moment();
        var endDate= moment(tour.date);
        var duration = moment.duration(endDate.diff(currDate));
        var hours = duration.asHours();
  
        ///////Tour cannot be cancelled after limit hour////////
        if (hours > config.HOURS_TO_CANCEL || !existsAcceptedBookings(tour)){
          var rej;
          var notifUser;
          ////////Used in order to sent just one notification per user, main_passanger
          var alreadySent = [];
          var mapa = new Map(mapTracks(tour.route.tracks));
          ////////Process for PASSENGERS/////////////
          if (tour.seats.length > 0){
            for (var i = 0; i < tour.seats.length; i++) {
              for (var j = 0; j < tour.seats[i].booking_tracks.length; j++) {
                rej = {
                  idTour: data.idTour,
                  idBooking: tour.seats[i].booking_tracks[j].id_booking,
                  typeBooking: 'passanger',
                  status: ""
                }
                notifUser ={
                  "sender" : tour.id_company._id,
                  "senderName" : tour.id_company.name,
                  "receiver" : tour.seats[i].booking_tracks[j].main_passanger,
                  "idTour" : tour._id,
                  "departure" : tour.departure,
                  "dateTour" : tour.date,
                  "idTrack" : tour.seats[i].booking_tracks[j]._id,
                  "origin" : mapa.get(tour.seats[i].booking_tracks[j].track).origin,
                  "arrival" : mapa.get(tour.seats[i].booking_tracks[j].track).arrival,
                  "zoneName" : mapa.get(tour.seats[i].booking_tracks[j].track).zoneName,
                  "typeMessage" : "",
                  "idBooking" : tour.seats[i].booking_tracks[j].id_booking,
                };
                if (tour.seats[i].booking_tracks[j].status == documentStatus.PAID && tour.seats[i].booking_tracks[j].req_status == documentStatus.SENT){
                  rej.status = documentStatus.REJECT;
                  counter.rejUsers +=1;
                  notifUser.typeMessage= "BOOKING_REJECT_CLIENT";
                  if (!alreadySent.includes(tour.seats[i].booking_tracks[j].main_passanger.toString())){
                    reject.automaticRejectedBooking(rej);
                    NotifyUser.newNotificationFunction(notifUser);
                    alreadySent.push(tour.seats[i].booking_tracks[j].main_passanger.toString());
                  }
                }else if (tour.seats[i].booking_tracks[j].status == documentStatus.PAID && tour.seats[i].booking_tracks[j].req_status == documentStatus.OK){
                  rej.status = documentStatus.CANCELLED;
                  counter.cancelUsers +=1;
                  notifUser.typeMessage= "TOUR_CANCELLED_USER";
                  counter.sanction =true;
                  if (!alreadySent.includes(tour.seats[i].booking_tracks[j].main_passanger.toString())){
                    reject.automaticRejectedBooking(rej);
                    NotifyUser.newNotificationFunction(notifUser);
                    alreadySent.push(tour.seats[i].booking_tracks[j].main_passanger.toString());
                  }
                }
              }
            }
          }
          ////////Process for BOXES/////////////
          if (tour.boxes.length > 0){
            for (var i = 0; i < tour.boxes.length; i++) {
              for (var j = 0; j < tour.boxes[i].booking_tracks.length; j++) {
                rej = {
                  idTour: data.idTour,
                  idBooking: tour.boxes[i].booking_tracks[j].id_booking,
                  typeBooking: 'packages',
                  status: ""
                }
                notifUser ={
                  "sender" : tour.id_company._id,
                  "senderName" : tour.id_company.name,
                  "receiver" : tour.boxes[i].booking_tracks[j].main_passanger,
                  "idTour" : tour._id,
                  "departure" : tour.departure,
                  "dateTour" : tour.date,
                  "idTrack" : tour.boxes[i].booking_tracks[j]._id,
                  "origin" : mapa.get(tour.boxes[i].booking_tracks[j].track).origin,
                  "arrival" : mapa.get(tour.boxes[i].booking_tracks[j].track).arrival,
                  "zoneName" : mapa.get(tour.boxes[i].booking_tracks[j].track).zoneName,
                  "typeMessage" : "",
                  "idBooking" : tour.boxes[i].booking_tracks[j].id_booking,
                };
                if (tour.boxes[i].booking_tracks[j].status == documentStatus.PAID && tour.boxes[i].booking_tracks[j].req_status == documentStatus.SENT){
                  rej.status = documentStatus.REJECT;
                  counter.rejBoxes +=1;
                  notifUser.typeMessage= "CR_BOOKING_REJECT_CLIENT";
                  if (!alreadySent.includes(tour.boxes[i].booking_tracks[j].main_passanger.toString())){
                    reject.automaticRejectedBooking(rej);
                    NotifyUser.newNotificationFunction(notifUser);
                    alreadySent.push(tour.boxes[i].booking_tracks[j].main_passanger.toString());
                  }
                }else if (tour.boxes[i].booking_tracks[j].status == documentStatus.PAID && tour.boxes[i].booking_tracks[j].req_status == documentStatus.OK){
                  rej.status = documentStatus.CANCELLED;
                  counter.cancelBoxes +=1;
                  notifUser.typeMessage= "TOUR_CANCELLED_USER";
                  counter.sanction =true;
                  if (!alreadySent.includes(tour.boxes[i].booking_tracks[j].main_passanger.toString())){
                    reject.automaticRejectedBooking(rej);
                    NotifyUser.newNotificationFunction(notifUser);
                    alreadySent.push(tour.boxes[i].booking_tracks[j].main_passanger.toString());
                  }         
                }
              }
            }
          }
          ////////Process for FOLDERS/////////////
          if (tour.folders.length > 0){
            for (var i = 0; i < tour.folders.length; i++) {
              for (var j = 0; j < tour.folders[i].booking_tracks.length; j++) {
                rej = {
                  idTour: data.idTour,
                  idBooking: tour.folders[i].booking_tracks[j].id_booking,
                  typeBooking: 'packages',
                  status: ""
                }
                notifUser ={
                  "sender" : tour.id_company._id,
                  "senderName" : tour.id_company.name,
                  "receiver" : tour.folders[i].booking_tracks[j].main_passanger,
                  "idTour" : tour._id,
                  "departure" : tour.departure,
                  "dateTour" : tour.date,
                  "idTrack" : tour.folders[i].booking_tracks[j]._id,
                  "origin" : mapa.get(tour.folders[i].booking_tracks[j].track).origin,
                  "arrival" : mapa.get(tour.folders[i].booking_tracks[j].track).arrival,
                  "zoneName" : mapa.get(tour.folders[i].booking_tracks[j].track).zoneName,
                  "typeMessage" : "",
                  "idBooking" : tour.folders[i].booking_tracks[j].id_booking,
                };
                if (tour.folders[i].booking_tracks[j].status == documentStatus.PAID && tour.folders[i].booking_tracks[j].req_status == documentStatus.SENT){
                  rej.status = documentStatus.REJECT;
                  counter.rejFolders +=1;
                  notifUser.typeMessage= "CR_BOOKING_REJECT_CLIENT";
                  if (!alreadySent.includes(tour.folders[i].booking_tracks[j].main_passanger.toString())){
                    reject.automaticRejectedBooking(rej);
                    NotifyUser.newNotificationFunction(notifUser);
                    alreadySent.push(tour.folders[i].booking_tracks[j].main_passanger.toString());
                  }
                }else if (tour.folders[i].booking_tracks[j].status == documentStatus.PAID && tour.folders[i].booking_tracks[j].req_status == documentStatus.OK){
                  rej.status = documentStatus.CANCELLED;
                  counter.cancelFolders +=1;
                  notifUser.typeMessage= "TOUR_CANCELLED_USER";
                  counter.sanction =true;
                  if (!alreadySent.includes(tour.folders[i].booking_tracks[j].main_passanger.toString())){
                    reject.automaticRejectedBooking(rej);
                    NotifyUser.newNotificationFunction(notifUser);
                    alreadySent.push(tour.folders[i].booking_tracks[j].main_passanger.toString());
                  }
                }
              }
            }
          }
          console.log("ARREGLO:  ", alreadySent);
          /////////////Registering Cancelled_tour in Company Driver- Just in case there was confirmed passenger or packages////////////
          if (counter.sanction){
            Company.updateOne({ _id: tour.id_company._id }, { $push: { cancelled_tours: {"date" : moment().format(), "id_tour" : tour._id, "reason" : data.reason} } }, (errCom, compan) => {
              if (errCom) {
                console.log('Error: Setting data about Cancelled_tour of Driver' + answerCodes.COMPANY_UP_ERROR.message + errCom.toString());
                res.send(errCom);
              }
            });
          }
          /////////////////////////////////////////////
          /////////////Notification for DRIVER/////////
          Settings.findOne({name: "id_app"}, function(err, settings) {
            if (err){
                console.log("ERR: Getting Settings for system User for driver notification in Tour Cancelling: " +err.toString());
            }else{
              if (settings!=null){
                CompanySystem.findOne({_id: settings.value}, function(errSys, compSys) {
                  if (errSys){
                      console.log("ERR: Getting Company Stting user for driver notification in Tour Cancelling: " +errSys.toString());
                  }else{
                    if (compSys!=null){
                      var cities = ['',''];
                      var spl = tour.route.trayecto;
                      cities = spl.split('-');
  
                      var setNotification ={
                        "sender" : compSys._id,
                        "senderName" : compSys.name,
                        "receiver" : tour.id_company._id,
                        "idTour" : tour._id,
                        "departure" : tour.departure,
                        "dateTour" : tour.date,
                        "idTrack" : "",
                        "origin" : cities[0],
                        "arrival" : cities[1],
                        "zoneName" : "America/Guayaquil",
                        "typeMessage" : 'TOUR_CANCELLED_DRIVER',
                        "idBooking" : "",
                      };
                      NotifyDriver.newNotificationFunction(setNotification);
                    }else{
                      console.log("Error system company not found");
                    }
                  }
                });
              }else{
                console.log("Error System Setting not found");
              }
            }
          });
          /////sets cancelled tour
          ToursUp.findOneAndUpdate({ _id: data.idTour },{ $set: {"cancelled" : true}}).exec(function(err, tour){
            if (err) {
              console.log('Error: ' + err.toString());
              res.send(err);
            }});
          //////////////////////////////////
          console.log(`CANCELLING TOUR: Rejected: ${counter.rejUsers} Users, ${counter.rejBoxes} Boxes, ${counter.rejFolders} folders`);
          console.log(`CANCELLING TOUR: Cancelled: ${counter.cancelUsers} Users, ${counter.cancelBoxes} Boxes, ${counter.cancelFolders} folders`);
          console.log(answerCodes.OK.message);
          TimeTable.updateTotalTours(tour.id_company._id, -1);
          res.status(200).send({ code: answerCodes.OK.code, message: answerCodes.OK.message, data: counter});
        }else{
          res.status(200).send({ code: answerCodes.TOUR_CANCEL_TIME_EXCEEDED.code, message: answerCodes.TOUR_CANCEL_TIME_EXCEEDED.message});
        }
      }else{
        console.log(answerCodes.TOUR_NOT_FOUND.message);
        res.status(500).send({ code: answerCodes.TOUR_NOT_FOUND.code, message: answerCodes.TOUR_NOT_FOUND.message});
      }
    }
  });
};




/////////////////FUNCTIONS//////////////////

function mapTracks(arr){
  var m = new Map();
  for (var i = 0; i < arr.length; i++){
    var dep = moment(arr[i].shortdate+" "+arr[i].departure).tz(arr[i].lugar_origen.timezone.zoneName).format();
    console.log("DEP: " + dep);
    m.set(arr[i].tramo, {'zoneName': arr[i].lugar_origen.timezone.zoneName, 'departure': dep, 'departureTime': arr[i].departure, 'id': arr[i].id, 'origin': arr[i].lugar_origen.city, 'arrival' : arr[i].lugar_destino.city});
  }
  return m;
}

function existsAcceptedBookings (tour){
  if (tour.seats.length > 0){
    for (var i = 0; i < tour.seats.length; i++) {
      for (var j = 0; j < tour.seats[i].booking_tracks.length; j++) {
        if (tour.seats[i].booking_tracks[j].req_status == documentStatus.OK) return true;
      }
    }
  }
  if (tour.boxes.length > 0){
    for (var i = 0; i < tour.boxes.length; i++) {
      for (var j = 0; j < tour.boxes[i].booking_tracks.length; j++) {
        if (tour.boxes[i].booking_tracks[j].req_status == documentStatus.OK) return true;
      }
    }
  }
  if (tour.folders.length > 0){
    for (var i = 0; i < tour.folders.length; i++) {
      for (var j = 0; j < tour.folders[i].booking_tracks.length; j++) {
        if (tour.folders[i].booking_tracks[j].req_status == documentStatus.OK) return true;
      }
    }
  }

  return false;
}