"use strict";
//const moment = require('moment');
const moment = require("moment-timezone");
let mongoose = require("mongoose");
var _ = require("underscore");
var _l = require("lodash");
let Tour = mongoose.model("Tours");
let Payment = mongoose.model("Payments");
let Counters = mongoose.model("Counters");
let Users = mongoose.model("Users");
let tiempoHoraAntesSalida = 0;
var _ = require("underscore");
const config = require("../../config");
const helpers = require("./helpers");
var frontend = config.URLWEB;
var clientController = require("../controllers/lomodeboaClientController");

const commonTours = require("./tours/common");
const commonCompany = require("./company/common");

function changeDateToDayDecember2019(date, who) {
  console.log("changeDateToDayDecember2019 date:" + date);
  if (!who) {
    let day = moment(date, "YYYY-MM-DD").day();
    console.log(day);
    let pastDay = 8 + day;
    pastDay = pastDay < 10 ? "0" + pastDay : pastDay;
    let pastDate = "2019-12-" + pastDay;
    console.log("reconfigurando fecha en el pasado " + pastDate);
    return pastDate;
  } else {
    return date;
  }
}

exports.searchSchedules = function (req, res) {
  console.log("Intentando recuperar horarios para todas las empresas");
  const data = req.body;

  console.log("BUscando viajes...");
  let salida = data.salida;
  let destino = data.destino;
  let isGlobal = data.global ? true : false;
  let numberSeatsRequest = data.numberSeatsRequest;
  let date_salida = data.date_salida;
  let company = _.has(data, "companyId") ? data.companyId : -1;
  let resultado_horarios = [];
  let horaSalida = "00:00";

  const attrDeparture = salida.type == "city" ? "city" : "name";
  const attrArrival = destino.type == "city" ? "city" : "name";

  let dateSalidaConvert = moment(date_salida, "DD-MM-YYYY").format(
    "YYYY-MM-DD"
  );

  // dateSalidaConvert = changeDateToDayDecember2019(dateSalidaConvert, null)

  let filter = [];

  if (company == -1) {
    filter = [
      { "route.tracks.lugar_origen.city": salida.city },
      { "route.tracks.lugar_origen.country": salida.country },
      { "route.tracks.lugar_destino.city": destino.city },
      { "route.tracks.lugar_destino.country": destino.country },
      { "route.tracks.shortdate": dateSalidaConvert },
      { cancelled: false },
    ];
  } else {
    filter = [
      { "route.tracks.lugar_origen.city": salida.city },
      { "route.tracks.lugar_origen.country": salida.country },
      { "route.tracks.lugar_destino.city": destino.city },
      { "route.tracks.lugar_destino.country": destino.country },
      { id_company: company },
      { "route.tracks.shortdate": dateSalidaConvert },
      { cancelled: false },
    ];
  }

  if (data.shipment.is) {
    console.log("-------->modal shipment");
    filter.push({ modal_tour: { $in: ["packages", "passangers-packages"] } });
  } else {
    console.log("-------->modal passanger");
    filter.push({ modal_tour: { $in: ["passangers", "passangers-packages"] } });
  }

  console.log("puestos solicitados " + numberSeatsRequest);
  console.log("box solicitados " + data.shipment.box);
  console.log("folder solicitados " + data.shipment.folder);
  console.log("filtros: ", filter);

  Tour.find({
    $and: filter,
  })
    .populate(
      "id_company",
      "name domain ranking ranking_driver logo private name address web_shop web type who timetables ranking_donate"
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
              console.log("------------" + timetable._id);
              return timetable._id == tour.id_timetable;
            });
            let isActiveTimeTable = timetable[0].active;
            console.log(timetable);
            console.log("------------" + isActiveTimeTable);
            console.log(track.type);
            const utcDeparture = track.lugar_origen.timezone.zoneName;
            let nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            // nowDate = changeDateToDayDecember2019(nowDate, track.company.who)
            //console.log("El momento para UTC del origen es " + utcDeparture + "con fecha " + nowDate);
            if (dateSalidaConvert.toString() == nowDate.toString()) {
              // console.log("misma fecha")
              if (isGlobal) {
                let lead = tour.lead;
                horaSalida = moment().add(lead, "m");
                horaSalida = moment(horaSalida)
                  .tz(utcDeparture)
                  .format("HH:mm")
                  .toString();
              } else {
                horaSalida = moment().add(tiempoHoraAntesSalida, "h");
                horaSalida = moment(horaSalida)
                  .tz(utcDeparture)
                  .format("HH:mm")
                  .toString();
              }
            }
            console.log(
              track.isbooking,
              track.shortdate,
              dateSalidaConvert,
              track.departure,
              horaSalida
            );

            if (
              track.isbooking &&
              track.shortdate == dateSalidaConvert &&
              track.departure >= horaSalida &&
              isActiveTimeTable
            ) {
              track.amount_seats_booking = getAmoutSeatsAviablesInTour(
                track.tramo_extendido,
                tour.seats
              );
              track.amount_seats_unity = amountSeatsUnity;
              let finalAmoutSeats =
                Number(track.amount_seats_booking) + Number(numberSeatsRequest);
              console.log(
                "((((((((((((((((((((disponible)))))))))))))))))))))",
                finalAmoutSeats,
                amountSeatsUnity
              );
              if (finalAmoutSeats <= amountSeatsUnity) {
                tracks.push(track);
              }
            }
          });
        });

        // console.log(attrArrival)
        let result = _.filter(tracks, (track) => {
          return (
            track.lugar_origen[attrDeparture] == salida.name &&
            track.lugar_destino[attrArrival] == destino.name
          );
        });

        let resultado_ordenado = sortByKey(result, "departure");
        //console.log(resultado_ordenado);
        res.send(resultado_ordenado);

        //rutaMasCorta(peticion_lorigen, peticion_ldestino)
        //let resultado_ordenado = sortByKey(resultado, 'hora_salida')
        //res.send(resultado_ordenado)
      }
    });
};

// recuperar los tour de un dia para una empresa

