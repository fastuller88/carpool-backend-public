"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment-timezone");

let CompanyModel = mongoose.model("Companies_");
let CompanyPlacesModel = mongoose.model("Company_Places");
let Tour = mongoose.model("Tours");
const config = require("../../../config");
var frontend = config.URLWEB;

const commonTours = require("../tours/common");
const commonCompany = require("../company/common");

exports.listAllCompanies = function (req, res) {
  console.log("Intentando recuperar empresas GLOBAL");
  CompanyModel.find({ status: "valid" }, function (err, companies) {
    if (err) res.status(500).send(err);
    else {
      let companyParse = _.map(companies, (company) => {
        let c = {
          name: company.name,
          logo: config.URLWEB + company.logo,
          domain: company.domain,
        };
        return c;
      });
      res.status(200).send(companyParse);
    }
  });
};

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

exports.getNextToursAllCompanies = function (req, res) {
  console.log("Intentando recuperar tours de todas las empresas GLOBAL");
  const data = req.body;
  const next = data.next;

  let date_salida = "";
  let date_end = "";

  //TODO: CAMBIAR POR UTC DINAMICO DE LA EMPRESA
  const utcDeparture = "America/Guayaquil";
  const nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");

  if (next) {
    date_salida = moment().tz(utcDeparture).format("DD-MM-YYYY");
    date_end = moment().tz(utcDeparture).add("30", "days").format("DD-MM-YYYY");
  } else {
    date_salida = data.departure;
    date_end = data.dateEnd;
  }

  let isGlobal = data.global ? true : false;
  let resultado_horarios = [];
  let horaSalida = "00:00";
  console.log("obteniendo tour desde ", date_salida, "hasta ", date_end);

  let dateEndConvert = moment(date_end, "DD-MM-YYYY").format("YYYY-MM-DD");
  // let filter = { "shortdate": nowDate }
  let filter = {
    shortdate: { $gte: nowDate, $lte: dateEndConvert },
    cancelled: false,
  };
  // let filter = {}

  Tour.find(filter)
    .populate(
      "id_company",
      "name domain ranking ranking_driver logo private name address web_shop web type who timetables"
    )
    .exec(function (err, data) {
      if (err) {
        res.status(500).send({ message: "Error al buscar horarios: ${err}" });
      } else {
        let len = data.length;
        console.log("Numero de tours resultado :" + len);
        let tracks = [];
        _.each(data, (tour) => {
          console.log("++++++")
           tour.company.logo = commonCompany.composeLogo(tour.company.logo);
          // let amountSeatsUnity = tour.unity ? getAoumntSeatsUnity(tour.unity.seats) : 0;
          let comp = JSON.parse(JSON.stringify(tour.id_company));
          // let logo = frontend + comp.logo;
          // comp.logo = logo;
          _.each(tour.route.tracks, (trk) => {
            let track = JSON.parse(JSON.stringify(trk));
            track.company = comp;
            track.idTour = tour._id;
            const isActiveSaleInternet = trk.prices.types[1].active;
            track.isActiveSaleInternet = isActiveSaleInternet;
            track.hasUnity = tour.unity ? true : false;
            track.modal_tour = tour.modal_tour;
            const utcDeparture = track.lugar_origen.timezone
              ? track.lugar_origen.timezone.zoneName
              : "America/Guayaquil";
            const nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            let dateSalidaConvert = moment(date_salida, "DD-MM-YYYY").format(
              "YYYY-MM-DD"
            );

            if (dateSalidaConvert.toString() == nowDate.toString()) {
              // console.log("misma fecha")
              let lead = tour.lead;
              horaSalida = moment().add(lead, "m");
              horaSalida = moment(horaSalida)
                .tz(utcDeparture)
                .format("HH:mm")
                .toString();
            }

            // console.log(track.shortdate, dateSalidaConvert, track.shortdate, dateEndConvert);
            if (
              track.isbooking &&
              track.shortdate >= dateSalidaConvert &&
              track.shortdate <= dateEndConvert &&
              track.master_path
            ) {
              // track.amount_seats_booking = getAmoutSeatsAviablesInTour(track.tramo_extendido, tour.seats);
              // track.amount_seats_unity = amountSeatsUnity;
              if (
                track.shortdate == dateSalidaConvert &&
                track.departure >= horaSalida
              ) {
                tracks.push(track);
              } else if (track.shortdate > dateSalidaConvert) {
                tracks.push(track);
              }
            }
          });
        });

        // console.log(attrArrival)
        // let result = _.filter(tracks, track => {
        //     return track.lugar_origen[attrDeparture] == salida.name && track.lugar_destino[attrArrival] == destino.name
        // });

        let toursOrden = _.sortBy(tracks, "shortdate");

        console.log("Tours ordered by shortdate");

        toursOrden = {
          ...toursOrden,
          ...commonTours.formatteTours(toursOrden),
        };

        //filtrar repetidos
        // var uniqueTours = _.map(_.groupBy(toursOrden, function(tour) {
        //   return tour.tramo;
        // }), function(grouped) {
        //   return grouped[0];
        // });
        res.send(toursOrden);
      }
    });
};

