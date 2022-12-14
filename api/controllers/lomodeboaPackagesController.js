'use strict';
//const moment = require('moment');
const moment = require('moment-timezone');
let mongoose = require('mongoose');
var _ = require('underscore');
var _l = require('lodash');
let Tour = mongoose.model('Tours');
let Payment = mongoose.model('Payments');
let Counters = mongoose.model('Counters');
let Users = mongoose.model('Users');
let tiempoHoraAntesSalida = 0
var _ = require("underscore");
const config = require('../../config');
const helpers = require('./helpers');
var frontend = config.URLWEB;


const commonTours = require("./tours/common");
const commonCompany = require("./company/common");

exports.searchSchedulesPackages = function(req, res) {
  console.log('Intentando recuperar horarios para todas envio de encomiendas');
  const data = req.body;
  let salida = data.salida
  let destino = data.destino
  let isGlobal = data.global ? true : false;
  // let numberBoxRequest = data.numberBoxRequest;
  let date_salida = data.date_salida
  let company = _.has(data, "companyId") ? data.companyId : -1;
  let resultado_horarios = [];
  let horaSalida = "00:00"
  const attrDeparture = salida.type == 'city' ? 'city' : 'name';
  const attrArrival = destino.type == 'city' ? 'city' : 'name';
  let dateSalidaConvert = moment(date_salida, "DD-MM-YYYY").format("YYYY-MM-DD")

  let numberBoxRequest = data.shipment.box;
  let numberFolderRequest = data.shipment.folder;

  let filter = []

  if (company == -1) {
    filter = [
      { "route.tracks.lugar_origen.city": salida.city },
      { "route.tracks.lugar_origen.country": salida.country },
      { "route.tracks.lugar_destino.city": destino.city },
      { "route.tracks.lugar_destino.country": destino.country },
      { "route.tracks.shortdate": dateSalidaConvert }
    ]
  } else {
    filter = [
      { "route.tracks.lugar_origen.city": salida.city },
      { "route.tracks.lugar_origen.country": salida.country },
      { "route.tracks.lugar_destino.city": destino.city },
      { "route.tracks.lugar_destino.country": destino.country },
      { "id_company": company },
      { "route.tracks.shortdate": dateSalidaConvert }
    ]
  }

  if (data.shipment.is) {
    console.log("-------->modal shipment")
    filter.push({ "modal_tour": { $in: ["packages", "passangers-packages"] } })
  } else {
    console.log("-------->modal passanger")
    filter.push({ "modal_tour": "passangers" })
  }

  console.log("box solicitados " + data.shipment.box)
  console.log("folder solicitados " + data.shipment.folder)

  Tour.find({
    $and: filter
  }).populate('id_company', 'name domain ranking ranking_driver logo private name address web_shop web type who timetables ranking_donate').
  exec(function(err, data) {
    if (err) {
      res.status(500).send({ message: 'Error al crear buscar horarios: ${err}' })
    } else {
      let len = data.length;
      console.log("Numero de empresas resultado :" + len)
      let tracks = [];
      _.each(data, (tour) => {
        let comp = JSON.parse(JSON.stringify(tour.id_company));
        let logo = frontend + comp.logo;
        comp.logo = logo;
        let amountBox = tour.packages ? tour.packages.box.total : 0;
        let amountFolder = tour.packages ? tour.packages.folder.total : 0;
        _.each(tour.route.tracks, trk => {
          let track = JSON.parse(JSON.stringify(trk));
          track.company = comp;
          track.idTour = tour._id;
          track.stops = tour.route.stops;
          track.time_start = tour.departure;
          track.unity = tour.unity;
          track.driver = tour.driver;
          track.sales = { local: 0.00, internet: 0.00, point: 0.00 }
          track.id_company = tour.id_company;
          track.company.type = track.id_company.type == undefined ? 'bus' : track.id_company.type
          track.packages = tour.packages;
          let timetable = _.filter(track.company.timetables, timetable => {
            console.log("------------" + timetable._id)
            return timetable._id == tour.id_timetable
          });
          let isActiveTimeTable = timetable[0].active
          console.log(timetable)
          console.log("------------" + isActiveTimeTable)
          console.log(track.type)
          const utcDeparture = track.lugar_origen.timezone.zoneName;
          let nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
          if (dateSalidaConvert.toString() == nowDate.toString()) {
            if (isGlobal) {
              let lead = tour.lead;
              horaSalida = moment().add(lead, "m");
              horaSalida = moment(horaSalida).tz(utcDeparture).format('HH:mm').toString();

            } else {
              horaSalida = moment().add(tiempoHoraAntesSalida, "h");
              horaSalida = moment(horaSalida).tz(utcDeparture).format('HH:mm').toString();
            }
          }
          console.log(track.isbooking, track.shortdate, dateSalidaConvert, track.departure, horaSalida)
          if (track.isbooking && track.shortdate == dateSalidaConvert && track.departure >= horaSalida && isActiveTimeTable) {
            track.amount_box_booking = getAmoutPackagesPacakgesAviablesInTour(track.tramo_extendido, tour.box);
            track.amount_folder_booking = getAmoutPackagesPacakgesAviablesInTour(track.tramo_extendido, tour.folder);

            track.amount_box_unity = amountBox;
            track.amount_folder_unity = amountFolder;
            let finalAmoutBoxes = Number(track.amount_box_booking) + Number(numberBoxRequest)
            let finalAmoutFolders = Number(track.amount_folder_booking) + Number(numberFolderRequest)

            console.log(track.amount_box_unity, numberFolderRequest)

            console.log("((((((((((((((((((((disponible box)))))))))))))))))))))", finalAmoutBoxes, amountBox)
            console.log("((((((((((((((((((((disponible folder)))))))))))))))))))))", finalAmoutFolders, amountFolder)
            console.log("((((((((((((((((((((disponible folder)))))))))))))))))))))", finalAmoutBoxes <= amountBox && finalAmoutFolders <= amountFolder)
            if (finalAmoutBoxes <= amountBox && finalAmoutFolders <= amountFolder && (numberBoxRequest > 0 || numberFolderRequest > 0)) {
              tracks.push(track);
            }
          }
        });
      });

      let result = _.filter(tracks, track => {
        return track.lugar_origen[attrDeparture] == salida.name && track.lugar_destino[attrArrival] == destino.name
      });

      let resultado_ordenado = sortByKey(result, 'departure')
      res.send(resultado_ordenado)

    }
  });
};

