"use strict";
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment-timezone");
let CompanyModel = mongoose.model("Companies_");
let CompanyPlacesModel = mongoose.model("Company_Places");
let Tour = mongoose.model("Tours");
const config = require("../../../config");
var frontend = config.URLWEB;
let tiempoHoraAntesSalida = 0;

exports.getMatchTrips = function (req, res) {
  const data = req.body;
  console.log("Buscando matches para viajes");
  let salida = data.salida;
  let destino = data.destino;
  let numberSeatsRequest = data.numberSeatsRequest;
  let date_salida = data.date_salida;
  let company = _.has(data, "companyId") ? data.companyId : -1;
  let resultado_horarios = [];
  let timeDepartureReq = data.hora;
  const attrDeparture = salida.type == "city" ? "city" : "name";
  const attrArrival = destino.type == "city" ? "city" : "name";
  let reqDeparture = "";
  let dateDepartureReq = date_salida;
  const utcDepartureNow = "America/Guayaquil";
  let nowDateAll = moment().tz(utcDepartureNow).format("YYYY-MM-DD");


  let filter = [
    { "route.tracks.lugar_origen.city": salida.city },
    { "route.tracks.lugar_origen.country": salida.country },
    { "route.tracks.lugar_destino.city": destino.city },
    { "route.tracks.lugar_destino.country": destino.country },
    { id_company: company },
    // { "route.tracks.shortdate": dateDepartureReq },//descomentar para que sea cualquier dia
    { "route.tracks.shortdate": { $gte: nowDateAll } }, // para todos los que estan despues
    { cancelled: false },
  ];
  
  const isShipment = data.shipment.is;

  console.log("===== is shipment", isShipment);

  if (data.shipment.is) {
    console.log("-------->match shipment");
    filter.push({ modal_tour: { $in: ["packages", "passangers-packages"] } });
  } else {
    console.log("-------->match passanger");
    filter.push({ modal_tour: { $in: ["passangers", "passangers-packages"] } });
  }
  console.log(
    "puestos solicitados ",
    numberSeatsRequest,
    "box solicitados ",
    data.shipment.box,
    "folder solicitados ",
    data.shipment.folder
  );
  console.log("filtros: ", filter);

  const isRequestShipment = data.shipment.box > 0 || data.shipment.folder > 0;

  Tour.find({
    $and: filter,
  })
    .populate(
      "id_company",
      "name domain ranking ranking_driver logo private name address web_shop web type who timetables"
    )
    .exec(function (err, data) {
      if (err) {
        res
          .status(500)
          .send({ message: "Error al crear buscar horarios: ${err}" });
      } else {
        let len = data.length;
        console.log("Numero de empresas resultado :" + len);
        let tracks = [];
        _.each(data, (tour) => {
          let comp = JSON.parse(JSON.stringify(tour.id_company));
          let logo = frontend + comp.logo;
          comp.logo = logo;
          let amountSeatsUnity = tour.unity
            ? getAoumntSeatsUnity(tour.unity.seats)
            : 0;
          _.each(tour.route.tracks, (trk) => {
            let track = JSON.parse(JSON.stringify(trk));
            track.id = track.id;
            track.tour = tour;
            track.company = comp;
            track.idTour = tour._id;
            track.stops = tour.route.stops;
            track.time_start = tour.departure;
            track.unity = tour.unity;
            track.driver = tour.driver;
            track.sales = { local: 0.0, internet: 0.0, point: 0.0 };
            track.id_company = tour.id_company;
            track.company.type =
              track.id_company.type == undefined
                ? "bus"
                : track.id_company.type;
            let timetable = _.filter(track.company.timetables, (timetable) => {
              return timetable._id == tour.id_timetable;
            });
            let isActiveTimeTable = timetable[0].active;
            const utcDeparture = track.lugar_origen.timezone.zoneName;
            track.fullDepartureDate = moment
              .tz(tour.shortdate + " " + tour.departure, utcDeparture)
              .format();
            let nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            let isSameDay = false;
            let dateDapartureTrack = track.shortdate;
            if (dateDapartureTrack == nowDate.toString()) {
              isSameDay = true;
            }
            let trackDeparture = moment.tz(
              track.shortdate + " " + track.departure,
              utcDeparture
            );
            //descomentar para que tome solo el mismo dia
            // reqDeparture = moment.tz((dateDepartureReq + ' ' + timeDepartureReq), utcDeparture);
            reqDeparture = moment().tz(utcDeparture);

            let isAfterTrackDeparture = trackDeparture.isAfter(reqDeparture);
            console.log(
              "TRACK DEPARTURE",
              trackDeparture,
              " and is after ",
              isAfterTrackDeparture
            );

            //Para que solo sea el mismo día (decomentar para el midmo día)
            // isAfterTrackDeparture = moment(track.shortdate).isSame(dateDepartureReq);

            let isReqTrip = tour.modal_tour.includes("-user");
            console.log(
              isReqTrip,
              isSameDay,
              dateDapartureTrack,
              nowDate.toString()
            );
            track.status =
              isReqTrip && isSameDay
                ? "ontime"
                : isAfterTrackDeparture
                ? "ontime"
                : "let";
            // track.status = isAfterTrackDeparture ? "ontime" : 'let';
            console.log(
              track.tramo,
              track.isbooking,
              track.shortdate,
              trackDeparture.format(),
              track.status
            );

            if (
              track.isbooking &&
              isActiveTimeTable &&
              track.status == "ontime"
            ) {
              track.amount_seats_booking = getAmoutSeatsAviablesInTour(
                track.tramo_extendido,
                tour.seats
              );
              track.amount_seats_unity = amountSeatsUnity;
              let finalAmoutSeats =
                Number(track.amount_seats_booking) + Number(numberSeatsRequest);
              console.log("si existe una coicidencia, isReqTrip", isReqTrip);

              //FIXME: count boxes and folders whe is shipment
              if (finalAmoutSeats <= amountSeatsUnity || isShipment) {
                console.log("adding track");
                tracks.push(track);
              }


            }
          });
        });
        let result = _.filter(tracks, (track) => {
          return (
            track.lugar_origen[attrDeparture] == salida.name &&
            track.lugar_destino[attrArrival] == destino.name
          );
        });
        // let resultado_ordenado = sortByKey(result, 'departure')
        if (result.length > 0) {
          result = justCloset(result, dateDepartureReq, timeDepartureReq);
          result = [result];
          res.send(result);
        } else {
          res.send([]);
        }
      }
    });
};

