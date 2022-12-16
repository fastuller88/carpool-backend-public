"use strict";
var mongoose = require("mongoose");
const moment = require("moment-timezone");
var _ = require("underscore");
let Booking = mongoose.model("External_Booking");

exports.getBooking = function (req, res) {
  const idBooking = req.params.idBooking;
  console.log("consultar booking " + idBooking);
  Booking.findOne({ id_booking: idBooking })
    .populate({
      path: "client.company",
      model: "Companies_",
      select: "name phone",
    })
    .populate({
      path: "tickets.company_affiliate.tour.company",
      model: "Companies_",
      select: "name phone",
    })
    .exec(function (err, booking) {
      if (err) {
        res.status(500).send(err);
      } else {
        if (booking) {
          console.log("Tciket encontrado");
        } else {
          console.log("NO se encuentra el tciket");
        }
        res.status(200).send(booking);
      }
    });
};