function getAmoutPackagesPacakgesAviablesInTour(track, boxes) {
  console.log("recuperando número de ****box*** reservados para el tramo " + track);
  console.log(boxes)
  let boxesBooking = _.filter(boxes, box => {
    let boxBkt = _.filter(box.booking_tracks, bkt => {
      return isTrackPartOfPath(track, box.booking_tracks) && !isCancelled(track, box.booking_tracks)
    });
    return seatBkt.length > 0;
  });
  let numberBoxBooking = boxesBooking.length;
  console.log("******** box reservados *** : " + numberBoxBooking)
  return numberBoxBooking;
};


//determinia si un track es parte de una ruta
function isTrackPartOfPath(track, bookingTracks) {
  const trackSplit = track.split(" - ");
  // Para saber si hay dos tramos coincidentes en una reserva, el tramo no esta disponible
  // Recorrer cada elemento del tramo buscado y tramos reservados
  let isBooking = false;
  if (bookingTracks) {
    if (bookingTracks.length > 0) {
      _.each(bookingTracks, bkt => {
        const bktSplit = bkt.name.split(" - ");
        var contadorTramos = 0;
        _.each(bktSplit, sectionBookingTrack => {
          _.each(trackSplit, sectionTrack => {
            if (sectionTrack == sectionBookingTrack)
              contadorTramos++;
            if (contadorTramos >= 2)
              isBooking = true;
          });
        });

      });
    }
  }
  return isBooking;
}

function isCancelled(track, bookingTracks) {
  let isCancelled = false;
  if (bookingTracks) {
    if (bookingTracks.length > 0) {
      _.each(bookingTracks, bkt => {
        if (bkt.name == track) {
          isCancelled = bkt.status == "cancelled" || (bkt.status == 'paid' && bkt.req_status == 'reject') ? true : false;
        }

      });
    }
  }
  return isCancelled;
}


exports.getPackagesOfTour = function(req, res) {
  const tourId = req.params.idTour;
  const tramo = req.params.tramo;
  const userId = req.params.idUser;
  const code = req.params.code;
  const isGlobal = req.params.global == "true" ? true : false;
  console.log("+++++++++++++++++++" + isGlobal + "/////////////////////////4/////////////////////////////////////////////")
  console.log("Recuperando packages de" + tourId + " para el tramo " + tramo);
  findTrack(tourId, tramo, isGlobal).then(function(track) {
      cleanBoxExpirate(tourId, track.tramo_extendido, userId, code).then(function(resultBox) {
        cleanFoldersExpirate(tourId, track.tramo_extendido, userId, code).then(function(resultFolder) {
          findBoxForTrack(tourId, track.tramo_extendido).then(function(boxes) {
            findFolderForTrack(tourId, track.tramo_extendido).then(function(folders) {
              res.status(200).send({ boxes: boxes, folders: folders, tramo: track.tramo_extendido, track: track, tramo_cities: track.tramo })
            });
          });

        });
      });
    },
    function(err) {
      res.status(500).send({ err: err })
    });
}