exports.searchSchedulesOneDay = function (req, res) {
  console.log(
    "Intentando recuperar horarios de una empresa para un día específico"
  );
  const data = req.body;
  let date_salida = data.date_salida;
  let company = data.companyId;
  let resultado_horarios = [];
  let horaSalida = "00:00";
  let tiempoHoraAntesSalida = -2;
  let dateSalidaConvert = moment(date_salida, "DD-MM-YYYY").format(
    "YYYY-MM-DD"
  );
  // dateSalidaConvert = changeDateToDayDecember2019(dateSalidaConvert, null)

  let filter = [
    { id_company: company },
    //FIXME: FILTRAR ENTRE UN RANGO DE FECHAS DE HOY PARA 7 DIAS ATRAS O HACER UN ARRAY DE FECHAS DE SALIDA
    { "route.tracks.shortdate": dateSalidaConvert },
    { cancelled: false },
  ];

  Tour.find(
    {
      $and: filter,
    },
    function (err, data) {
      if (err) {
        res
          .status(500)
          .send({ message: "Error al crear buscar horarios: ${err}" });
      } else {
        let len = data.length;
        console.log("Numero de empresas resultado :" + len);
        let tracks = [];
        _.each(data, (tour) => {
          let amountSeatsUnity = tour.unity
            ? getAoumntSeatsUnity(tour.unity.seats)
            : 0;
          _.each(tour.route.tracks, (track) => {
            track.stops = tour.route.stops;
            track.time_start = tour.departure;
            track.idTour = tour._id;
            track.unity = tour.unity;
            track.driver = tour.driver;
            track.sales = { local: 0.0, internet: 0.0, point: 0.0 };
            track.id_company = tour.id_company;
            track.seats = tour.seats;
            const utcDeparture = track.lugar_origen.timezone
              ? track.lugar_origen.timezone.zoneName
              : "America/Guayaquil";
            let isSameDay = false;
            let nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            // nowDate = changeDateToDayDecember2019(nowDate, track.company.who)
            //console.log("El momento para UTC del origen es " + utcDeparture + "con fecha " + nowDate);

            if (dateSalidaConvert.toString() == nowDate.toString()) {
              // console.log("misma fecha")
              isSameDay = true;
              horaSalida = moment().add(tiempoHoraAntesSalida, "hour");
              horaSalida = moment(horaSalida)
                .tz(utcDeparture)
                .format("HH:mm")
                .toString();
            }
            //console.log("hora salida minima" + horaSalida);
            //console.log("444444444444444")
            //console.log( moment(dateSalidaConvert).isAfter(nowDate));
            if (
              track.departure >=
                moment().tz(utcDeparture).format("HH:mm").toString() &&
              isSameDay
            ) {
              track.status = "ontime";
            } else {
              track.status = moment(dateSalidaConvert).isAfter(nowDate)
                ? "ontime"
                : "let";
            }
            // descomentar si solo se quiere mostrar los previos con dos horas en adelante
            //if (track.isbooking && track.shortdate == dateSalidaConvert && track.departure >= horaSalida) {
            if (track.isbooking && track.shortdate == dateSalidaConvert) {
              track.amount_seats_booking = getAmoutSeatsAviablesInTour(
                track.tramo_extendido,
                tour.seats
              );
              track.amount_seats_unity = amountSeatsUnity;
              track.color = tour.route.color;
              tracks.push(track);
            }
          });
        });
        let resultado_ordenado = sortByKey(tracks, "departure");
        res.send(resultado_ordenado);
      }
    }
  );
};

//recuperear todos los tours activos
exports.getToursForCompanyFilter = function (req, res) {
  console.log("Intentando recuperar horarios de una emprea con filtros");
  const data = req.body;
  let date_salida = data.date_salida;
  let company = data.companyId;
  let resultado_horarios = [];
  let horaSalida = "00:00";
  let tiempoHoraAntesSalida = -2;
  let filter = [{ id_company: company }];
  if (data.cancelled) {
    console.log("filtro cancelled activado: " + data.cancelled);
  }

  Tour.find(
    {
      $and: filter,
    },
    function (err, tours) {
      if (err) {
        res
          .status(500)
          .send({ message: "Error al crear buscar horarios: ${err}" });
      } else {
        let len = tours.length;
        let result = [];
        console.log("Numero de tours resultado :" + len);
        if (data.active) {
          result = _.filter(tours, (tour) => {
            const utcDeparture = tour.route.stops[0].timezone
              ? tour.route.stops[0].timezone.zoneName
              : "America/Guayaquil";
            let nowDate = moment().tz(utcDeparture);
            console.log(moment(nowDate).isBefore(moment(tour.date)));
            return (
              moment(nowDate).isBefore(moment(tour.date)) && !tour.cancelled
            );
          });
        } else {
          result = _.filter(tours, (tour) => {
            const utcDeparture = tour.route.stops[0].timezone
              ? tour.route.stops[0].timezone.zoneName
              : "America/Guayaquil";
            let nowDate = moment().tz(utcDeparture);
            console.log(moment(nowDate).isAfter(moment(tour.date)));
            return moment(nowDate).isAfter(moment(tour.date)) || tour.cancelled;
          });
        }
        // let resultado_ordenado = sortByKey(result, 'date_created')
        res.send(result.reverse());
      }
    }
  );
};

exports.getOneTourNext = function (req, res) {
  console.log("Intentando recuperar un tour next");
  const data = req.body;
  data.client == data.client || "none";
  let filter = [
    {
      id_company: data.companyId,
      active: true,
      cancelled: false,
      modal_tour: { $in: ["passangers", "packages", "passangers-packages"] },
    },
  ];

  Tour.find({
    $and: filter,
  })
    .populate(
      "id_company",
      "_id name adress logo domain gender bio comments total_comments ranking birthday preferences"
    )
    .populate({
      path: "seats.booking_tracks.main_passanger",
      model: "Companies_",
      select: "_id id_company name last_name logo total_comments ranking ",
    })
    .populate({
      path: "boxes.booking_tracks.main_passanger",
      model: "Companies_",
      select: "_id id_company name last_name logo total_comments ranking ",
    })
    .populate({
      path: "folders.booking_tracks.main_passanger",
      model: "Companies_",
      select: "_id id_company name last_name logo total_comments ranking ",
    })
    .exec(function (err, tours) {
      if (err) {
        res
          .status(500)
          .send({ message: "Error al crear buscar horarios: ${err}" });
      } else {
        if (tours) {
          //console.log(tours);
          let result = _.filter(tours, (tour) => {
            const utcDeparture = tour.route.stops[0].timezone
              ? tour.route.stops[0].timezone.zoneName
              : "America/Guayaquil";
            let nowDate = moment().tz(utcDeparture);
            //console.log(moment(nowDate).format(), moment(tour.date).format())
            //console.log(moment(nowDate).isBefore(moment(tour.date)));
            return (
              moment(nowDate).isBefore(moment(tour.date)) && !tour.cancelled
            );
          });

          //const tour = _.sortBy(tours, "date").reverse()[0];

          //const tour = _.sortBy(tours, function (item) {
          //return -moment(item.shortdate, "YYYY-MM-DD").unix(); // parse date with moment >> format to UNIX timestamp
          //})[0];


          //console.log("----------", tour);

          let tour =  sortByKey(result, 'shortdate');
          //console.log(tour)
          tour = tour[0];


          if (tour === undefined) {
            res.send({});
            return;
          }

          const utcDeparture = tour.route.stops[0].timezone.zoneName;
          const departure = moment(
            tour.shortdate + " " + tour.departure,
            "YYYY-MM-DD HH:mm"
          ).tz(utcDeparture);
          const nowDate = moment().tz(utcDeparture);
          tour.active = nowDate.isBefore(departure);
          const isOwner = data.client == tour.id_company._id;
          console.log(
            "recuperado: ",
            tour._id,
            "owner ",
            tour.id_company._id,
            " client ",
            data.client
          );
          res.send(tour);
        } else {
          res.send({});
        }
      }
    });
};

