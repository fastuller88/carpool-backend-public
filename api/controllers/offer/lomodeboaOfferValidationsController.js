"use strict";
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment-timezone");
let Company = mongoose.model("Companies_");
let Tour = mongoose.model("Tours");
let TourUpdate = mongoose.model("Tours");
const config = require("../../../config");
let answerCodes = require("../../../config/answer_codes.json");
let NotifyUser = require("../../controllers/messages/lomodeboaMessagesController.js");
let NotifyDriver = require("../../controllers/messages/lomodeboaMessagesController.js");
var documentStatus = require("../../../config/documentStatus.json");

exports.addTourOffer = function (req, res) {
  const data = req.body;
  console.log("Validating New offer in Tour of User...");

  Tour.findOne({ _id: data.idTourUser })
    .populate("id_company", "_id name last_name")
    .exec(function (err, tour) {
      if (err) {
        console.log("Error: ", err);
        res
          .status(500)
          .send({
            code: answerCodes.ERROR_GENERICO.code,
            message: err.toString(),
          });
      } else if (tour != null && tour != "") {
        if (tour.offers.accepted) {
          // An invitation (offer) was already accepted
          console.log(answerCodes.TOUR_OFFER_ALREADY_ACCEPTED.message);
          res
            .status(200)
            .send({
              code: answerCodes.TOUR_OFFER_ALREADY_ACCEPTED.code,
              message: answerCodes.TOUR_OFFER_ALREADY_ACCEPTED.message,
            });
        } else if (
          tour.offers.invitations.length >= config.MAX_TOUR_OFFERS_AMOUNT
        ) {
          // Invitations amount exceeded
          console.log(answerCodes.TOUR_OFFERS_EXCEEDED.message);
          res
            .status(200)
            .send({
              code: answerCodes.TOUR_OFFERS_EXCEEDED.code,
              message: answerCodes.TOUR_OFFERS_EXCEEDED.message,
            });
        } else if (
          tour.offers.invitations.some((inv) => inv.tour == data.idTourDriver)
        ) {
          //Checks if exists an inivitation made for this tour
          console.log(answerCodes.TOUR_OFFER_EXISTS.message);
          res
            .status(200)
            .send({
              code: answerCodes.TOUR_OFFER_EXISTS.code,
              message: answerCodes.TOUR_OFFER_EXISTS.message,
            });
        } else {
          let newInvitation = {
            company: data.company,
            tour: data.idTourDriver,
            date_invitation: data.dateOffer,
            status: documentStatus.PENDING,
            date: data.dateTour,
            departure: moment(data.dateTour).tz(data.zoneName).format("HH:mm"),
            offer_comment: data.comment,
            track: {
              id: data.idTrack,
              origin: data.origin,
              arrival: data.arrival,
              zoneName: data.zoneName,
            },
          };

          TourUpdate.findOneAndUpdate(
            { _id: data.idTourUser },
            { $push: { "offers.invitations": newInvitation } },
            { new: true }
          ).exec(function (errUp, tourUp) {
            if (errUp) {
              console.log("Error: ", errUp);
              res
                .status(500)
                .send({
                  code: answerCodes.ERROR_GENERICO.code,
                  message: errUp.toString(),
                });
            } else {
              console.log(answerCodes.OK.message);
              notify(tour, data, "TOUR_OFFER_DRIVER", "TOUR_OFFER_USER");
              res
                .status(200)
                .send({
                  code: answerCodes.OK.code,
                  message: answerCodes.OK.message,
                });
            }
          });
        }
      } else {
        console.log(
          answerCodes.TOUR_NOT_FOUND.message,
          ", in addTourOffer controller"
        );
        res
          .status(500)
          .send({
            code: answerCodes.TOUR_NOT_FOUND.code,
            message: answerCodes.TOUR_NOT_FOUND.message,
          });
      }
    });
};