exports.getReloadPackagesOfTour = function(req, res) {
  const tourId = req.params.idTour;
  const tramo = req.params.tramo;
  const userId = req.params.idUser;
  const code = req.params.code;
  const isGlobal = req.params.global == "true" ? true : false;
  console.log("+++++++++++++++++++" + isGlobal + "/////////////////////////4/////////////////////////////////////////////")
  console.log("Recuperando packages de" + tourId + " para el tramo " + tramo);
  findTrack(tourId, tramo, isGlobal).then(function(track) {

      findBoxForTrack(tourId, track.tramo_extendido).then(function(boxes) {
        findFolderForTrack(tourId, track.tramo_extendido).then(function(folders) {
          res.status(200).send({ boxes: boxes, folders: folders, tramo: track.tramo_extendido, track: track, tramo_cities: track.tramo })
        });
      });



    },
    function(err) {
      res.status(500).send({ err: err })
    });
}





// limpiar los asientos caducados
var cleanBoxExpirate = function(tourId, tramo, seller, code) {
  console.log(code)
  console.log("Limpinado boxes de" + tourId + " para el tramo " + tramo + " seller: " + seller + ' code: ' + code);
  tourId = mongoose.Types.ObjectId(tourId);
  return new Promise(function(resolve, reject) {
    let filtro = {
      $and: [{ _id: tourId }, { "boxes.booking_tracks.seller": seller }]
    };
    Tour.findOne({
        $and: [{ _id: tourId }]
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          let boxes = tours.boxes;
          let boxesBooking = _.map(boxes, seat => {
            //devuelve los asientos ocupados
            let bktBookings = _.filter(seat.booking_tracks, bkt => {
              let isTimeOut = (moment(bkt.time_expire).valueOf() < moment().unix());
              if (bkt.status == "paid")
                return true;
              else if (isTimeOut)
                return false;
              else
                return bkt.name != tramo || bkt.seller != seller || bkt.code != code;
            });
            seat.booking_tracks = bktBookings;
            return seat;
          });
          Tour.updateOne({
              $and: [{ _id: tourId }]
            }, { $set: { boxes: boxesBooking } },
            (err, tours) => {
              if (err)
                console.log(err)
              else
                console.log("tours")
              resolve(true)

            });
        }
      }
    );
  });
}

var cleanFoldersExpirate = function(tourId, tramo, seller, code) {
  console.log(code)
  console.log("Limpinado folders de" + tourId + " para el tramo " + tramo + " seller: " + seller + ' code: ' + code);
  tourId = mongoose.Types.ObjectId(tourId);
  return new Promise(function(resolve, reject) {
    let filtro = {
      $and: [{ _id: tourId }, { "folders.booking_tracks.seller": seller }]
    };
    Tour.findOne({
        $and: [{ _id: tourId }]
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          let folders = tours.folders;
          let foldersBooking = _.map(folders, seat => {
            //devuelve los asientos ocupados
            let bktBookings = _.filter(seat.booking_tracks, bkt => {
              let isTimeOut = (moment(bkt.time_expire).valueOf() < moment().unix());
              if (bkt.status == "paid")
                return true;
              else if (isTimeOut)
                return false;
              else
                return bkt.name != tramo || bkt.seller != seller || bkt.code != code;
            });
            seat.booking_tracks = bktBookings;
            return seat;
          });
          Tour.updateOne({
              $and: [{ _id: tourId }]
            }, { $set: { folders: foldersBooking } },
            (err, tours) => {
              if (err)
                console.log(err)
              else
                console.log("tours")
              resolve(true)
            });
        }
      }
    );
  });
}

var findBoxForTrack = function(tourId, tramo) {
  console.log("Recuperando boxes de" + tourId + " para el tramo " + tramo);
  tourId = mongoose.Types.ObjectId(tourId);
  return new Promise(function(resolve, reject) {
    Tour.findOne({
        $and: [{ _id: tourId }]
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          let boxes = [];
          _.each(tours.boxes, box => {
            //console.log("parte de limso lugar" + isCancelled(tramo, box.booking_tracks))
            if (isTrackPartOfPath(tramo, box.booking_tracks) && !isCancelled(tramo, box.booking_tracks)) {
              boxes.push(box);
            }
          });
          //console.log(boxes);
          resolve(boxes);
        }
      }
    );
  });
};