exports.getOneTour = function (req, res) {
  console.log("Intentando recuperar un tour");
  const data = req.body;
  const addViews = data.counter == "add" ? true : false;
  console.log(addViews);
  data.client == data.client || "none";
  let filter = [{ _id: data.id }];

  const trackId = data.trackId ? data.trackId : 0;

  Tour.findOne({
    $and: filter,
  })
    .populate(
      "id_company",
      "_id name adress logo domain gender bio comments total_comments ranking birthday preferences"
    )
    .populate({
      path: "seats.booking_tracks.main_passanger",
      model: "Companies_",
      select: "_id id_company name last_name logo total_comments ranking ",
    })
    .populate({
      path: "boxes.booking_tracks.main_passanger",
      model: "Companies_",
      select: "_id id_company name last_name logo total_comments ranking ",
    })
    .populate({
      path: "folders.booking_tracks.main_passanger",
      model: "Companies_",
      select: "_id id_company name last_name logo total_comments ranking ",
    })
    .exec(function (err, tour) {
      if (err) {
        res
          .status(500)
          .send({ message: "Error al crear buscar horarios: ${err}" });
      } else {
        if (tour) {
          const utcDeparture = tour.route.stops[0].timezone.zoneName;
          const departure = moment(
            tour.shortdate + " " + tour.departure,
            "YYYY-MM-DD HH:mm"
          ).tz(utcDeparture);
          const nowDate = moment().tz(utcDeparture);
          tour.active = nowDate.isBefore(departure);
          const isOwner = data.client == tour.id_company._id;
          console.log(
            "recuperado: ",
            tour._id,
            "owner ",
            tour.id_company._id,
            " client ",
            data.client
          );

          if (addViews && !isOwner) {
            updateCounterViewsInTour(data.id, 1);
          }

          const tourFormated = {
            ...tour._doc,
            dapartureDate: commonTours.formatDepartureDate(tour.shortdate),
            bktg: commonTours.populateBookings(tour.seats),
            userPreferences: commonCompany.formatPreferences(
              tour.id_company.preferences
            ),
            automatic: commonTours.formatAutomatic(tour.automatic_booking),
            trackInTour: commonTours.getTrackInTour(tour.route.tracks, trackId),
          };

          console.log(tourFormated);

          res.send(tourFormated);
        } else {
          res.send({});
        }
      }
    });
};

function updateCounterViewsInTour(idTour, value = 1) {
  console.log("update total views para tour ", idTour, " con valor ", value);
  Tour.updateOne({ _id: idTour }, { $inc: { views: value } }, (err, msg) => {
    if (err) {
      console.log(err);
    } else {
      console.log(msg);
      console.log("incremento/decremento total views actualizado");
    }
  });
}

exports.updateCounterViewsInTour = updateCounterViewsInTour;

