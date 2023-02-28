"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment-timezone");

const Booking = mongoose.model("External_Booking");
let Company = mongoose.model("Companies_");
let Cancellation = mongoose.model("Cancellation");
let Tours = mongoose.model("Tours");
let ToursUp = mongoose.model("Tours");
var answerCodes = require("../../../config/answer_codes.json");
var documentStatus = require("../../../config/documentStatus.json");
let reject = require("../../controllers/externalBooking/lomodeboaBookingController.js");
let NotifyUser = require("../../controllers/messages/lomodeboaMessagesController.js");
let NotifyDriver = require("../../controllers/messages/lomodeboaMessagesController.js");

let TimeTable = require("../../controllers/lomodeboaTimeTableController.js");

let Settings = mongoose.model("Settings");
let CompanySystem = mongoose.model("Companies_");
const config = require("../../../config");

exports.cancelBooking = async function (req, res) {
  const { idTour, idBooking } = req.body;

  console.log(`Canceling booking ${idBooking} from tour ${idTour}`);

  await Booking.updateOne(
    { id_booking: idBooking },
    {
      $set: { status: "cancelled" },
    }
  );

  await Tours.updateOne(
    { _id: idTour },
    {
      $set: {
        "seats.$[].booking_tracks.$[bkt].status": "cancelled",
        "seats.$[].booking_tracks.$[bkt].req_status": "cancelled",
        "boxes.$[].booking_tracks.$[bkt].status": "cancelled",
        "boxes.$[].booking_tracks.$[bkt].req_status": "cancelled",
        "folders.$[].booking_tracks.$[bkt].status": "cancelled",
        "folders.$[].booking_tracks.$[bkt].req_status": "cancelled",
      },
    },
    {
      arrayFilters: [{ "bkt.id_booking": idBooking }],
    }
  );

  await Tours.findOne({ _id: idTour })
    .populate("id_company", "_id name")
    .exec(function (err, tour) {
      const mapa = new Map(mapTracks(tour.route.tracks));

      const bktWithReservationSeats = tour.seats.reduce((acc, seat) => {
        const bkt = seat.booking_tracks.filter(
          (bkt) => bkt.id_booking === idBooking
        );

        if (!acc) return bkt[0];
        else return acc;
      }, null);

      //console.log("seatsc------>", bktWithReservationSeats);

      const bktWithReservationBoxes = tour.boxes.reduce((acc, box) => {
        const bkt = box.booking_tracks.filter(
          (bkt) => bkt.id_booking === idBooking
        );

        if (!acc) return bkt[0];
        else return acc;
      }, null);

      //console.log("boxes------>", bktWithReservationBoxes);

      const bktWithReservationFolders = tour.folders.reduce((acc, folder) => {
        const bkt = folder.booking_tracks.filter(
          (bkt) => bkt.id_booking === idBooking
        );

        if (!acc) return bkt[0];
        else return acc;
      }, null);

      //console.log("fodlers------>", bktWithReservationFolders);

      //console.log(bktWithReservation);
      const bktWithReservation =
        bktWithReservationSeats !== null &&
        bktWithReservationSeats !== undefined
          ? bktWithReservationSeats
          : bktWithReservationBoxes !== null &&
            bktWithReservationBoxes !== undefined
          ? bktWithReservationBoxes
          : bktWithReservationFolders;

      console.log("this is bkt with reservation", bktWithReservation);

      const typeMessageForDriver =
        bktWithReservationSeats !== null && bktWithReservationSeats !== undefined
          ? "BOOKING_CANCELLED_DRIVER"
          : "CR_BOOKING_CANCELLED_DRIVER";

      const typeMessageForPassenger =
        bktWithReservationSeats !== null && bktWithReservationSeats !== undefined
          ? "BOOKING_CANCELLED_USER"
          : "CR_BOOKING_CANCELLED_USER";

      const notifyDriver = {
        receiver: tour.id_company._id,
        senderName: tour.id_company.name,
        sender: bktWithReservation.main_passanger,
        idTour: tour._id,
        departure: mapa.get(bktWithReservation.track).departureTime,
        dateTour: mapa.get(bktWithReservation.track).departure,
        idTrack: mapa.get(bktWithReservation.track).idTrack,
        origin: mapa.get(bktWithReservation.track).origin,
        arrival: mapa.get(bktWithReservation.track).arrival,
        zoneName: mapa.get(bktWithReservation.track).zoneName,
        typeMessage: typeMessageForDriver,
        idBooking: bktWithReservation.id_booking,
      };

      NotifyUser.newNotificationFunction(notifyDriver);

      /////////////Notification for passeger/////////
      Settings.findOne({ name: "id_app" }, function (err, settings) {
        if (err) {
          console.log(
            "ERR: Getting Settings for system User for driver notification in Tour Cancelling: " +
              err.toString()
          );
        } else {
          if (settings != null) {
            CompanySystem.findOne(
              { _id: settings.value },
              function (errSys, compSys) {
                if (errSys) {
                  console.log(
                    "ERR: Getting Company Stting user for driver notification in Tour Cancelling: " +
                      errSys.toString()
                  );
                } else {
                  if (compSys != null) {
                    var setNotification = {
                      sender: compSys._id,
                      senderName: compSys.name,
                      receiver: bktWithReservation.main_passanger,
                      idTour: tour._id,
                      departure: mapa.get(bktWithReservation.track)
                        .departureTime,
                      dateTour: mapa.get(bktWithReservation.track).departure,
                      idTrack: mapa.get(bktWithReservation.track).idTrack,
                      origin: mapa.get(bktWithReservation.track).origin,
                      arrival: mapa.get(bktWithReservation.track).arrival,
                      zoneName: mapa.get(bktWithReservation.track).zoneName,
                      typeMessage: typeMessageForPassenger,
                      idBooking: bktWithReservation.id_booking,
                    };

                    NotifyDriver.newNotificationFunction(setNotification);
                  } else {
                    console.log("Error system company not found");
                  }
                }
              }
            );
          } else {
            console.log("Error System Setting not found");
          }
        }
      });

      var currDate = moment();
      var endDate = moment(tour.date);
      var duration = moment.duration(endDate.diff(currDate));
      var hours = duration.asHours();

      const numberReservationsSeats = tour.seats.reduce((acc, seat) => {
        const bkt = seat.booking_tracks.filter(
          (bkt) => bkt.id_booking === idBooking
        );

        return bkt.length > 0 ? acc + 1 : acc;
      }, 0);

      const numberReservationsBoxes = tour.boxes.reduce((acc, box) => {
        const bkt = box.booking_tracks.filter(
          (bkt) => bkt.id_booking === idBooking
        );

        return bkt.length > 0 ? acc + 1 : acc;
      }, 0);

      const numberReservationsFolder = tour.folders.reduce((acc, folder) => {
        const bkt = folder.booking_tracks.filter(
          (bkt) => bkt.id_booking === idBooking
        );

        return bkt.length > 0 ? acc + 1 : acc;
      }, 0);

      Cancellation.updateOne(
        { company: bktWithReservation.main_passanger },
        {
          $push: {
            values: {
              id_tour: tour._id,
              date_created: moment().format(),
              hours: hours,
              reason: "Cancelación manual por pasajero",
              sanction: true,
              rej_users: 0,
              cancel_users: 0,
              rej_boxes: 0,
              cancel_boxes: 0,
              rej_folders: 0,
              cancel_folders: 0,
              passenger_cancel_seat: numberReservationsSeats,
              passenger_cancel_box: numberReservationsBoxes,
              passenger_cancel_folder: numberReservationsFolder,
              is_driver: false,
            },
          },
        },
        { upsert: true },
        (err, cancellation) => {
          if (err) {
            console.log(
              "Error: Setting data about Cancelled_tour of Passenger in Cancellation model" +
                answerCodes.CANCELLATION_UP_ERROR.message +
                err.toString()
            );
            res.send(err);
          } else {
            console.log("Data added to Cancelation", cancellation);
          }
        }
      );

      Tours.aggregate([
        {
          $facet: {
            totalUnCancelledSeats: [
              {
                $match: {
                  "seats.booking_tracks.main_passanger":
                    bktWithReservation.main_passanger,
                  cancelled: false,
                  modal_tour: {
                    $in: ["passangers-packages", "passangers"],
                  },
                },
              },
              { $unwind: "$seats" },
              { $count: "totalUnCancelledSeats" },
              { $set: { id: 1 } },
            ],
            totalUnCancelledBoxes: [
              {
                $match: {
                  "boxes.booking_tracks.main_passanger":
                    bktWithReservation.main_passanger,
                  cancelled: false,
                  modal_tour: {
                    $in: ["passangers-packages", "packages"],
                  },
                },
              },
              { $unwind: "$boxes" },
              { $count: "totalUnCancelledBoxes" },
              { $set: { id: 1 } },
            ],
            totalUnCancelledFolders: [
              {
                $match: {
                  "folders.booking_tracks.main_passanger":
                    bktWithReservation.main_passanger,
                  cancelled: false,
                  modal_tour: {
                    $in: ["passangers-packages", "packages"],
                  },
                },
              },
              { $unwind: "$folders" },
              { $count: "totalUnCancelledFolders" },
              { $set: { id: 1 } },
            ],
          },
        },
        {
          $group: {
            _id: { id: "$id" },
            totalUnCancelledSeats: { $first: "$totalUnCancelledSeats" },
            totalUnCancelledFolders: { $first: "$totalUnCancelledFolders" },
            totalUnCancelledBoxes: { $first: "$totalUnCancelledBoxes" },
          },
        },
        {
          $project: {
            _id: false,
            totalUnCancelledSeats: {
              $arrayElemAt: ["$totalUnCancelledSeats.totalUnCancelledSeats", 0],
            },
            totalUnCancelledFolders: {
              $arrayElemAt: [
                "$totalUnCancelledFolders.totalUnCancelledFolders",
                0,
              ],
            },
            totalUnCancelledBoxes: {
              $arrayElemAt: ["$totalUnCancelledBoxes.totalUnCancelledBoxes", 0],
            },
          },
        },
      ])
        .then(async (result) => {
          const values = result[0];

          const totalUnCancelledSeats = values.totalUnCancelledSeats
            ? values.totalUnCancelledSeats
            : 0;

          const totalUnCancelledBoxes = values.totalUnCancelledBoxes
            ? values.totalUnCancelledBoxes
            : 0;

          const totalUnCancelledFolders = values.totalUnCancelledFolders
            ? values.totalUnCancelledFolders
            : 0;

          const company = await Company.findOne({
            _id: bktWithReservation.main_passanger,
          });

          console.log("this is the company", company)

          const totalSeats =
            company.summary_cancellation_mode_passenger.seats +
            numberReservationsSeats;

          const totalBoxes =
            company.summary_cancellation_mode_passenger.boxes +
            numberReservationsBoxes;

          const totalFolders =
            company.summary_cancellation_mode_passenger.folders +
            numberReservationsFolder;

          const totalCancelled = totalSeats + totalBoxes + totalFolders;

          const totalUnCancelledReservations =
            totalUnCancelledSeats +
            totalUnCancelledBoxes +
            totalUnCancelledFolders;

          const summaryCancellationModePassegerToUp = {
            seats: totalSeats,
            boxes: totalBoxes,
            folders: totalFolders,
            number_positve_reservations_mode_passenger:
              totalUnCancelledReservations,
            rate_uncancellation_mode_passenger:
              totalUnCancelledReservations / totalCancelled,
          };

          console.log("---------.", summaryCancellationModePassegerToUp);

          Company.updateOne(
            { _id: bktWithReservation.main_passanger },
            {
              $set: {
                summary_cancellation_mode_passenger:
                  summaryCancellationModePassegerToUp,
              },
            },
            (errCom, compan) => {
              if (errCom) {
                console.log(
                  "Error: Setting data about Cancelled_tour of Passenger" +
                    answerCodes.COMPANY_UP_ERROR.message +
                    errCom.toString()
                );
                //res.send(errCom);
              }
            }
          );
        })
        .catch((err) => {
          console.log(
            "Error: Getting summary from all tours" +
              answerCodes.CANCELLATION_UP_ERROR.message +
              err.toString()
          );
          //res.send(err);
        });
    });

  res.status(200).send({});
};

