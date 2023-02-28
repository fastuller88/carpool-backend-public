"use strict";
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment-timezone");

let Tours = mongoose.model("Tours");

exports.getNextBookedTour = async function (req, res) {
  console.log("getting next booked tour", req.body);

  const companyId = req.body.companyId;

  const tour = await Tours.aggregate([
    {
      $set: { dateDeparture: { $toDate: "$date" } },
    },
    {
      $match: { dateDeparture: { $gte: new Date() } },
    },
    { $unwind: "$seats" },
    { $unwind: "$seats.booking_tracks" },
    {
      $match: {
        "seats.booking_tracks.main_passanger": new mongoose.Types.ObjectId(
          companyId
        ),
        "seats.booking_tracks.req_status": "ok",
      },
    },
    { $sort: { dateDeparture: 1 } },
  ]);

  console.log("next booked tour", tour);

  const confirmedTour = tour.filter(
    (tour) => tour.seats.booking_tracks.req_status === "ok"
  );

  const tourToSend = confirmedTour.length === 0 ? tour[0] : confirmedTour[0];

  if (tourToSend) {
    const tracksMap = new Map(mapTracks(tourToSend.route.tracks));

    const dataTrack = tracksMap.get(tourToSend.seats.booking_tracks.track);

    tourToSend.reservationData = dataTrack;
  }

  const response = tour.length == 0 ? {} : tourToSend;

  res.status(200).send(response);
};

function mapTracks(arr) {
  var m = new Map();
  for (var i = 0; i < arr.length; i++) {
    var dep = moment(arr[i].shortdate + " " + arr[i].departure)
      .tz(arr[i].lugar_origen.timezone.zoneName)
      .format();
    console.log("DEP: " + dep);
    m.set(arr[i].tramo, {
      idTrack: i,
      zoneName: arr[i].lugar_origen.timezone.zoneName,
      departure: dep,
      departureTime: arr[i].departure,
      id: arr[i].id,
      origin: arr[i].lugar_origen.city,
      arrival: arr[i].lugar_destino.city,
    });
  }
  return m;
}