//buscar todos los tickets de una empresa por rango de fechas
exports.findTickets = function (req, res) {
  const data = req.body;
  let companyId = data.companyId;
  let since = moment(data.since, "DD-MM-YYYY").isValid()
    ? moment(data.since, "DD-MM-YYYY").subtract(1, "days").format("YYYY-MM-DD")
    : "";
  let until = moment(data.until, "DD-MM-YYYY").isValid()
    ? moment(data.until, "DD-MM-YYYY").add(1, "days").format("YYYY-MM-DD")
    : "";
  let trackName = data.track;
  let passangerName = data.passanger;
  let agentName = data.agent;
  let codeTicket = data.codeTicket;
  let tourId = data.tour;
  let shortdate = moment(data.shortdate, "DD-MM-YYYY").isValid()
    ? moment(data.shortdate, "DD-MM-YYYY")
        .subtract(1, "days")
        .format("YYYY-MM-DD")
    : "";
  let shortdateF = moment(data.shortdateF, "DD-MM-YYYY").isValid()
    ? moment(data.shortdateF, "DD-MM-YYYY").add(1, "days").format("YYYY-MM-DD")
    : "";
  let numberUnity = data.unity;
  console.log(
    "Intentando recuperar tickets de una empresa entre" +
      since +
      " y " +
      until +
      " o " +
      shortdate +
      " y " +
      shortdateF
  );
  //console.log('codeti' + codeTicket);

  let filter = [];
  filter.push({ id_company: companyId });

  if (tourId != "") filter.push({ _id: mongoose.Types.ObjectId(tourId) });
  if (since != "" && (until != "") & (tourId == ""))
    filter.push({
      "seats.booking_tracks.date_created": { $gt: since, $lt: until },
    });
  if (shortdate != "" && (shortdateF != "") & (tourId == ""))
    filter.push({
      "route.tracks.shortdate": { $gt: shortdate, $lt: shortdateF },
    });
  if (trackName != "") filter.push({ "seats.booking_tracks.track": trackName });
  // if (agentName != "") filter.push({ "seats.booking_tracks.seller.name": agentName })
  if (numberUnity != "") filter.push({ "unity.number": numberUnity });
  if (codeTicket != "")
    filter.push({
      "seats.booking_tracks.ticket_code": {
        $regex: codeTicket + ".*",
        $options: "i",
      },
    });
  if (passangerName != "") {
    filter.push({
      $or: [
        {
          "seats.booking_tracks.passanger.name": {
            $regex: passangerName + ".*",
            $options: "i",
          },
        },
        {
          "seats.booking_tracks.passanger.last_name": {
            $regex: passangerName + ".*",
            $options: "i",
          },
        },
      ],
    });
  }

  console.log(filter);

  Tour.find({ $and: filter })
    .populate("seats.booking_tracks.seller", "name place")
    .populate(
      "id_company",
      "name adress logo domain terms_service legal_name number_identification phone"
    )
    .exec(function (err, data) {
      //console.log(data)
      if (err) {
        console.log(err);
        res.status(200).send({ message: err });
      } else {
        let listSeatsBooked = [];
        if (data.length > 0) {
          const tour0 = data[0];
          let tourParse = {
            date: tour0.date,
            shortdate: tour0.shortdate,
            departure: tour0.departure,
            unity: tour0.unity,
            driver: tour0.driver,
            route: tour0.route,
          };
          _.each(data, (tour) => {
            _.each(tour.seats, (seat) => {
              if (seat.booking_tracks.length > 0) {
                _.each(seat.booking_tracks, (bkt) => {
                  //console.log(bkt)
                  bkt.number = seat.number;
                  bkt.unity = tour.unity;
                  bkt.id_tour = tour._id;
                  let track = _.filter(tour.route.tracks, (track) => {
                    if (track.tramo_extendido == bkt.name) return track;
                  });
                  bkt.departure = track[0] ? track[0].departure : "";
                  bkt.shortdate = track[0] ? track[0].shortdate : "";
                  bkt.route = tour.route;
                  let dateBooking = moment(bkt.date_created, "YYYY-MM-DD");
                  //console.log("fecha booking convertida " + dateBooking);
                  let isBetween = dateBooking.isBetween(
                    moment(since, "YYYY-MM-DD"),
                    moment(until, "YYYY-MM-DD")
                  );

                  let dateShortDate = moment(bkt.shortdate, "YYYY-MM-DD");

                  let isBetweenDeparture = dateShortDate.isBetween(
                    moment(shortdate, "YYYY-MM-DD"),
                    moment(shortdateF, "YYYY-MM-DD")
                  );
                  //console.log("Booking esta entre las fechas " + isBetween);
                  let isTrack = trackName == "" ? true : trackName == bkt.track;
                  //let isShortDate = shortdate == "" ? true : tour.shortdate == shortdate;
                  //console.log(shortdate)
                  let isUnity =
                    numberUnity == "" ? true : tour.unity.number == numberUnity;
                  let fullName = "Temporal";
                  if (bkt.passanger)
                    fullName =
                      bkt.passanger.name + " " + bkt.passanger.last_name;
                  let isPassanger =
                    passangerName == ""
                      ? true
                      : fullName
                          .toLowerCase()
                          .indexOf(passangerName.toLowerCase()) > -1;

                  let fullNameSeller = bkt.seller
                    ? bkt.seller.name
                    : "Temporal";

                  let isAgent =
                    agentName == ""
                      ? true
                      : fullNameSeller
                          .toLowerCase()
                          .indexOf(agentName.toLowerCase()) > -1;

                  let isCodeTicket =
                    codeTicket == "" || !bkt.ticket_code
                      ? true
                      : bkt.ticket_code
                          .toLowerCase()
                          .indexOf(codeTicket.toLowerCase()) > -1;
                  let isTour = tourId == "" ? true : tour._id == tourId;

                  if (tour._id == tourId || (since == "" && until == ""))
                    isBetween = true;
                  if (
                    tour._id == tourId ||
                    (shortdate == "" && shortdateF == "")
                  )
                    isBetweenDeparture = true;
                  //console.log(isBetween, isTrack, isPassanger, isCodeTicket, isTour, isAgent, isShortDate, isUnity)
                  if (
                    isBetween &&
                    isBetweenDeparture &&
                    isTrack &&
                    isPassanger &&
                    isCodeTicket &&
                    isTour &&
                    isAgent &&
                    isUnity
                  ) {
                    // copia profunda de un objeto
                    let bktParse = JSON.parse(JSON.stringify(bkt));
                    let currency = tour.route.tracks[0].prices.currency;
                    bktParse.company = tour.id_company;
                    bktParse.company.logo = frontend + tour.company.logo;
                    bktParse.currency = currency;
                    bktParse.driver = tour.driver;
                    listSeatsBooked.push(bktParse);
                  }
                });
              }
            });

            if (data.indexOf(tour) + 1 == data.length) {
              if (listSeatsBooked.length > 0) {
                let attrSort = tourId == "" ? "date_created" : "number";
                let resultado_ordenado = sortByKey(listSeatsBooked, attrSort);
                if (attrSort != "number")
                  resultado_ordenado = resultado_ordenado.reverse();

                //console.log(resultado_ordenado);

                res
                  .status(200)
                  .send({ tickets: resultado_ordenado, tour: tourParse });
              } else {
                console.log("enviar solo el tour");
                res.status(200).send({ tickets: [], tour: tourParse });
              }
            }
          });
        } else {
          console.log("enviar vacio");
          res.status(200).send({ tickets: [], tour: [] });
        }
      }
    });

  // Tour.find({
  //         $and: filter
  //     },
  //     function(err, data) {
  //         if (err) {
  //             res.status(500).send({ message: 'Error al buscar tickets: ${err}' })
  //         } else {
  //             let len = data.length;
  //             console.log("En busqueda de tickets. Numero de tours resultado :" + len)
  //             let listSeatsBooked = [];
  //             _.each(data, (tour) => {
  //                 _.each(tour.seats, seat => {
  //                     if (seat.booking_tracks.length > 0) {
  //                         _.each(seat.booking_tracks, bkt => {
  //                             bkt.number = seat.number;
  //                             let track = _.map(tour.route.tracks, track=>{
  //                                 if(track.tramo_corto == bkt.name)
  //                                     return track
  //                             });
  //                             bkt.departure = track[0] ? track[0].departure : '';
  //                             let dateBooking = moment(bkt.date_created, "YYYY-MM-DD");
  //                             //console.log("fecha booking convertida " + dateBooking);
  //                             let isBetween = dateBooking.isBetween(since, until);
  //                             //console.log("Booking esta entre las fechas " + isBetween);
  //                             let isTrack = trackName == "" ? true : (trackName == bkt.track)
  //                             let fullName = 'Temporal';
  //                             if(bkt.passanger)
  //                                 fullName = bkt.passanger.name + ' ' + bkt.passanger.last_name;
  //                             let isPassanger = passangerName == "" ?
  //                                 true : (fullName.toLowerCase().indexOf(passangerName.toLowerCase()) > -1);
  //                             let isCodeTicket = codeTicket == "" || !bkt.ticket_code ?
  //                                 true : (bkt.ticket_code.toLowerCase().indexOf(codeTicket.toLowerCase()) > -1);
  //                             let isTour = tourId == "" ? true : tour._id == tourId;
  //                             if (isBetween && isTrack && isPassanger && isCodeTicket && isTour) {
  //                                 listSeatsBooked.push(bkt);
  //                             }
  //                         });
  //                     }

  //                 });

  //             // console.log("enconrteados ...... " + listSeatsBooked.length)
  //             if(data.indexOf(tour) + 1 == data.length){
  //                 if(listSeatsBooked.length>0){
  //                     setUsersInSeats(listSeatsBooked).then(function(result) {
  //                         //console.log("+++++++++++"+result)
  //                         let attrSort = tourId == '' ? 'date_created' : 'number'
  //                         let resultado_ordenado = sortByKey(result, attrSort);
  //                         if(attrSort != 'number')
  //                             resultado_ordenado = resultado_ordenado.reverse();
  //                         res.send(resultado_ordenado);
  //                     });

  //                 }else{
  //                      res.send([]);
  //                 }
  //              }
  //             });

  //         }
  //     });
};

// var setUsersInSeats = function(listSeatsBooked, id){
//     return new Promise(function(resolve, reject) {
//        let listSeatsBookedSeted = []
//        _.each(listSeatsBooked, (seat, index)=>{
//             console.log(index+1);
//             let query = { _id: seat.seller };
//             Users.findOne((query), function(err, user) {
//                 if(err){
//                    console.log(err)
//                 }
//                 else{
//                    seat.agent = { name: user.nombre, company: user.company}
//                    listSeatsBookedSeted.push(seat);
//                    //console.log(listSeatsBooked.indexOf(seat));
//                    // console.log("long----- " + listSeatsBooked.length);
//                     if(listSeatsBooked.indexOf(seat) + 1 == listSeatsBooked.length){
//                         resolve(listSeatsBookedSeted)
//                     }
//                 }
//             });
//         });
//     });
// }