exports.getAllNextTours = function (req, res) {
  const data = req.body;
  let isGlobal = true;
  let date_salida = data.departure;
  let date_end = data.dateEnd;
  console.log(
    "Buscando todos los viajes a partir desde ",
    date_salida,
    " hasta",
    date_end
  );
  let resultado_horarios = [];
  let horaSalida = "00:00";
  let dateSalidaConvert = moment(date_salida, "DD-MM-YYYY").format(
    "YYYY-MM-DD"
  );
  const utcDeparture = "America/Guayaquil";
  const nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
  let dateEndConvert = moment(date_end, "DD-MM-YYYY").format("YYYY-MM-DD");
  let numberSeatsRequest = 1;
  let filter = {
    shortdate: { $gte: nowDate, $lte: dateEndConvert },
    cancelled: false,
  };
  console.log("filtros: ", filter);
  Tour.find(filter)
    .populate(
      "id_company",
      "name domain ranking ranking_driver logo private name address web_shop web type who timetables ranking_donate"
    )
    .exec(function (err, data) {
      if (err) {
        console.log(err);
        res
          .status(500)
          .send({ message: "Error al crear buscar horarios: ${err}" });
      } else {
        let len = data.length;
        console.log("Numero de tours resultado :" + len);
        let tracks = [];
        _.each(data, (tour) => {
          let comp = JSON.parse(JSON.stringify(tour.id_company));
          //let logo = comp.logo;
          //comp.logo = logo;
          let amountSeatsUnity = tour.unity
            ? getAoumntSeatsUnity(tour.unity.seats)
            : 0;
          _.each(tour.route.tracks, (trk) => {
            let track = JSON.parse(JSON.stringify(trk));
            track.company = comp;
            track.modal_tour = tour.modal_tour;
            track.automatic_booking = tour.automatic_booking;
            track.idTour = tour._id;
            track.stops = tour.route.stops;
            track.packages = tour.packages;
            track.time_start = tour.departure;
            track.comment = tour.comment;
            track.unity = tour.unity;
            track.modal_meeting = tour.modal_meeting;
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
            let nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            let isSameDay = false;
            // let dateDapartureTrack = moment(track.shortdate, "YYYY-MM-DD").tz(utcDeparture).format("YYYY-MM-DD");
            let dateDapartureTrack = track.shortdate;
            if (dateDapartureTrack == nowDate.toString()) {
              isSameDay = true;
            }

            let trackDeparture = moment.tz(
              track.shortdate + " " + track.departure,
              utcDeparture
            );
            let isAfterTrackDeparture = trackDeparture.isAfter(
              moment().tz(utcDeparture)
            );
            console.log(
              "TRACK DEPARTURE",
              trackDeparture,
              " and is afeter ",
              isAfterTrackDeparture
            );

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
            console.log(
              track.tramo,
              track.isbooking,
              moment().tz(utcDeparture).format(),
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
              // console.log("====== Esta disponible======> ", finalAmoutSeats <= amountSeatsUnity)
              // FIXME: create function just for request
              if (finalAmoutSeats <= amountSeatsUnity || isReqTrip) {
                tracks.push(track);
              }
            }
          });
        });

        let result = tracks;
        let resultado_ordenado = sortByKey(result, "shortdate");

        console.log("Tours ordered by shortdate");

        const toursFromatted = commonTours.formatteTours(resultado_ordenado);

        const toursCompanyFromatted = toursFromatted.map((tour) => {
          return {
            ...tour,
            company: commonCompany.formatCompany(tour.company),
          };
        });

        //console.log(toursFromatted)

        res.send(toursCompanyFromatted);
      }
    });
};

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

exports.getProfile = function (req, res) {
  console.log("obteniendo profile");
  let idCompany = req.params.idCompany;
  let filter = { _id: idCompany };
  CompanyModel.findOne(filter, function (err, company) {
    if (err) {
      res.status(500).send({ message: err });
    } else {

      const preferences = commonCompany.formatPreferences(company.preferences);

      const ratingDonate = commonCompany.formatLevelUser(
        company.ranking_donate.ranking
      );

      const levelDriver = commonCompany.formatLevelDriver(
        company.ranking_driver.total
      );

      const since = moment(company.since).format("MMMM YYYY");

      const ages =
        moment().diff(moment(company.birthday, "DD-MM-YYYY"), "years") +
        " años";

      const totalTours = `${
        company.total_tours
      } ${commonCompany.formatAmoutTours(company.total_tours)}`;

      const certifications = commonCompany.formatCertificatons({
        email: company.email,
        phone: company.phone,
        identification: company.idetification_document,
        license: company.driving_license,
      });

        let verified = company.phone.valid == 'valid'
          && company.email.valid == 'valid'
          && company.idetification_document.valid == 'valid'

      let profile = {
        name: company.name,
        verified,
        birthday: company.birthday,
        bio: company.bio,
        since: company.date_created,
        preferences: preferences,
        avatar: commonCompany.composeLogo(company.logo),
        certifications: {
          phone: company.phone.valid,
          email: company.email.valid,
        },
        ranking: company.ranking,
        totalComments: company.total_comments,
        comments: company.comments,
        idetification_document: company.idetification_document,
        driving_license: company.driving_license,
        ranking_driver: company.ranking_driver,
        ranking_donate: company.ranking_donate,
        phone: company.phone,
        email: company.email,
        total_tours: company.total_tours,
        ratingDonate,
        levelDriver,
        since,
        ages,
        totalTours,
        certificationsFormat: certifications
      };

      res.status(200).send(profile);
    }
  });
};

function sortByKey(array, key) {
  return array.sort(function (a, b) {
    let x = a[key];
    let y = b[key];
    return x < y ? -1 : x > y ? 1 : 0;
  });
}