exports.rejectOffer = function (req, res) {
  const data = req.body;
  console.log("Rejecting offer in Tour of User...");

  Tour.findOne({ _id: data.idTourUser })
    .populate("id_company", "_id name last_name")
    .exec(function (err, tour) {
      if (err) {
        console.log("Error: ", err);
        res
          .status(500)
          .send({
            code: answerCodes.ERROR_GENERICO.code,
            message: err.toString(),
          });
      } else if (tour != null && tour != "") {
        if (
          tour.offers.invitations.some((inv) => inv.tour == data.idTourDriver)
        ) {
          //Checks if exists an inivitation made for this tour
          TourUpdate.findOneAndUpdate(
            {
              $and: [
                { _id: data.idTourUser },
                { "offers.invitations.tour": data.idTourDriver },
              ],
            },
            { $set: { "offers.invitations.$.status": documentStatus.REJECT } },
            { new: true }
          ).exec(function (errUp, tourUp) {
            if (errUp) {
              console.log("Error: ", errUp);
              res
                .status(500)
                .send({
                  code: answerCodes.ERROR_GENERICO.code,
                  message: errUp.toString(),
                });
            } else {
              console.log(answerCodes.OK.message);
              //Se envia unicamente la invitacion en offer
              let index = tourUp.offers.invitations.findIndex(
                (inv) => inv.tour == data.idTourDriver
              );
              //console.log("index: ", index);
              notifyReject(
                tour,
                tourUp.offers.invitations[index],
                "TOUR_OFFER_REJECT_DRIVER",
                "TOUR_OFFER_REJECT_USER"
              );
              res
                .status(200)
                .send({
                  code: answerCodes.OK.code,
                  message: answerCodes.OK.message,
                });
            }
          });
        } else {
          console.log(
            answerCodes.TOUR_OFFER_NOT_EXISTS.message,
            ", rejecting cannot be done"
          );
          res
            .status(500)
            .send({
              code: answerCodes.TOUR_OFFER_NOT_EXISTS.code,
              message: answerCodes.TOUR_OFFER_NOT_EXISTS.message,
            });
        }
      } else {
        console.log(
          answerCodes.TOUR_NOT_FOUND.message,
          ", in addTourOffer controller"
        );
        res
          .status(500)
          .send({
            code: answerCodes.TOUR_NOT_FOUND.code,
            message: answerCodes.TOUR_NOT_FOUND.message,
          });
      }
    });
};

exports.isOfferDone = function (req, res) {
  const data = req.body;
  console.log("Validating if offer is already DONE in  Tour of User...");

  Tour.findOne({ _id: data.idTourUser }).exec(function (err, tour) {
    if (err) {
      console.log("Error: ", err);
      res
        .status(500)
        .send({
          code: answerCodes.ERROR_GENERICO.code,
          message: err.toString(),
        });
    } else if (tour != null && tour != "") {
      if (
        tour.offers.invitations.some((inv) => inv.tour == data.idTourDriver)
      ) {
        //Checks if exists an inivitation made by this driver
        console.log(answerCodes.TOUR_OFFER_EXISTS.message);
        res
          .status(200)
          .send({
            code: answerCodes.TOUR_OFFER_EXISTS.code,
            message: answerCodes.TOUR_OFFER_EXISTS.message,
          });
      } else {
        console.log(answerCodes.TOUR_OFFER_NOT_EXISTS.message);
        res
          .status(200)
          .send({
            code: answerCodes.TOUR_OFFER_NOT_EXISTS.code,
            message: answerCodes.TOUR_OFFER_NOT_EXISTS.message,
          });
      }
    } else {
      console.log(
        answerCodes.TOUR_NOT_FOUND.message,
        ", in isOfferDone controller"
      );
      res
        .status(500)
        .send({
          code: answerCodes.TOUR_NOT_FOUND.code,
          message: answerCodes.TOUR_NOT_FOUND.message,
        });
    }
  });
};

exports.getTourOfferStatus = function (req, res) {
  const data = req.body;
  console.log("Getting status of an offer in  Tour of User...");

  Tour.findOne({ _id: data.idTourUser }).exec(function (err, tour) {
    if (err) {
      console.log("Error: ", err);
      res
        .status(500)
        .send({
          code: answerCodes.ERROR_GENERICO.code,
          message: err.toString(),
        });
    } else if (tour != null && tour != "") {
      if (
        tour.offers.invitations.some((inv) => inv.tour == data.idTourDriver)
      ) {
        //Checks if exists an inivitation made by this driver
        let index = tour.offers.invitations.findIndex(
          (inv) => inv.tour == data.idTourDriver
        );
        console.log(answerCodes.OK.message);
        res
          .status(200)
          .send({
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
            data: { status: tour.offers.invitations[index].status },
          });
      } else {
        console.log(answerCodes.TOUR_OFFER_NOT_EXISTS.message);
        res
          .status(500)
          .send({
            code: answerCodes.TOUR_OFFER_NOT_EXISTS.code,
            message: answerCodes.TOUR_OFFER_EXISTS.message,
          });
      }
    } else {
      console.log(
        answerCodes.TOUR_NOT_FOUND.message,
        ", in getTourOfferStatus controller"
      );
      res
        .status(500)
        .send({
          code: answerCodes.TOUR_NOT_FOUND.code,
          message: answerCodes.TOUR_NOT_FOUND.message,
        });
    }
  });
};

////   FUNCTIONS  //////