exports.getTicket = function (req, res) {
  const data = req.body;
  let idTour = data.idTour;
  let idTicket = data.idTicket;

  console.log(
    "Intentando recuperar un ticket par tour " +
      idTour +
      " con id ticket: " +
      idTicket
  );

  let filter = [{ _id: idTour }];
  Tour.findOne({ $and: filter })
    .populate("seats.booking_tracks.seller", "name")
    .exec(function (err, data) {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err });
      } else {
        if (data) {
          let ticket = [];
          _.each(data.seats, (seat) => {
            let ti = _.filter(seat.booking_tracks, (bkt) => {
              return bkt.id_ticket == idTicket;
            });
            if (ti.length > 0) ticket = [ti];
          });
          //console.log(ticket)
          if (ticket) {
            let ticketParse = ticket[0];
            ticketParse[0].unity = data.unity;
            let track = _.filter(data.route.tracks, (track) => {
              if (track.tramo_extendido == ticketParse[0].name) return track;
            });
            // console.log(track);
            ticketParse[0].departure = track[0] ? track[0].departure : "";
            ticketParse[0].shortdate = track[0] ? track[0].shortdate : "";
            let ticketClon = JSON.parse(JSON.stringify(ticketParse));
            ticketClon[0].currency = track[0] ? track[0].prices.currency : "";
            ticketClon[0].fulltrack = track[0];
            ticketClon[0].idTour = data._id;
            ticketClon[0].bkt = ticket[0][0];

            console.log(ticketClon[0].currency);

            res.status(200).send({ message: "Ok", data: ticketClon });
          } else {
            res.status(500).send({ message: "No existe ticket" });
          }
        } else {
          res.status(500).send({ message: "No existe tour" });
        }
      }
    });
};

//agregar seat al booking en un tour
exports.cancelTicket = function (req, res) {
  const data = req.body;
  let idTour = data.idTour;
  let idTicket = data.idTicket;
  const number = data.number;
  const value = data.value;
  console.log(
    "Intentando cancelar ticket " +
      idTicket +
      " del tour " +
      idTour +
      " asiento " +
      number
  );
  Tour.updateOne(
    {
      _id: idTour,
      // "seats.booking_tracks.payments.status":"successful"
    },
    {
      $set: {
        "seats.$[seat].booking_tracks.$[bkt].status": "cancelled",
        //vamos a quitar
        "seats.$[seat].booking_tracks.$[bkt].payments.$[pay].status": "changed",
        "seats.$[seat].booking_tracks.$[bkt].payments.$[pay].total": value,
        "seats.$[seat].booking_tracks.$[bkt].passanger.value": value,
      },
    },
    {
      arrayFilters: [
        { "seat.number": number },
        { "bkt.id_ticket": mongoose.Types.ObjectId(idTicket) },
        { "pay.status": { $in: ["successful", "changed"] } },
      ],
    },
    (err, tour) => {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err });
      } else {
        console.log(tour);
        //update payment registerInPayments(tourId, trackCities, passangers, paymentData, track, data.companyId);
        res.status(200).send({ message: "OK" });
      }
    }
  );
};

function getAoumntSeatsUnity(floors) {
  let numberSeatsUnity = 0;
  _.each(floors, (floor) => {
    numberSeatsUnity += parseInt(floor.number);
  });
  return numberSeatsUnity;
}

function getAmoutSeatsAviablesInTour(track, seats) {
  console.log(
    "recuperando número de asientos reservados para el tramo " + track
  );
  console.log(seats);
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
  console.log("******** asientos reservados *** : " + numberSeatsBooking);
  return numberSeatsBooking;
}

//hay que borrar posiblmente
exports.createBooking = function (req, res) {
  // const data = req.body;
  // const tourId = mongoose.Types.ObjectId(data.tourId);
  // console.log("registrando booking temporal en tour " + tourId);
  // const trackId = data.trackId;
  // const booking = data.booking;
  // const endMoment = moment().add(config.MINUTES_ALLOW_FINISH_BOOKING, 'minutes').unix();
  // booking._id = new mongoose.Types.ObjectId();
  // booking.tiempo_fin = endMoment;
  // booking.seats = [];
  // Tour.updateOne({
  //         $and: [
  //             //{ _id: tourId}, {"route.tracks.id":trackId },
  //             { _id: tourId }
  //         ]
  //     }, { $push: { "route.tracks.$.bookings": booking } },
  //     (err, resp) => {
  //         if (err) {
  //             console.log(err);
  //             res.status(200).send({ message: err })
  //         } else {
  //             console.log(resp);
  //             res.status(200).send({ message: 'OK', id_booking: booking._id })
  //         }
  //     }
  // );
};

//agregar seat al booking en un tour
exports.bookingSeat = function (req, res) {
  const data = req.body;
  const tourId = mongoose.Types.ObjectId(data.tourId);
  console.log("Intentando reservar asiento " + tourId);
  const seat = data.seat;
  seat.booking_tracks[0].time_expire = moment()
    .add(config.MINUTES_ALLOW_FINISH_BOOKING, "minutes")
    .unix();
  //const utcDeparture = track.lugar_origen.timezone.zoneName; // Tomar dinámicamente la zona horaria
  //TODO: TOMAR LA ZONA HORARIA DINAMICAMENTE DESDE LA COMPANY
  const utcDeparture = "America/Guayaquil";
  const nowDate = moment().tz(utcDeparture).format();
  seat.booking_tracks[0].date_created = nowDate;

  seat.booking_tracks[0].seller = mongoose.Types.ObjectId(
    seat.booking_tracks[0].seller
  );
  seat.booking_tracks[0].main_passanger = mongoose.Types.ObjectId(
    seat.booking_tracks[0].main_passanger
  );
  Tour.findOne({ _id: tourId, "seats.number": seat.number }, (err, tour) => {
    if (err) {
      console.log(err);
      res.status(200).send({ message: err });
    } else {
      //console.log(tour);
      seat.booking_tracks[0].id_ticket = new mongoose.Types.ObjectId();
      if (!tour) {
        //crear asiento si no existe
        createSeat(tourId, seat);
        res.status(200).send({ message: "OK", data: seat });
      }
      //function(tourId, number, tramo)
      else
        chekSeatAviability(
          data.tourId,
          seat.number,
          seat.booking_tracks[0].name
        ).then(function (result) {
          if (result == true) {
            console.log("********************** asiento DISPONIBLE");
            pushTramoInBookingTracks(tourId, seat);
            res.status(200).send({ message: "OK", data: seat });
          } else {
            console.log("********************** asiento no disponible");
            res.status(500).send({ message: "Bussy" });
          }
        });
    }
  });
};

function createSeat(tourId, seat) {
  Tour.updateOne(
    { _id: tourId },
    {
      $push: { seats: seat },
    },
    (err, res) => {
      if (err) {
        console.log(err);
      } else {
        console.log(res);
      }
    }
  );
}

function pushTramoInBookingTracks(tourId, seat) {
  console.log(seat);
  Tour.updateOne(
    { _id: tourId, "seats.number": seat.number },
    { $push: { "seats.$.booking_tracks": seat.booking_tracks[0] } },
    (err, res) => {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err });
      } else {
        console.log(res);
      }
    }
  );
}