function justCloset(tracks, dateDepartureReq, timeDepartureReq) {
  let trackDiff = _.map(tracks, (track) => {
    const utcDeparture = track.lugar_origen.timezone.zoneName;
    let trackDeparture = moment.tz(
      track.shortdate + " " + track.departure,
      utcDeparture
    );
    let reqDeparture = moment.tz(
      dateDepartureReq + " " + timeDepartureReq,
      utcDeparture
    );
    let diff = Math.abs(trackDeparture.diff(reqDeparture, "minutes"));
    track.diff = trackDeparture.diff(reqDeparture, "hours");
    return { track: track, diff: diff };
  });
  let trackSort = _.sortBy(trackDiff, "diff");
  return trackSort[0].track;
}

//determinia si un track es parte de una ruta
function isTrackPartOfPath(track, bookingTracks) {
  const trackSplit = track.split(" - ");
  // Para saber si hay dos tramos coincidentes en una reserva, el tramo no esta disponible
  // Recorrer cada elemento del tramo buscado y tramos reservados
  let isBooking = false;
  if (bookingTracks) {
    if (bookingTracks.length > 0) {
      _.each(bookingTracks, (bkt) => {
        const bktSplit = bkt.name.split(" - ");
        var contadorTramos = 0;
        _.each(bktSplit, (sectionBookingTrack) => {
          _.each(trackSplit, (sectionTrack) => {
            if (sectionTrack == sectionBookingTrack) contadorTramos++;
            if (contadorTramos >= 2) isBooking = true;
          });
        });
      });
    }
  }
  return isBooking;
}

//NOTE: OBTIENE EL SATUS DEL TRAMO PARA UN ASIENTO,
//NOTE: PARA SABER SI ESTA DISPONIBLE (CUANDO CANCELAN ESTA DISPONIBLE)

function isCancelled(track, bookingTracks) {
  let isCancelled = false;
  if (bookingTracks) {
    if (bookingTracks.length > 0) {
      _.each(bookingTracks, (bkt) => {
        if (bkt.name == track) {
          isCancelled =
            bkt.status == "cancelled" ||
            (bkt.status == "paid" && bkt.req_status == "reject")
              ? true
              : false;
        }
      });
    }
  }
  return isCancelled;
}

function getAoumntSeatsUnity(floors) {
  let numberSeatsUnity = 0;
  _.each(floors, (floor) => {
    numberSeatsUnity += parseInt(floor.number);
  });
  return numberSeatsUnity;
}

function getAmoutSeatsAviablesInTour(track, seats) {
  // console.log("recuperando número de asientos reservados para el tramo " + track);
  // console.log(seats)
  let seatsBooking = _.filter(seats, (seat) => {
    let seatBkt = _.filter(seat.booking_tracks, (bkt) => {
      return (
        isTrackPartOfPath(track, seat.booking_tracks) &&
        !isCancelled(track, seat.booking_tracks)
      );
      //return bkt.name === track
    });
    return seatBkt.length > 0;
  });
  let numberSeatsBooking = seatsBooking.length;
  // console.log("******** asientos reservados *** : " + numberSeatsBooking)
  return numberSeatsBooking;
}