var findFolderForTrack = function(tourId, tramo) {
  console.log("Recuperando folders de" + tourId + " para el tramo " + tramo);
  tourId = mongoose.Types.ObjectId(tourId);
  return new Promise(function(resolve, reject) {
    Tour.findOne({
        $and: [{ _id: tourId }]
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          let folders = [];
          _.each(tours.folders, folder => {
            //console.log("parte de limso lugar" + isCancelled(tramo, folder.booking_tracks))
            if (isTrackPartOfPath(tramo, folder.booking_tracks) && !isCancelled(tramo, folder.booking_tracks)) {
              folders.push(folder);
            }
          });
          //console.log(folders);
          resolve(folders);
        }
      }
    );
  });
};


//agregar seat al booking en un tour
exports.bookingBox = function(req, res) {
  const data = req.body;
  const tourId = mongoose.Types.ObjectId(data.tourId);
  console.log("Intentando reservar box " + tourId);
  const box = data.box;
  box.booking_tracks[0].time_expire = moment().add(config.MINUTES_ALLOW_FINISH_BOOKING, 'minutes').unix();
  //const utcDeparture = track.lugar_origen.timezone.zoneName; // Tomar dinámicamente la zona horaria
  //TODO: TOMAR LA ZONA HORARIA DINAMICAMENTE DESDE LA COMPANY
  const utcDeparture = 'America/Guayaquil';
  const nowDate = moment().tz(utcDeparture).format();
  box.booking_tracks[0].date_created = nowDate;
  box.booking_tracks[0].seller = mongoose.Types.ObjectId(box.booking_tracks[0].seller);
  box.booking_tracks[0].main_passanger = mongoose.Types.ObjectId(box.booking_tracks[0].main_passanger);
  Tour.findOne({ _id: tourId, "boxes.number": box.number },
    (err, tour) => {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err })
      } else {
        box.booking_tracks[0].id_ticket = new mongoose.Types.ObjectId();
        if (!tour) {
          createBox(tourId, box);
          res.status(200).send({ message: 'OK', data: box })
        } else
          chekBoxAviability(data.tourId, box.number, box.booking_tracks[0].name).then(function(result) {
            if (result == true) {
              console.log("********************** box DISPONIBLE")
              pushTramoInBookingTracksBoxes(tourId, box);
              res.status(200).send({ message: 'OK', data: box })
            } else {
              console.log("********************** box no disponible")
              res.status(500).send({ message: "Bussy" })
            }
          });
      }
    }
  );

}


//agregar seat al booking en un tour
exports.bookingFolder = function(req, res) {
  const data = req.body;
  const tourId = mongoose.Types.ObjectId(data.tourId);
  console.log("Intentando reservar box " + tourId);
  const box = data.box;
  box.booking_tracks[0].time_expire = moment().add(config.MINUTES_ALLOW_FINISH_BOOKING, 'minutes').unix();
  //const utcDeparture = track.lugar_origen.timezone.zoneName; // Tomar dinámicamente la zona horaria
  //TODO: TOMAR LA ZONA HORARIA DINAMICAMENTE DESDE LA COMPANY
  const utcDeparture = 'America/Guayaquil';
  const nowDate = moment().tz(utcDeparture).format();
  box.booking_tracks[0].date_created = nowDate;
  box.booking_tracks[0].seller = mongoose.Types.ObjectId(box.booking_tracks[0].seller);
  box.booking_tracks[0].main_passanger = mongoose.Types.ObjectId(box.booking_tracks[0].main_passanger);
  Tour.findOne({ _id: tourId, "folders.number": box.number },
    (err, tour) => {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err })
      } else {
        box.booking_tracks[0].id_ticket = new mongoose.Types.ObjectId();
        if (!tour) {
          createFolder(tourId, box);
          res.status(200).send({ message: 'OK', data: box })
        } else
          chekFolderAviability(data.tourId, box.number, box.booking_tracks[0].name).then(function(result) {
            if (result == true) {
              console.log("********************** folder DISPONIBLE")
              pushTramoInBookingTracksFolders(tourId, box);
              res.status(200).send({ message: 'OK', data: box })
            } else {
              console.log("********************** folder no disponible")
              res.status(500).send({ message: "Bussy" })
            }
          });
      }
    }
  );
}