//obtener el nombre del tramo
var chekSeatAviability = function (tourId, number, tramo) {
  console.log(
    "Verificando disponibilidad para track de" +
      tourId +
      " para el tramo " +
      tramo +
      "en el asiento: " +
      number
  );
  tourId = mongoose.Types.ObjectId(tourId);
  //number = parseInt(number);
  return new Promise(function (resolve, reject) {
    Tour.findOne(
      {
        $and: [{ _id: tourId, "seats.number": number }],
      },
      (err, tours) => {
        if (err) {
          console.log(err);
          reject();
        } else {
          //console.log(tours)

          let seatToBook = _.filter(tours.seats, (seat) => {
            return seat.number == number;
          });

          let sbkt = _.filter(seatToBook[0].booking_tracks, (bkt) => {
            // NOTE: se agrega status == 'paid', para retornar los asientos con el mismo tramo y que esten pagados
            // FIXME: el cheking debe estatr dentro de los tiempos de de expire
            return (
              bkt.name == tramo &&
              (bkt.status == "paid" || bkt.status == "checking")
            );
          });
          //console.log("00000000000000000000000000000000000000")
          //console.log(sbkt)
          let isAviableSeat = sbkt.length > 0 ? false : true;
          //console.log("++++++++++--+ is aviabe" + isAviableSeat);
          resolve(isAviableSeat);
        }
      }
    );
  });
};

//recueprar asientos disponibles para un tramo
exports.getTrackInfoFromTour = function (req, res) {
  const tourId = req.params.idTour;
  const tramo = req.params.tramo;
  const userId = req.params.idUser;
  const isGlobal = req.params.global == "true" ? true : false;
  console.log(
    "+++++++++++++++++++" +
      isGlobal +
      "/////////////////////////4/////////////////////////////////////////////"
  );
  console.log("Recuperando infotrack de" + tourId + " para el tramo " + tramo);
  findTrack(tourId, tramo, isGlobal).then(
    function (track) {
      res.status(200).send({
        tramo: track.tramo_extendido,
        track: track,
        tramo_cities: track.tramo,
      });
    },
    function (err) {
      res.status(500).send({ err: err });
    }
  );
};

//recueprar asientos disponibles para un tramo
exports.getSeatsOfTour = function (req, res) {
  const tourId = req.params.idTour;
  const tramo = req.params.tramo;
  const userId = req.params.idUser;
  const code = req.params.code;
  const isGlobal = req.params.global == "true" ? true : false;
  console.log(
    "+++++++++++++++++++" +
      isGlobal +
      "/////////////////////////4/////////////////////////////////////////////"
  );
  console.log("Recuperando asientos de" + tourId + " para el tramo " + tramo);
  findTrack(tourId, tramo, isGlobal).then(
    function (track) {
      cleanSeatsExpirate(tourId, track.tramo_extendido, userId, code).then(
        function (result) {
          findSeatsForTrack(tourId, track.tramo_extendido).then(function (
            seats
          ) {
            res.status(200).send({
              seats: seats,
              tramo: track.tramo_extendido,
              track: track,
              tramo_cities: track.tramo,
            });
          });
        }
      );
    },
    function (err) {
      res.status(500).send({ err: err });
    }
  );
};

//recueprar asientos disponibles para un tramo
exports.getReloadSeatsOfTour = function (req, res) {
  const tourId = req.params.idTour;
  const tramo = req.params.tramo;
  const userId = req.params.idUser;
  const code = req.params.code;
  const isGlobal = req.params.global == "true" ? true : false;
  console.log("isGlobal===============" + isGlobal);
  console.log("Recargando asientos de" + tourId + " para el tramo " + tramo);
  findTrack(tourId, tramo, isGlobal).then(
    function (track) {
      findSeatsForTrack(tourId, track.tramo_extendido).then(function (seats) {
        res
          .status(200)
          .send({ seats: seats, tramo: track.tramo_extendido, track: track });
      });
    },
    function (err) {
      res.status(500).send({ err: err });
    }
  );
};

//obtener el nombre del tramo
var findTrack = function (tourId, trackId, isGlobal = false) {
  console.log("Recuperando track de" + tourId + " para el tramo " + trackId);
  tourId = mongoose.Types.ObjectId(tourId);
  return new Promise(function (resolve, reject) {
    Tour.findOne({ $and: [{ _id: tourId }] })
      .populate(
        "id_company",
        "name adress birthday preferences ranking ranking_driver driving_license identification_document email bio total_comments gender logo domain terms_service legal_name idetification_document phone"
      )
      .exec(function (err, tours) {
        if (err) console.log(err);
        else {
          try {
            //console.log(tours)
            //
            const certifications = commonCompany.formatCertificatons({
              email: tours.id_company.email,
              phone: tours.id_company.phone,
              identification: tours.id_company.idetification_document,
              license: tours.id_company.driving_license,
            });

            let track = JSON.parse(JSON.stringify(tours.route.tracks[trackId]));
            track.unity = tours.unity;

            track.company = {
              ...commonCompany.formatCompany(tours.id_company),
              certifications,
            };

            track.driver = tours.driver;
            track.isActiveSaleInternet = track.prices.types[1].active;
            track.route = tours.route;
            track.automatic_booking = tours.automatic_booking;

            track.departureDate = commonTours.formatDepartureDate(
              track.shortdate
            );

            const utcDeparture = track.lugar_origen.timezone
              ? track.lugar_origen.timezone.zoneName
              : "America/Guayaquil";

            const nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            let nowTime = moment().tz(utcDeparture).format("HH:mm").toString();
            let dateDepartureTour = track.shortdate;
            let timeDepartureTour = track.departure;
            const isAviableToSale = isGlobal
              ? track.isActiveSaleInternet
              : true;
            if (
              (isAviableToSale &&
                nowDate == dateDepartureTour &&
                nowTime <= timeDepartureTour) ||
              nowDate < dateDepartureTour
            )
              resolve(track);
            else reject("El tour ya no esta disponible");
          } catch (err) {
            console.log(err);
            reject(err);
          }
        }
      });
  });
};

// limpiar los asientos caducados
var cleanSeatsExpirate = function (tourId, tramo, seller, code) {
  console.log(code);
  console.log(
    "Limpinado seats de" +
      tourId +
      " para el tramo " +
      tramo +
      " seller: " +
      seller +
      " code: " +
      code
  );
  tourId = mongoose.Types.ObjectId(tourId);
  return new Promise(function (resolve, reject) {
    let filtro = {
      $and: [{ _id: tourId }, { "seats.booking_tracks.seller": seller }],
    };

    Tour.findOne(
      {
        $and: [{ _id: tourId }],
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          let seats = tours.seats;
          let seatsBooking = _.map(seats, (seat) => {
            //devuelve los asientos ocupados
            let bktBookings = _.filter(seat.booking_tracks, (bkt) => {
              let isTimeOut =
                moment(bkt.time_expire).valueOf() < moment().unix();
              if (bkt.status == "paid") return true;
              else if (isTimeOut) return false;
              //si alguna de las siguientes es verdadero entonces esta ocupado y no puede liberar el asiento
              // si el tramo reservado es diferente o es otro vendedor u otro codigo
              else
                return (
                  bkt.name != tramo || bkt.seller != seller || bkt.code != code
                );
            });
            seat.booking_tracks = bktBookings;
            return seat;
          });
          Tour.updateOne(
            {
              $and: [{ _id: tourId }],
            },
            { $set: { seats: seatsBooking } },
            (err, tours) => {
              if (err) console.log(err);
              else console.log("tours");
              resolve(true);
            }
          );
        }
      }
    );
  });
};