exports.cancelTour = function (req, res) {
  console.log("CANCELLING TOUR... ");
  var data = req.body;
  var counter = {
    rejUsers: 0,
    cancelUsers: 0,
    rejBoxes: 0,
    cancelBoxes: 0,
    rejFolders: 0,
    cancelFolders: 0,
    hours: 0,
    sanction: false,
  };
  //Tours.findOneAndUpdate({ _id: data.idTour },{ $set: {"cancelled" : true} }, { new: true }).populate('id_company', '_id name')
  Tours.findOne({ _id: data.idTour })
    .populate("id_company", "_id name summary_cancellation_mode_driver")
    .exec(function (err, tour) {
      if (err) {
        console.log("Error: " + err.toString());
        res.send(err);
      } else {
        if (tour != null) {
          var currDate = moment();
          var endDate = moment(tour.date);
          var duration = moment.duration(endDate.diff(currDate));
          var hours = duration.asHours();
          counter.hours = hours;

          ///////Tour cannot be cancelled after limit hour////////
          if (hours > config.HOURS_TO_CANCEL || !existsAcceptedBookings(tour)) {
            var rej;
            var notifUser;
            ////////Used in order to sent just one notification per user, main_passanger
            var alreadySent = [];
            var mapa = new Map(mapTracks(tour.route.tracks));
            ////////Process for PASSENGERS/////////////
            if (tour.seats.length > 0) {
              for (var i = 0; i < tour.seats.length; i++) {
                for (var j = 0; j < tour.seats[i].booking_tracks.length; j++) {
                  rej = {
                    idTour: data.idTour,
                    idBooking: tour.seats[i].booking_tracks[j].id_booking,
                    typeBooking: "passanger",
                    status: "",
                  };
                  notifUser = {
                    sender: tour.id_company._id,
                    senderName: tour.id_company.name,
                    receiver: tour.seats[i].booking_tracks[j].main_passanger,
                    idTour: tour._id,
                    departure: mapa.get(tour.seats[i].booking_tracks[j].track)
                      .departureTime,
                    dateTour: mapa.get(tour.seats[i].booking_tracks[j].track)
                      .departure,
                    idTrack: mapa.get(tour.seats[i].booking_tracks[j].track)
                      .idTrack,
                    origin: mapa.get(tour.seats[i].booking_tracks[j].track)
                      .origin,
                    arrival: mapa.get(tour.seats[i].booking_tracks[j].track)
                      .arrival,
                    zoneName: mapa.get(tour.seats[i].booking_tracks[j].track)
                      .zoneName,
                    typeMessage: "",
                    idBooking: tour.seats[i].booking_tracks[j].id_booking,
                  };
                  if (
                    tour.seats[i].booking_tracks[j].status ==
                      documentStatus.PAID &&
                    tour.seats[i].booking_tracks[j].req_status ==
                      documentStatus.SENT
                  ) {
                    rej.status = documentStatus.REJECT;
                    counter.rejUsers += 1;
                    notifUser.typeMessage = "BOOKING_REJECT_CLIENT";
                    if (
                      !alreadySent.includes(
                        tour.seats[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      )
                    ) {
                      reject.automaticRejectedBooking(rej);
                      NotifyUser.newNotificationFunction(notifUser);
                      alreadySent.push(
                        tour.seats[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      );
                    }
                  } else if (
                    tour.seats[i].booking_tracks[j].status ==
                      documentStatus.PAID &&
                    tour.seats[i].booking_tracks[j].req_status ==
                      documentStatus.OK
                  ) {
                    rej.status = documentStatus.CANCELLED;
                    counter.cancelUsers += 1;
                    notifUser.typeMessage = "TOUR_CANCELLED_USER";
                    counter.sanction = true;
                    if (
                      !alreadySent.includes(
                        tour.seats[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      )
                    ) {
                      reject.automaticRejectedBooking(rej);
                      NotifyUser.newNotificationFunction(notifUser);
                      alreadySent.push(
                        tour.seats[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      );
                    }
                  }
                }
              }
            }
            ////////Process for BOXES/////////////
            if (tour.boxes.length > 0) {
              for (var i = 0; i < tour.boxes.length; i++) {
                for (var j = 0; j < tour.boxes[i].booking_tracks.length; j++) {
                  rej = {
                    idTour: data.idTour,
                    idBooking: tour.boxes[i].booking_tracks[j].id_booking,
                    typeBooking: "packages",
                    status: "",
                  };
                  notifUser = {
                    sender: tour.id_company._id,
                    senderName: tour.id_company.name,
                    receiver: tour.boxes[i].booking_tracks[j].main_passanger,
                    idTour: tour._id,
                    departure: mapa.get(tour.boxes[i].booking_tracks[j].track)
                      .departureTime,
                    dateTour: mapa.get(tour.boxes[i].booking_tracks[j].track)
                      .departure,
                    idTrack: mapa.get(tour.boxes[i].booking_tracks[j].track)
                      .idTrack,
                    origin: mapa.get(tour.boxes[i].booking_tracks[j].track)
                      .origin,
                    arrival: mapa.get(tour.boxes[i].booking_tracks[j].track)
                      .arrival,
                    zoneName: mapa.get(tour.boxes[i].booking_tracks[j].track)
                      .zoneName,
                    typeMessage: "",
                    idBooking: tour.boxes[i].booking_tracks[j].id_booking,
                  };
                  if (
                    tour.boxes[i].booking_tracks[j].status ==
                      documentStatus.PAID &&
                    tour.boxes[i].booking_tracks[j].req_status ==
                      documentStatus.SENT
                  ) {
                    rej.status = documentStatus.REJECT;
                    counter.rejBoxes += 1;
                    notifUser.typeMessage = "CR_BOOKING_REJECT_CLIENT";
                    if (
                      !alreadySent.includes(
                        tour.boxes[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      )
                    ) {
                      reject.automaticRejectedBooking(rej);
                      NotifyUser.newNotificationFunction(notifUser);
                      alreadySent.push(
                        tour.boxes[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      );
                    }
                  } else if (
                    tour.boxes[i].booking_tracks[j].status ==
                      documentStatus.PAID &&
                    tour.boxes[i].booking_tracks[j].req_status ==
                      documentStatus.OK
                  ) {
                    rej.status = documentStatus.CANCELLED;
                    counter.cancelBoxes += 1;
                    notifUser.typeMessage = "TOUR_CANCELLED_USER";
                    counter.sanction = true;
                    if (
                      !alreadySent.includes(
                        tour.boxes[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      )
                    ) {
                      reject.automaticRejectedBooking(rej);
                      NotifyUser.newNotificationFunction(notifUser);
                      alreadySent.push(
                        tour.boxes[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      );
                    }
                  }
                }
              }
            }
            ////////Process for FOLDERS/////////////
            if (tour.folders.length > 0) {
              for (var i = 0; i < tour.folders.length; i++) {
                for (
                  var j = 0;
                  j < tour.folders[i].booking_tracks.length;
                  j++
                ) {
                  rej = {
                    idTour: data.idTour,
                    idBooking: tour.folders[i].booking_tracks[j].id_booking,
                    typeBooking: "packages",
                    status: "",
                  };
                  notifUser = {
                    sender: tour.id_company._id,
                    senderName: tour.id_company.name,
                    receiver: tour.folders[i].booking_tracks[j].main_passanger,
                    idTour: tour._id,
                    departure: mapa.get(tour.folders[i].booking_tracks[j].track)
                      .departureTime,

                    dateTour: mapa.get(tour.folders[i].booking_tracks[j].track)
                      .departure,
                    idTrack: mapa.get(tour.folders[i].booking_tracks[j].track)
                      .idTrack,
                    origin: mapa.get(tour.folders[i].booking_tracks[j].track)
                      .origin,
                    arrival: mapa.get(tour.folders[i].booking_tracks[j].track)
                      .arrival,
                    zoneName: mapa.get(tour.folders[i].booking_tracks[j].track)
                      .zoneName,
                    typeMessage: "",
                    idBooking: tour.folders[i].booking_tracks[j].id_booking,
                  };
                  if (
                    tour.folders[i].booking_tracks[j].status ==
                      documentStatus.PAID &&
                    tour.folders[i].booking_tracks[j].req_status ==
                      documentStatus.SENT
                  ) {
                    rej.status = documentStatus.REJECT;
                    counter.rejFolders += 1;
                    notifUser.typeMessage = "CR_BOOKING_REJECT_CLIENT";
                    if (
                      !alreadySent.includes(
                        tour.folders[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      )
                    ) {
                      reject.automaticRejectedBooking(rej);
                      NotifyUser.newNotificationFunction(notifUser);
                      alreadySent.push(
                        tour.folders[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      );
                    }
                  } else if (
                    tour.folders[i].booking_tracks[j].status ==
                      documentStatus.PAID &&
                    tour.folders[i].booking_tracks[j].req_status ==
                      documentStatus.OK
                  ) {
                    rej.status = documentStatus.CANCELLED;
                    counter.cancelFolders += 1;
                    notifUser.typeMessage = "TOUR_CANCELLED_USER";
                    counter.sanction = true;
                    if (
                      !alreadySent.includes(
                        tour.folders[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      )
                    ) {
                      reject.automaticRejectedBooking(rej);
                      NotifyUser.newNotificationFunction(notifUser);
                      alreadySent.push(
                        tour.folders[i].booking_tracks[
                          j
                        ].main_passanger.toString()
                      );
                    }
                  }
                }
              }
            }
            console.log("===========================> ARREGLO:  ", alreadySent);
            /////////////Registering Cancelled_tour in Company Driver- Just in case there was confirmed passenger or packages////////////
            if (counter.sanction) {
              Cancellation.updateOne(
                { company: tour.id_company._id },
                {
                  $push: {
                    values: {
                      id_tour: tour._id,
                      date_created: moment().format(),
                      hours: counter.hours,
                      reason: data.reason,
                      sanction: data.sanction,
                      rej_users: counter.rejUsers,
                      cancel_users: counter.cancelUsers,
                      rej_boxes: counter.rejBoxes,
                      cancel_boxes: counter.cancelBoxes,
                      rej_folders: counter.rejFolders,
                      cancel_folders: counter.cancelFolders,
                      passenger_cancel_seat: 0,
                      passenger_cancel_box: 0,
                      passenger_cancel_folder: 0,
                      is_driver: true,
                    },
                  },
                },
                { upsert: true },
                (err, cancellation) => {
                  if (err) {
                    console.log(
                      "Error: Setting data about Cancelled_tour of Driver in Cancellation model" +
                        answerCodes.CANCELLATION_UP_ERROR.message +
                        err.toString()
                    );
                    res.send(err);
                  } else {
                    console.log("Data added to Cancelation", cancellation);
                  }
                }
              );

              Tours.aggregate([
                {
                  $facet: {
                    totalCancelledUsers: [
                      {
                        $set: { dateDeparture: { $toDate: "$date" } },
                      },
                      {
                        $match: {
                          //dateDeparture: { $lt: new Date() },
                          id_company: tour.id_company._id,
                          cancelled: false,
                          modal_tour: {
                            $in: ["passangers-packages", "passangers"],
                          },
                        },
                      },
                      { $unwind: "$seats" },
                      { $unwind: "$seats.booking_tracks" },
                      { $count: "totalCancelledUsers" },
                      { $set: { id: 1 } },
                    ],
                    totalCancelledBoxes: [
                      {
                        $set: { dateDeparture: { $toDate: "$date" } },
                      },
                      {
                        $match: {
                          //dateDeparture: { $lt: new Date() },
                          id_company: tour.id_company._id,
                          cancelled: false,
                          modal_tour: {
                            $in: ["passangers-packages", "packages"],
                          },
                        },
                      },
                      { $unwind: "$boxes" },
                      { $unwind: "$boxes.booking_tracks" },
                      { $count: "totalCancelledBoxes" },
                      { $set: { id: 1 } },
                    ],
                    totalCancelledFolders: [
                      {
                        $set: { dateDeparture: { $toDate: "$date" } },
                      },
                      {
                        $match: {
                          //dateDeparture: { $lt: new Date() },
                          id_company: tour.id_company._id,
                          cancelled: false,
                          modal_tour: {
                            $in: ["passangers-packages", "packages"],
                          },
                        },
                      },
                      { $unwind: "$folders" },
                      { $unwind: "$folders.booking_tracks" },
                      { $count: "totalCancelledFolders" },
                      { $set: { id: 1 } },
                    ],
                  },
                },
                {
                  $group: {
                    _id: { id: "$id" },
                    totalCancelledUsers: { $first: "$totalCancelledUsers" },
                    totalCancelledFolders: { $first: "$totalCancelledFolders" },
                    totalCancelledBoxes: { $first: "$totalCancelledBoxes" },
                  },
                },
                {
                  $project: {
                    _id: false,
                    totalUnCancelledUsers: {
                      $arrayElemAt: [
                        "$totalCancelledUsers.totalCancelledUsers",
                        0,
                      ],
                    },
                    totalUnCancelledFolders: {
                      $arrayElemAt: [
                        "$totalCancelledFolders.totalCancelledFolders",
                        0,
                      ],
                    },
                    totalUnCancelledBoxes: {
                      $arrayElemAt: [
                        "$totalCancelledBoxes.totalCancelledBoxes",
                        0,
                      ],
                    },
                  },
                },
              ])
                .then((result) => {
                  const values = result[0];

                  const totalUnCancelledUsers = values.totalUnCancelledUsers
                    ? values.totalUnCancelledUsers
                    : 0;

                  const totalUnCancelledBoxes = values.totalUnCancelledBoxes
                    ? values.totalUnCancelledBoxes
                    : 0;

                  const totalUnCancelledFolders = values.totalUnCancelledFolders
                    ? values.totalUnCancelledFolders
                    : 0;

                  const summaryCancellation =
                    tour.id_company.summary_cancellation_mode_driver;

                  const rejUsers =
                    summaryCancellation.rej_users + counter.rejUsers;

                  const cancelUsers =
                    summaryCancellation.cancel_users + counter.cancelUsers;

                  const rejBoxes =
                    summaryCancellation.rej_boxes + counter.rejBoxes;

                  const cancelBoxes =
                    summaryCancellation.cancel_boxes + counter.cancelBoxes;

                  const rejFolders =
                    summaryCancellation.rej_folders + counter.rejFolders;

                  const cancelFolders =
                    summaryCancellation.cancel_folders + counter.cancelFolders;

                  const totalUnCancelledModeDriver =
                    totalUnCancelledUsers +
                    totalUnCancelledBoxes +
                    totalUnCancelledFolders;

                  const rateCancellationModeDriver =
                    totalUnCancelledModeDriver /
                    (cancelUsers + cancelBoxes + cancelFolders);

                  const summaryCancellationToUp = {
                    rej_users: rejUsers,
                    cancel_users: cancelUsers,
                    rej_boxes: rejBoxes,
                    cancel_boxes: cancelBoxes,
                    rej_foders: rejFolders,
                    cancel_folders: cancelFolders,
                    rate_uncancellation_mode_driver: rateCancellationModeDriver,
                    number_positve_reservations_mode_driver:
                      totalUnCancelledModeDriver,
                  };

                  Company.updateOne(
                    { _id: tour.id_company._id },
                    {
                      $set: {
                        summary_cancellation_mode_driver:
                          summaryCancellationToUp,
                      },
                    },
                    (errCom, compan) => {
                      if (errCom) {
                        console.log(
                          "Error: Setting data about Cancelled_tour of Driver" +
                            answerCodes.COMPANY_UP_ERROR.message +
                            errCom.toString()
                        );
                        res.send(errCom);
                      }
                    }
                  );
                })
                .catch((err) => {
                  console.log(
                    "Error: Getting summary from all tours" +
                      answerCodes.CANCELLATION_UP_ERROR.message +
                      err.toString()
                  );
                  res.send(errCom);
                });
            }
            /////////////////////////////////////////////
            /////////////Notification for DRIVER/////////
            Settings.findOne({ name: "id_app" }, function (err, settings) {
              if (err) {
                console.log(
                  "ERR: Getting Settings for system User for driver notification in Tour Cancelling: " +
                    err.toString()
                );
              } else {
                if (settings != null) {
                  CompanySystem.findOne(
                    { _id: settings.value },
                    function (errSys, compSys) {
                      if (errSys) {
                        console.log(
                          "ERR: Getting Company Stting user for driver notification in Tour Cancelling: " +
                            errSys.toString()
                        );
                      } else {
                        if (compSys != null) {
                          var cities = ["", ""];
                          var spl = tour.route.trayecto;
                          cities = spl.split("-");

                          var setNotification = {
                            sender: compSys._id,
                            senderName: compSys.name,
                            receiver: tour.id_company._id,
                            idTour: tour._id,
                            departure: tour.departure,
                            dateTour: tour.date,
                            idTrack: "",
                            origin: tour.route.stops[0].city,
                            arrival:
                              tour.route.stops[tour.route.stops.length - 1]
                                .city,
                            zoneName: "America/Guayaquil",
                            typeMessage: "TOUR_CANCELLED_DRIVER",
                            idBooking: "",
                          };
                          NotifyDriver.newNotificationFunction(setNotification);
                        } else {
                          console.log("Error system company not found");
                        }
                      }
                    }
                  );
                } else {
                  console.log("Error System Setting not found");
                }
              }
            });
            /////sets cancelled tour
            ToursUp.findOneAndUpdate(
              { _id: data.idTour },
              { $set: { cancelled: true } }
            ).exec(function (err, tour) {
              if (err) {
                console.log("Error: " + err.toString());
                res.send(err);
              }
            });
            //////////////////////////////////
            console.log(
              `CANCELLING TOUR: Rejected: ${counter.rejUsers} Users, ${counter.rejBoxes} Boxes, ${counter.rejFolders} folders`
            );
            console.log(
              `CANCELLING TOUR: Cancelled: ${counter.cancelUsers} Users, ${counter.cancelBoxes} Boxes, ${counter.cancelFolders} folders`
            );
            console.log(answerCodes.OK.message);
            TimeTable.updateTotalTours(tour.id_company._id, -1);
            res.status(200).send({
              code: answerCodes.OK.code,
              message: answerCodes.OK.message,
              data: counter,
            });
          } else {
            res.status(200).send({
              code: answerCodes.TOUR_CANCEL_TIME_EXCEEDED.code,
              message: answerCodes.TOUR_CANCEL_TIME_EXCEEDED.message,
            });
          }
        } else {
          console.log(answerCodes.TOUR_NOT_FOUND.message);
          res.status(500).send({
            code: answerCodes.TOUR_NOT_FOUND.code,
            message: answerCodes.TOUR_NOT_FOUND.message,
          });
        }
      }
    });
};

/////////////////FUNCTIONS//////////////////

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

function existsAcceptedBookings(tour) {
  if (tour.seats.length > 0) {
    for (var i = 0; i < tour.seats.length; i++) {
      for (var j = 0; j < tour.seats[i].booking_tracks.length; j++) {
        if (tour.seats[i].booking_tracks[j].req_status == documentStatus.OK)
          return true;
      }
    }
  }
  if (tour.boxes.length > 0) {
    for (var i = 0; i < tour.boxes.length; i++) {
      for (var j = 0; j < tour.boxes[i].booking_tracks.length; j++) {
        if (tour.boxes[i].booking_tracks[j].req_status == documentStatus.OK)
          return true;
      }
    }
  }
  if (tour.folders.length > 0) {
    for (var i = 0; i < tour.folders.length; i++) {
      for (var j = 0; j < tour.folders[i].booking_tracks.length; j++) {
        if (tour.folders[i].booking_tracks[j].req_status == documentStatus.OK)
          return true;
      }
    }
  }

  return false;
}