function acceptOffer(idTourUser, idTourDriver) {
  return new Promise((resolve, reject) => {
    Tour.findOne({ _id: idTourUser }).exec(function (err, tour) {
      if (err) {
        console.log("Error: ", err);
        resolve({
          code: answerCodes.ERROR_GENERICO.code,
          message: err.toString(),
        });
      } else if (tour != null && tour != "") {
        if (tour.offers.accepted) {
          // An invitation (offer) was already accepted
          console.log(answerCodes.TOUR_OFFER_ALREADY_ACCEPTED.message);
          resolve({
            code: answerCodes.TOUR_OFFER_ALREADY_ACCEPTED.code,
            message: answerCodes.TOUR_OFFER_ALREADY_ACCEPTED.message,
          });
        } else if (
          tour.offers.invitations.some((inv) => inv.tour == idTourDriver)
        ) {
          //Checks if exists an inivitation made for this tour
          TourUpdate.findOneAndUpdate(
            {
              $and: [
                { _id: idTourUser },
                { "offers.invitations.tour": idTourDriver },
              ],
            },
            {
              $set: {
                "offers.invitations.$.status": documentStatus.VALID,
                "offers.accepted": true,
              },
            },
            { new: true }
          ).exec(function (errUp, tourUp) {
            if (errUp) {
              console.log("Error: ", errUp);
              resolve({
                code: answerCodes.ERROR_GENERICO.code,
                message: errUp.toString(),
              });
            } else {
              console.log(answerCodes.OK.message);
              resolve({
                code: answerCodes.OK.code,
                message: answerCodes.OK.message,
              });
            }
          });
        } else {
          console.log(answerCodes.TOUR_OFFER_EXISTS.message);
          resolve({
            code: answerCodes.TOUR_OFFER_EXISTS.code,
            message: answerCodes.TOUR_OFFER_EXISTS.message,
          });
        }
      } else {
        console.log(
          answerCodes.TOUR_NOT_FOUND.message,
          ", in addTourOffer controller"
        );
        resolve({
          code: answerCodes.TOUR_NOT_FOUND.code,
          message: answerCodes.TOUR_NOT_FOUND.message,
        });
      }
    });
  });
}

function notify(tour, data, typeMsgDriver, typeMsgUser) {
  /// Parameter TOUR is TOURuser

  Company.findOne({ _id: data.company }).exec(function (err, driver) {
    if (err) {
      console.log("Error: In notify function, OfferValidationController ", err);
    } else if (driver != null && driver != "") {
      /*var notDriver = {
                "sender": tour.id_company._id,
                "senderName": tour.id_company.name,
                "receiver": driver._id,
                "idTour": data.idTourDriver,
                "departure": moment(data.dateTour).format('HH:mm'),
                "dateTour": data.dateTour,
                "idTrack": data.idTrack,
                "origin": data.origin,
                "arrival": data.arrival,
                "zoneName": data.zoneName,
                "typeMessage": typeMsgDriver,
                "idBooking": "",
                "observacion": ""
            };*/
      var notUser = {
        sender: driver._id,
        senderName: driver.name,
        receiver: tour.id_company._id,
        idTour: data.idTourDriver,
        departure: moment(data.dateTour).tz(data.zoneName).format("HH:mm"),
        dateTour: data.dateTour,
        idTrack: data.idTrack,
        origin: data.origin,
        arrival: data.arrival,
        zoneName: data.zoneName,
        typeMessage: typeMsgUser,
        idBooking: "",
        observacion: "",
        offer_comment: data.comment,
        idTourUser: data.idTourUser,
      };
      //NotifyDriver.newNotificationFunction(notDriver);
      NotifyUser.newNotificationFunction(notUser);
    } else {
      console.log(
        answerCodes.COMPANY_NOT_FOUND.message,
        ", In notify function, OfferValidationController"
      );
    }
  });
}

function notifyReject(tour, offer, typeMsgDriver, typeMsgUser) {
  /// Parameter TOUR is TOURuser

  Company.findOne({ _id: offer.company }).exec(function (err, driver) {
    if (err) {
      console.log("Error: In notify function, OfferValidationController ", err);
    } else if (driver != null && driver != "") {
      var notDriver = {
        sender: tour.id_company._id,
        senderName: tour.id_company.name,
        receiver: driver._id,
        idTour: offer.tour,
        departure: offer.departure,
        dateTour: offer.date,
        idTrack: offer.track.id,
        origin: offer.track.origin,
        arrival: offer.track.arrival,
        zoneName: offer.track.zoneName,
        typeMessage: typeMsgDriver,
        idBooking: "",
        observacion: "",
      };
      /*var notUser = {
                "sender": driver._id,
                "senderName": driver.name,
                "receiver": tour.id_company._id,
                "idTour": offer.tour,
                "departure": offer.departure,
                "dateTour": offer.date,
                "idTrack": offer.track.id,
                "origin": offer.track.origin,
                "arrival": offer.track.arrival,
                "zoneName": offer.track.zoneName,
                "typeMessage": typeMsgUser,
                "idBooking": "",
                "observacion": ""
            };*/
      NotifyDriver.newNotificationFunction(notDriver);
      //NotifyUser.newNotificationFunction(notUser);
    } else {
      console.log(
        answerCodes.COMPANY_NOT_FOUND.message,
        ", In notifyReject function, OfferValidationController"
      );
    }
  });
}

exports.acceptOffer = acceptOffer;