//obtener asientos ocuapdos
var findSeatsForTrack = function (tourId, tramo) {
  console.log("Recuperando seats de" + tourId + " para el tramo " + tramo);
  tourId = mongoose.Types.ObjectId(tourId);

  return new Promise(function (resolve, reject) {
    Tour.findOne(
      {
        $and: [{ _id: tourId }],
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          let seats = [];
          _.each(tours.seats, (seat) => {
            //console.log("parte de limso lugar" + isCancelled(tramo, seat.booking_tracks))
            if (
              isTrackPartOfPath(tramo, seat.booking_tracks) &&
              !isCancelled(tramo, seat.booking_tracks)
            ) {
              seats.push(seat);
            }
          });
          //console.log(seats);
          resolve(seats);
        }
      }
    );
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

// crea el documento de pago
//NOTE: cuando son multiples trayectos se recibira del mismo pasajero varios tickets
function registerInPayments(
  tourId,
  track,
  passangers,
  paymentData,
  trackDetail,
  companyId,
  idBooking,
  status
) {
  console.log("registrando en payments con agente " + paymentData.agent);
  return new Promise(function (resolve, reject) {
    let detailPayment = _.map(passangers, (passanger) => {
      const booking = {
        track_name: track,
        track_detail_name: trackDetail,
        seat_number: passanger.number,
        name_passanger: passanger.name + " " + passanger.last_name,
        type_passanger: passanger.type_passanger,
        total: passanger.value,
        id_ticket: mongoose.Types.ObjectId(passanger.id_ticket),
        id_tour: mongoose.Types.ObjectId(tourId),
      };
      return booking;
    });

    //TODO: CAMBIAR ESTO PARA TOMAR DINAMICAMENTE LA ZONA HORARIA DE LA EMPRESA
    const utcDeparture = "America/Guayaquil";
    const nowDate = moment().tz(utcDeparture).format();

    const payment = {
      _id: paymentData.id,
      id_booking: idBooking,
      date_created: nowDate,
      total: paymentData.total,
      status: status,
      client: paymentData.payer,
      channel: paymentData.channel,
      agent: mongoose.Types.ObjectId(paymentData.agent),
      detail: detailPayment,
      id_company: mongoose.Types.ObjectId(companyId),
    };

    Payment.insertMany(payment, function (err) {
      if (err) {
        console.log(err);
        reject();
      } else {
        resolve(true);
      }
    });
  });
}

//agregar seat al booking en un tour
exports.payBookingSeat = function (req, res) {
  payBooking(req, res);
};

async function payBooking(req, res) {
  const data = req.body;
  const tourId = mongoose.Types.ObjectId(data.tourId);
  const passangers = data.passangers;
  const paymentData = data.payment;
  const track = data.track;
  const trackId = data.idTrack;
  const trackCities = data.trackCities;
  const idPayment = new mongoose.Types.ObjectId();
  paymentData.id = idPayment;
  let idBooking = Math.random().toString(36).substr(2, 5);
  console.log("Intentando pagar asientos " + tourId);
  try {
    let resTrack = await findTrack(tourId, trackId);
    let resCanIPayTicket = await canIPayTicket(data);
    //TODO: SOLICITAR A LA CONTABILIDAD DATOS PARA LA FACTURACION
    let passangersUpdated = await registerPayInBkt(
      data,
      idBooking,
      paymentData
    );
    let status = data.automatic_booking ? "valid" : "pending";
    let isRegisterInPayment = await registerInPayments(
      tourId,
      trackCities,
      passangers,
      paymentData,
      track,
      data.companyId,
      idBooking,
      status
    );
    let agent = {
      _id: paymentData.agent,
    };
    let passangersReconfg = await reconfigPassengers(passangersUpdated, agent);
    res.status(200).send({ message: "OK", data: passangersReconfg });
  } catch (e) {
    console.log(e);
    res.status(500).send({ message: "No se pueden pagar estos asientos" });
  }
}

function reconfigPassengers(passangers, agent) {
  return new Promise(function (resolve, reject) {
    let pass = _.map(passangers, (passanger) => {
      passanger.agent = agent;
      return passanger;
    });
    resolve(pass);
  });
}

function getAgent(id) {
  return new Promise(function (resolve, reject) {
    var query = { _id: mongoose.Types.ObjectId(id) };
    console.log("este es el query");
    console.log(query);
    Usuario.findOne(query, function (err, user) {
      if (err) {
        reject(err);
      } else {
        console.log("agente encontrado");
        console.log(user);
        if (user) {
          const usr = {
            _id: user._id,
            name: user.name,
            place: user.place,
          };
          resolve(usr);
        } else {
          resolve({});
        }
      }
    });
  });
}

function registerPayInBkt(data, idBooking, paymentData) {
  return new Promise(function (resolve, reject) {
    const tourId = mongoose.Types.ObjectId(data.tourId);
    const passangers = data.passangers;
    const track = data.track;
    let parsePassangers = [];
    let dataCounter = {
      sequenceName: "tickets",
      companyId: mongoose.Types.ObjectId(data.companyId),
    };
    //const new_seat = {numero_asiento: numero_asiento, tramo_reservado: tramo_reser}
    let options = { upsert: true, new: true, setDefaultsOnInsert: true };
    //TODO: TOMAR UTC DEL UTC DE LA EMPRESA
    const utc = "America/Guayaquil";
    const nowDate = moment().tz(utc).format();
    _.each(passangers, (passanger, index) => {
      let number = parseInt(passanger.number);
      console.log("reservado asiento " + number + " para el tramo " + track);
      helpers.getNextSequenceValue(dataCounter, function (err, contador) {
        let cadena = Math.random().toString(36).substr(2, 5);
        let ticketNumberCompose = contador.sequence_value + "-" + cadena;
        let parsePass = _.clone(passanger);
        parsePass.ticket_code = ticketNumberCompose;
        parsePass.id_booking = idBooking;
        parsePass.date_sale = nowDate;
        parsePassangers.push(parsePass);
        //console.log("++++++++++++++++contador+++++++++++++++ " + ticketNumberCompose);
        let paymentBkt = {
          id_payment: paymentData.id,
          channel: paymentData.channel,
          total: passanger.value,
          status: "successful",
        };
        Tour.updateOne(
          { _id: tourId },
          {
            $set: {
              "seats.$[seat].booking_tracks.$[bkt].passanger": passanger,
              "seats.$[seat].booking_tracks.$[bkt].is_payment": true,
              "seats.$[seat].booking_tracks.$[bkt].status": "paid",
              "seats.$[seat].booking_tracks.$[bkt].date_sale": nowDate,
              "seats.$[seat].booking_tracks.$[bkt].payments": [paymentBkt],
              "seats.$[seat].booking_tracks.$[bkt].ticket_code":
                ticketNumberCompose,
              "seats.$[seat].booking_tracks.$[bkt].id_booking": idBooking,
            },
          },
          {
            arrayFilters: [
              { "seat.number": number },
              { "bkt.name": track, "bkt.status": "checking" },
            ],
          },
          (err, tour) => {
            if (err) {
              console.log(err);
              reject(err);
            } else {
              //console.log(tour);
              if (passangers.indexOf(passanger) + 1 == passangers.length) {
                console.log(
                  "xxxxxxxxxxxxxxxxxxxxxxxxxxx asientos pagadados: " +
                    parsePassangers.length +
                    " xxxxxxxxxxxxxxxxxxxxx"
                );

                // clientController.addNewClients(passangers, data.companyId);
                resolve(parsePassangers);
              }
            }
          }
        );
      });
      console.log("pagando pasajero # " + index);
    });
  });
}

//verificar si se puede pagar el asiento verificando que no hay expirado la
//reservas en chekink y si es el mismo usuario el que va hacer el  pagos
function canIPayTicket(data) {
  return new Promise(function (resolve, reject) {
    const tourId = mongoose.Types.ObjectId(data.tourId);
    const code = data.code;
    const passangers = data.passangers;
    const track = data.track;
    const numberSeats = _.map(passangers, (pass) => {
      return pass.number;
    });
    console.log(numberSeats);
    console.log(
      "verificando si se puede pagar con el usuario " +
        code +
        " para el tramo " +
        track
    );
    //buscar si el asiento con el codigo del cliente web que lo reservo y si esta en checking
    let filter = {
      $and: [
        { _id: tourId },
        { active: true },
        { cancelled: false },
        { "seats.booking_tracks.code": code },
        { "seats.booking_tracks.status": "checking" },
        { "seats.booking_tracks.name": track },
        { "seats.number": { $in: numberSeats } },
      ],
    };
    console.log("applying these filter in tour", filter);
    Tour.findOne(filter, (err, tours) => {
      if (err) {
        console.log(err);
        reject();
      } else {
        console.log(
          "***********************Este el procedimiento para ver si puedo pagar************************"
        );
        //console.log(tours)
        if (tours) {
          let seatsFound = _.filter(tours.seats, (seat) => {
            let findSeat = _.filter(numberSeats, (num) => {
              let findBkt = _.filter(seat.booking_tracks, (bkt) => {
                console.log(
                  "timeExpire",
                  moment(bkt.time_expire).valueOf(),
                  moment().unix()
                );
                let isTimeOut =
                  moment(bkt.time_expire).valueOf() < moment().unix();
                return (bkt.code =
                  code &&
                  bkt.status == "checking" &&
                  bkt.name == track &&
                  !isTimeOut);
              });
              return num == seat.number && findBkt.length > 0;
            });
            return findSeat.length > 0;
          });
          let numSeats = seatsFound.length;
          console.log(
            "numero de asientos encontrados con estas reglas " + numSeats,
            numSeats == passangers.length
          );
          if (numSeats == passangers.length) resolve(true);
          else reject();
        } else {
          reject();
        }
      }
    });
  });
}

//quita seat al booking en un tour
exports.unBookingSeat = function (req, res) {
  const data = req.body;
  const tourId = mongoose.Types.ObjectId(data.tourId);
  console.log("Intentando quitar asiento de tour" + tourId);
  const seat = data.seat;
  const track = seat.booking_tracks[0].name;
  let number = parseInt(seat.number);
  console.log(
    "------ quitando track ---- " +
      track +
      " ------ en el asiento -----" +
      number
  );
  //console.log(seat);

  Tour.updateOne(
    { _id: tourId, "seats.booking_tracks.name": track, "seats.number": number },
    { $pull: { "seats.$.booking_tracks": { name: track } } },
    (err, tour) => {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err });
      } else {
        console.log(tour);
        res.status(200).send({ message: "OK" });
      }
    }
  );
};