function createBox(tourId, box) {
  console.log("insertando box")
  Tour.updateOne({ _id: tourId }, {
      //$inc: {amount_boxes_booking: 1 },
      $push: { "boxes": box }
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

function createFolder(tourId, folder) {
  console.log("insertando folder")
  Tour.updateOne({ _id: tourId }, {
      //$inc: {amount_folderes_booking: 1 },
      $push: { "folders": folder }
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

function pushTramoInBookingTracksBoxes(tourId, box) {
  console.log("push tramo en booking " + box);
  Tour.updateOne({ _id: tourId, "boxes.number": box.number }, { $push: { "boxes.$.booking_tracks": box.booking_tracks[0] } },
    (err, res) => {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err })
      } else {
        console.log(res);
      }
    }
  );
}

function pushTramoInBookingTracksFolders(tourId, box) {
  console.log("push tramo en booking " + box);
  Tour.updateOne({ _id: tourId, "folders.number": box.number }, { $push: { "folders.$.booking_tracks": box.booking_tracks[0] } },
    (err, res) => {
      if (err) {
        console.log(err);
        res.status(200).send({ message: err })
      } else {
        console.log(res);
      }
    }
  );
}

//obtener el nombre del tramo
var chekBoxAviability = function(tourId, number, tramo) {
  console.log("Box --- Verificando disponibilidad para track de" + tourId + " para el tramo " + tramo + "en el box: " + number);
  tourId = mongoose.Types.ObjectId(tourId);
  //number = parseInt(number);
  return new Promise(function(resolve, reject) {
    Tour.findOne({
        $and: [{ _id: tourId, "boxes.number": number }]
      },
      (err, tours) => {
        if (err) {
          console.log(err);
          reject();
        } else {
          let boxToBook = _.filter(tours.boxes, box => {
            return box.number == number;
          });
          let sbkt = _.filter(boxToBook[0].booking_tracks, bkt => {
            // NOTE: se agrega status == 'paid', para retornar los asientos con el mismo tramo y que esten pagados
            // FIXME: el cheking debe estatr dentro de los tiempos de de expire
            return (bkt.name == tramo && (bkt.status == "paid" || bkt.status == "checking"));
          });
          let isAviableBox = sbkt.length > 0 ? false : true;
          resolve(isAviableBox);
        }
      }
    );
  });
};

var chekFolderAviability = function(tourId, number, tramo) {
  console.log("Folder --- Verificando disponibilidad para track de" + tourId + " para el tramo " + tramo + "en el folder: " + number);
  tourId = mongoose.Types.ObjectId(tourId);
  //number = parseInt(number);
  return new Promise(function(resolve, reject) {
    Tour.findOne({
        $and: [{ _id: tourId, "folders.number": number }]
      },
      (err, tours) => {
        if (err) {
          console.log(err);
          reject();
        } else {
          let boxToBook = _.filter(tours.folders, box => {
            return box.number == number;
          });
          let sbkt = _.filter(boxToBook[0].booking_tracks, bkt => {
            // NOTE: se agrega status == 'paid', para retornar los asientos con el mismo tramo y que esten pagados
            // FIXME: el cheking debe estatr dentro de los tiempos de de expire
            return (bkt.name == tramo && (bkt.status == "paid" || bkt.status == "checking"));
          });
          let isAviableBox = sbkt.length > 0 ? false : true;
          resolve(isAviableBox);
        }
      }
    );
  });
};


//obtener el nombre del tramo
var findTrack = function(tourId, trackId, isGlobal = false) {
  console.log("Recuperando track de" + tourId + " para el tramo " + trackId);
  tourId = mongoose.Types.ObjectId(tourId);
  return new Promise(function(resolve, reject) {

    Tour.findOne({ $and: [{ _id: tourId }] }).populate('id_company', 'name adress birthday preferences ranking ranking_driver driving_license identification_document email bio total_comments gender logo domain terms_service legal_name idetification_document phone')
      .exec(function(err, tours) {
        if (err) console.log(err);
        else {
          try {
            //console.log(tours)
            let track = JSON.parse(JSON.stringify(tours.route.tracks[trackId]));


            track.unity = tours.unity;
            track.company = tours.id_company;

            const certifications = commonCompany.formatCertificatons({
              email: tours.id_company.email,
              phone: tours.id_company.phone,
              identification: tours.id_company.idetification_document,
              license: tours.id_company.driving_license,
            });

            track.company = {
              ...commonCompany.formatCompany(tours.id_company),
              certifications,
            };

            track.departureDate = commonTours.formatDepartureDate(
              track.shortdate
            );

            track.driver = tours.driver;
            //track.company.logo = frontend + tours.company.logo;
            track.isActiveSaleInternet = track.prices.types[1].active;
            track.route = tours.route;
            track.automatic_booking = tours.automatic_booking;
            track.packages = tours.packages;
            const utcDeparture = track.lugar_origen.timezone ? track.lugar_origen.timezone.zoneName : 'America/Guayaquil';
            const nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
            let nowTime = moment().tz(utcDeparture).format('HH:mm').toString();
            let dateDepartureTour = track.shortdate;
            let timeDepartureTour = track.departure;
            const isAviableToSale = isGlobal ? track.isActiveSaleInternet : true;

            if ((isAviableToSale && nowDate == dateDepartureTour && nowTime <= timeDepartureTour) || (nowDate < dateDepartureTour))
              resolve(track);
            else
              reject("El tour ya no esta disponible");

          } catch (err) {
            console.log(err)
            reject(err);
          }
        }
      });
  });
};




// ================================pay=======================

exports.payBookingPackages = function(req, res) {
  payBookingPackages(req, res);
}

async function payBookingPackages(req, res) {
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
  console.log("Intentando pagar boxes " + tourId);
  let passangersBoxReconfg = []
  let passangersFolderReconfg = []
  let agent = {
    _id: paymentData.agent
  }
  try {
    let resTrack = await findTrack(tourId, trackId);
    if (data.boxes.length > 0) {
      let resCanIPayTicketBoxes = await canIPayBoxes(data);
      let passangersUpdatedBoxes = await registerPayInBktBoxes(data, idBooking, paymentData)
      passangersBoxReconfg = await reconfigPassengers(passangersUpdatedBoxes, agent);
    }
    if (data.folders.length > 0) {
      let resCanIPayTicketFolders = await canIPayFolders(data);
      let passangersUpdatedFolders = await registerPayInBktFolders(data, idBooking, paymentData)
      passangersFolderReconfg = await reconfigPassengers(passangersUpdatedFolders, agent);
    }
    let status = data.automatic_booking ? 'valid' : 'pending';
    let isRegisterInPayment = await registerInPayments(tourId, trackCities, passangers, paymentData, track, data.companyId, idBooking, status);

    // var merged = [];
    // Object.assign(merged, passangersBoxReconfg, passangersFolderReconfg);
    let merged = _.union(passangersBoxReconfg, passangersFolderReconfg)
    console.log("PPPPPPPPPPPPsansergrs reconf", merged)
    res.status(200).send({ message: 'OK', data: merged });
  } catch (e) {
    console.log(e);
    res.status(500).send({ message: "No se pueden pagar estos packages" })
  }
}


function canIPayBoxes(data, field) {
  return new Promise(function(resolve, reject) {
    const tourId = mongoose.Types.ObjectId(data.tourId);
    const code = data.code;
    const boxes = data.boxes;
    const track = data.track;
    const numberSeats = _.map(boxes, pass => { return pass.number })
    console.log(numberSeats);
    console.log("verificando si se puede pagar boxes con el usuario " + code + " para el tramo " + track);
    let filter = {
      $and: [
        { "_id": tourId },
        { "boxes.booking_tracks.code": code },
        { "boxes.booking_tracks.status": 'checking' },
        { "boxes.booking_tracks.name": track },
        { "boxes.number": { $in: numberSeats } }
      ]
    };
    Tour.findOne(filter,
      (err, tours) => {
        if (err) {
          console.log(err)
          reject();
        } else {
          console.log("***********************Este el procedimiento para ver si puedo pagar boxes************************")
          if (tours) {
            let seatsFound = _.filter(tours.boxes, seat => {
              let findSeat = _.filter(numberSeats, num => {
                let findBkt = _.filter(seat.booking_tracks, bkt => {
                  console.log(moment(bkt.time_expire).valueOf(), moment().unix())
                  let isTimeOut = (moment(bkt.time_expire).valueOf() < moment().unix());
                  return bkt.code = code && bkt.status == 'checking' && bkt.name == track && !isTimeOut;
                });
                return num == seat.number && findBkt.length > 0;
              })
              return findSeat.length > 0;
            });
            let numSeats = seatsFound.length;
            console.log("numero de boxes encontrados con estas reglas " + numSeats, (numSeats == boxes.length));
            if (numSeats == boxes.length)
              resolve(true);
            else
              reject();
          } else {
            reject();
          }
        }
      });

  });
}

function canIPayFolders(data, field) {
  return new Promise(function(resolve, reject) {
    const tourId = mongoose.Types.ObjectId(data.tourId);
    const code = data.code;
    const folders = data.folders;
    const track = data.track;
    const numberSeats = _.map(folders, pass => { return pass.number })
    console.log(numberSeats);
    console.log("verificando si se puede pagar folders con el usuario " + code + " para el tramo " + track);
    let filter = {
      $and: [
        { "_id": tourId },
        { "folders.booking_tracks.code": code },
        { "folders.booking_tracks.status": 'checking' },
        { "folders.booking_tracks.name": track },
        { "folders.number": { $in: numberSeats } }
      ]
    };
    Tour.findOne(filter,
      (err, tours) => {
        if (err) {
          console.log(err)
          reject();
        } else {
          console.log("***********************Este el procedimiento para ver si puedo pagar folders************************")
          if (tours) {
            let seatsFound = _.filter(tours.folders, seat => {
              let findSeat = _.filter(numberSeats, num => {
                let findBkt = _.filter(seat.booking_tracks, bkt => {
                  console.log(moment(bkt.time_expire).valueOf(), moment().unix())
                  let isTimeOut = (moment(bkt.time_expire).valueOf() < moment().unix());
                  return bkt.code = code && bkt.status == 'checking' && bkt.name == track && !isTimeOut;
                });
                return num == seat.number && findBkt.length > 0;
              })
              return findSeat.length > 0;
            });
            let numSeats = seatsFound.length;
            console.log("numero de folders encontrados con estas reglas " + numSeats, (numSeats == folders.length));
            if (numSeats == folders.length)
              resolve(true);
            else
              reject();
          } else {
            reject();
          }
        }
      });

  });
}



function registerPayInBktBoxes(data, idBooking, paymentData) {
  return new Promise(function(resolve, reject) {
    const tourId = mongoose.Types.ObjectId(data.tourId);
    const passangers = data.boxes;
    const track = data.track;
    let parsePassangers = [];
    let dataCounter = { sequenceName: "tickets", companyId: mongoose.Types.ObjectId(data.companyId) }
    //const new_seat = {numero_asiento: numero_asiento, tramo_reservado: tramo_reser}
    let options = { upsert: true, new: true, setDefaultsOnInsert: true };
    //TODO: TOMAR UTC DEL UTC DE LA EMPRESA
    const utc = "America/Guayaquil";
    const nowDate = moment().tz(utc).format();
    _.each(passangers, (passanger, index) => {
      let number = parseInt(passanger.number);
      console.log("reservado asiento " + number + " para el tramo " + track);
      helpers.getNextSequenceValue(dataCounter, function(err, contador) {
        let cadena = Math.random().toString(36).substr(2, 5);
        let ticketNumberCompose = contador.sequence_value + "-" + cadena;
        let parsePass = _.clone(passanger);
        parsePass.ticket_code = ticketNumberCompose;
        parsePass.id_booking = idBooking;
        parsePass.date_sale = nowDate;
        parsePassangers.push(parsePass);
        //console.log("++++++++++++++++contador+++++++++++++++ " + ticketNumberCompose);
        let paymentBkt = { id_payment: paymentData.id, channel: paymentData.channel, total: passanger.value, status: 'successful' }
        Tour.updateOne({ _id: tourId }, {
            $set: {
              "boxes.$[seat].booking_tracks.$[bkt].passanger": passanger,
              "boxes.$[seat].booking_tracks.$[bkt].is_payment": true,
              "boxes.$[seat].booking_tracks.$[bkt].status": 'paid',
              "boxes.$[seat].booking_tracks.$[bkt].date_sale": nowDate,
              "boxes.$[seat].booking_tracks.$[bkt].payments": [paymentBkt],
              "boxes.$[seat].booking_tracks.$[bkt].ticket_code": ticketNumberCompose,
              "boxes.$[seat].booking_tracks.$[bkt].id_booking": idBooking
            }
          }, {
            arrayFilters: [
              { "seat.number": number },
              { "bkt.name": track, "bkt.status": 'checking' }
            ]
          },
          (err, tour) => {
            if (err) {
              console.log(err);
              reject(err);
            } else {
              //console.log(tour);
              if (passangers.indexOf(passanger) + 1 == passangers.length) {
                console.log("xxxxxxxxxxxxxxxxxxxxxxxxxxx boxes pagadados: " + parsePassangers.length + " xxxxxxxxxxxxxxxxxxxxx")
                // clientController.addNewClients(passangers, data.companyId);
                resolve(parsePassangers);
              }
            }
          }
        );
      });
      console.log("pagando box # " + index);

    });
  });

}

function registerPayInBktFolders(data, idBooking, paymentData) {
  return new Promise(function(resolve, reject) {
    const tourId = mongoose.Types.ObjectId(data.tourId);
    const passangers = data.folders;
    const track = data.track;
    let parsePassangers = [];
    let dataCounter = { sequenceName: "tickets", companyId: mongoose.Types.ObjectId(data.companyId) }
    //const new_seat = {numero_asiento: numero_asiento, tramo_reservado: tramo_reser}
    let options = { upsert: true, new: true, setDefaultsOnInsert: true };
    //TODO: TOMAR UTC DEL UTC DE LA EMPRESA
    const utc = "America/Guayaquil";
    const nowDate = moment().tz(utc).format();
    _.each(passangers, (passanger, index) => {
      let number = parseInt(passanger.number);
      console.log("reservado asiento " + number + " para el tramo " + track);
      helpers.getNextSequenceValue(dataCounter, function(err, contador) {
        let cadena = Math.random().toString(36).substr(2, 5);
        let ticketNumberCompose = contador.sequence_value + "-" + cadena;
        let parsePass = _.clone(passanger);
        parsePass.ticket_code = ticketNumberCompose;
        parsePass.id_booking = idBooking;
        parsePass.date_sale = nowDate;
        parsePassangers.push(parsePass);
        //console.log("++++++++++++++++contador+++++++++++++++ " + ticketNumberCompose);
        let paymentBkt = { id_payment: paymentData.id, channel: paymentData.channel, total: passanger.value, status: 'successful' }
        Tour.updateOne({ _id: tourId }, {
            $set: {
              "folders.$[seat].booking_tracks.$[bkt].passanger": passanger,
              "folders.$[seat].booking_tracks.$[bkt].is_payment": true,
              "folders.$[seat].booking_tracks.$[bkt].status": 'paid',
              "folders.$[seat].booking_tracks.$[bkt].date_sale": nowDate,
              "folders.$[seat].booking_tracks.$[bkt].payments": [paymentBkt],
              "folders.$[seat].booking_tracks.$[bkt].ticket_code": ticketNumberCompose,
              "folders.$[seat].booking_tracks.$[bkt].id_booking": idBooking
            }
          }, {
            arrayFilters: [
              { "seat.number": number },
              { "bkt.name": track, "bkt.status": 'checking' }
            ]
          },
          (err, tour) => {
            if (err) {
              console.log(err);
              reject(err);
            } else {
              //console.log(tour);
              if (passangers.indexOf(passanger) + 1 == passangers.length) {
                console.log("xxxxxxxxxxxxxxxxxxxxxxxxxxx boxes folders: " + parsePassangers.length + " xxxxxxxxxxxxxxxxxxxxx")
                // clientController.addNewClients(passangers, data.companyId);
                resolve(parsePassangers);
              }
            }
          }
        );
      });
      console.log("pagando box # " + index);

    });
  });

}



// crea el documento de pago
//NOTE: cuando son multiples trayectos se recibira del mismo pasajero varios tickets
function registerInPayments(tourId, track, passangers, paymentData, trackDetail, companyId, idBooking, status) {
  console.log("registrando en payments con agente " + paymentData.agent)
  return new Promise(function(resolve, reject) {
    let detailPayment = _.map(passangers, passanger => {
      const booking = {
        track_name: track,
        track_detail_name: trackDetail,
        seat_number: passanger.number,
        name_passanger: passanger.name + ' ' + passanger.last_name,
        type_passanger: passanger.type_passanger,
        total: passanger.value,
        id_ticket: mongoose.Types.ObjectId(passanger.id_ticket),
        id_tour: mongoose.Types.ObjectId(tourId)
      }
      return booking;
    });

    //TODO: CAMBIAR ESTO PARA TOMAR DINAMICAMENTE LA ZONA HORARIA DE LA EMPRESA
    const utcDeparture = 'America/Guayaquil';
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
      id_company: mongoose.Types.ObjectId(companyId)
    }

    Payment.insertMany(payment, function(err) {
      if (err) {
        console.log(err)
        reject()
      } else {
        resolve(true);
      }
    });

  });
}


function reconfigPassengers(passangers, agent) {
  return new Promise(function(resolve, reject) {
    let pass = _.map(passangers, passanger => {
      passanger.agent = agent
      return passanger;
    });
    resolve(pass);
  });

}




function sortByKey(array, key) {
  return array.sort(function(a, b) {
    let x = a[key];
    let y = b[key];
    return ((x < y) ? -1 : ((x > y) ? 1 : 0));
  });
}