// actualizar campos en el tour
exports.changeInTour = function (req, res) {
  const data = req.body;
  const tourId = mongoose.Types.ObjectId(data.tourId);
  const value = data.value;
  const attr = String(data.attr).trim();
  console.log(
    "Cambiando atributo " + attr + " al valor " + value + " del tour " + tourId
  );
  Tour.findOne({ _id: tourId }, (err, tour) => {
    if (err) {
      console.log(err);
      res.status(200).send({ message: err });
    } else {
      tour[attr] = value;
      return tour.save();
    }
  }).then((tour) => {
    notifyChangesInTour();
    res.status(200).send({ message: "OK", data: tour });
  });
};

//quita seat al booking en un tour
exports.reBookingSeat = function (req, res) {
  console.log("******************* funcion para rebooking ****************");
  const data = req.body;
  reBooking(data, res);
};

async function reBooking(data, res) {
  try {
    let oldBkt = data.oldBkt;
    let newBkt = data.newBkt;
    let isTakeOffed = await takeOffSeatFromTour(oldBkt);
    let isPut = await putSeatInTour(newBkt);
    let agent = await getAgent(newBkt.bkt.seller);
    let passangersReconfg = await reconfigPassengers(
      [newBkt.bkt.passanger],
      agent
    );
    res.status(200).send({ message: "OK", passanger: passangersReconfg });
  } catch (err) {
    console.log(err);
    res.status(500).send({ message: err });
  }
}

function takeOffSeatFromTour(oldBkt) {
  const tourId = mongoose.Types.ObjectId(oldBkt.tourId);
  const idBookingTrack = mongoose.Types.ObjectId(oldBkt.bkt._id);
  console.log(
    "*********** Intentando quitar asiento con id de bkt: " + idBookingTrack
  );
  return new Promise(function (resolve, reject) {
    Tour.updateOne(
      { _id: tourId, "seats.booking_tracks._id": idBookingTrack },
      { $pull: { "seats.$.booking_tracks": { _id: idBookingTrack } } },
      (err, tour) => {
        if (err) {
          console.log(err);
          reject(err);
        } else {
          console.log(tour);
          resolve(true);
        }
      }
    );
  });
}

function putSeatInTour(newBkt) {
  const track = newBkt.bkt.name;
  const tourId = mongoose.Types.ObjectId(newBkt.tourId);
  const ticketId = mongoose.Types.ObjectId(newBkt.idTicket);
  console.log(
    "*********** Intentando poner asiento con id_ticket : " +
      ticketId +
      " en tour: " +
      tourId
  );
  return new Promise(function (resolve, reject) {
    Tour.updateOne(
      { _id: tourId },
      {
        $set: {
          "seats.$[].booking_tracks.$[bkt]": newBkt.bkt,
        },
      },
      {
        arrayFilters: [{ "bkt.id_ticket": ticketId }],
      },
      (err, tour) => {
        if (err) {
          console.log(err);
          reject(err);
        } else {
          console.log(tour);
          resolve(true);
        }
      }
    );
  });
}

function notifyChangesInTour() {
  //TODO: enviar correo electrónico notificando cambios en el tour
}

function sortByKey(array, key) {
  return array.sort(function (a, b) {
    let x = a[key];
    let y = b[key];
    return x < y ? -1 : x > y ? 1 : 0;
  });
}
