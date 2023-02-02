"use strict";

const config = require('../../config');
const lomodeboaPlaceListControllers = require("./lomodeboaPlaceListController");
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment");
moment().utcOffset("-06:00");

let Tour = mongoose.model("Tours");
let CompanyModel = mongoose.model("Companies_");
const math = require("mathjs");

//listar todos los timetables por empresa
exports.listTimeTable = function(req, res) {
  console.log(
    "Intentando recuperar en company timetables de " + req.params.companyId
  );
  const companyId = mongoose.Types.ObjectId(req.params.companyId);
  CompanyModel.findOne({ _id: companyId }, (err, company) => {
    if (err) res.status(500).send({ message: "Error: ${err}" });
    else {
      let result = company ? company.timetables : [];
      let timetables = [];
      if (result.length == 0)
        res.status(200).send({ message: "OK", data: result });

      // var getTimeTables = new Promise(function(resolve, reject){
      //   resolve("hola")
      // });
      // getTimeTables.then((res)=>{
      //   console.log(res)
      // });

      let contador = 0;
      _.each(result, timetable => {
        getToursInTimeTable(companyId, timetable._id).then(function(tours) {
          let now = moment().format("YYYY-MM-DD");
          //console.log(now);
          timetable.tours = _.filter(tours, tour => {
            return tour.shortdate == now;
          });
          timetable.total = tours.length;
          timetables.push(timetable);
          contador++;
          if (contador == result.length) {
            let sortTimTab = _.sortBy(timetables, "date_created");
            res.status(200).send({ message: "OK", data: sortTimTab.reverse() });
          }
        });
      });
    }
  });
};

// obtener los tours de un determinado timetable
var getToursInTimeTable = function(companyId, timetableId) {
  return new Promise(function(resolve, reject) {
    Tour.find({
        $and: [{ id_company: companyId }, { id_timetable: timetableId }]
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          resolve(tours);
        }
      }
    );
  });
};

//agregar nuevo timetable
exports.newTimeTable = function(req, res) {
  console.log("Intentando registrar nuevo timetable en company");
  const data = req.body;
  const companyId = data.companyId;
  const timetable = data.data;
  timetable._id = new mongoose.Types.ObjectId();
  timetable.date_created = moment().format();

  CompanyModel.update({ _id: companyId }, { $push: { timetables: timetable } }, { upsert: true },
    (err, msg) => {
      if (err) {
        res.status(500).send({ message: err });
        console.log(err);
      } else res.status(200).send({ message: "OK", data: timetable });
    }
  );
};

//Enconrtar tours de determinada empresa y template
exports.findTours = function(req, res) {
  //console.log(req.params)
  let companyId = req.params.id;
  let timeTableId = mongoose.Types.ObjectId(req.params.idTimeTable);
  console.log(
    "Intentando encontrar timetable " +
    timeTableId +
    " de la empresa " +
    companyId
  );
  Tour.find({
      $and: [{ id_company: companyId }, { id_timetable: timeTableId }]
    },
    function(err, tours) {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
      } else {
        //console.log(tours)
        let data = {
          id_company: companyId,
          id_timetable: req.params.idTimeTable
        };
        findTemplate(data).then(function(template) {
          let name = template[0].name;
          let result = tours.length > 0 ? tours : [];
          result = _.sortBy(result, "departure");
          let objRes = {
            name: name,
            tours: result
          };
          res.status(200).send({ message: "OK", data: objRes });
        });
      }
    }
  );
};

//new tour para un template de una company
exports.newTour = function(req, res) {
  const data = req.body;
  const companyId = mongoose.Types.ObjectId(data.companyId);
  const timetableId = mongoose.Types.ObjectId(data.timetableId);
  console.log(
    "New Tour - Intentando registrar tours in tours en company " +
    companyId +
    " timetable " +
    timetableId
  );
  console.log(data)
  if (data.data.length != 0) {
    configTours(data).then(function(tours) {
      console.log("tours config" + tours)
      Tour.insertMany(tours, function(err) {
        if (err) res.status(500).send({ message: err });
        else res.status(200).send({ message: "OK" });
      }).catch(err => {
        console.log(err)
        res.status(500).send({ message: err });
      });

    });
  } else {
    console.log("vacio")
    res.status(500).send({ message: "Entrada sin horarios" });
  }


};

// obtener los tours de un determinado timetable
var configTours = function(data) {
  // console.log(data)
  return new Promise(function(resolve, reject) {
    const companyId = mongoose.Types.ObjectId(data.companyId);
    const timetableId = mongoose.Types.ObjectId(data.timetableId);
    CompanyModel.findOne({ $and: [{ _id: companyId }] }, function(
      err,
      company
    ) {
      if (err) {
        console.log(err);
        reject(err)
      } else {
        let contador = 0;
        let listTours = [];
        _.each(data.data, tour => {
          let result = tour.route;
          let ruta = result;
          configTours
          let rutaCustom = _.map(ruta.tracks, (track, index) => {
            console.log(index)
            let departure = sumOfTimes(
              tour.departure,
              track.tiempo_acumulado_salida
            );
            let departureSplit = departure.split(":");
            departure = departureSplit[0] + ":" + departureSplit[1];
            let amountDayDeparture = departureSplit[2];

            let arrival_time = sumOfTimes(
              departure,
              track.duracion_horas + ":" + track.duracion_minutos
            );
            let shortdate = moment(tour.shortdate, "YYYY-MM-DD")
              .add(amountDayDeparture, "d")
              .format("YYYY-MM-DD");
            track.arrival_time = arrival_time;
            track.prices = track.prices;
            track.prices._id = mongoose.Types.ObjectId();
            track.departure = departure;
            track.shortdate = shortdate;
            track.isbooking = track.prices.isbooking;
            return track;
          });

          //descomentar result.tracks si se qiere conservar solo el precio del track asignado
          //se tiene que cambiar el update en ese caso
          result.tracks = rutaCustom;

          tour.prices._id = mongoose.Types.ObjectId();;


          let companyParse = { name: company.name, adress: company.address, telephone: company.phone, logo: company.logo, domain: company.domain };
          let tourCustom = {
            _id: mongoose.Types.ObjectId(),
            id_company: companyId,
            id_timetable: timetableId,
            date: tour.date,
            date_created: moment().format(),
            shortdate: tour.shortdate,
            departure: tour.departure,
            lead: tour.lead,
            overbooking: tour.overbooking,
            route: result,
            prices: tour.prices,
            driver: tour.driver,
            unity: tour.unity,
            company: companyParse,
            automatic_booking: data.automaticBooking,
            comment: data.comment,
            modal_data: data.modaldata,
            money_seat: data.money,
            money_package: data.moneyForPackages,
            modal_meeting: data.modalMeeting,
            modal_tour: data.modalTour,
            packages: data.packages
          };

          // console.log(tourCustom);
          listTours.push(tourCustom);
          if (listTours.length === data.data.length) {
            // console.log(listTours.length)
            resolve(listTours);
          } else {
            console.log("Ninguna coincidencia")
            reject("Sin resultados")
          }
          //res.status(200).send({ message: "OK", data: result });
        });


      }
    });

  });
};

//agregar tours in tours para un timetable de una company
exports.updateTours = function(req, res) {
  const data = req.body;
  const companyId = mongoose.Types.ObjectId(data.companyId);
  let timetableId = mongoose.Types.ObjectId(data.timetableId);
  console.log(
    "Intentando registrar tours in timetables en company " +
    companyId +
    " timetable " +
    timetableId
  );
  let tours = _.map(data.data, tour => {
    tour.id_company = companyId;
    tour.id_timetable = timetableId;
    tour._id = mongoose.Types.ObjectId();
    return tour;
  });
  //console.log(tours);
  if (_.has(data, "date")) {
    console.log("eliminado todos los tours para " + data.date);
    //elimina los tours del dia DATE
    deleteTours(data).then(function(result) {
      configTours(data).then(function(tours) {
        Tour.insertMany(tours, function(err) {
          if (err) res.status(500).send({ message: err });
          else res.status(200).send({ message: "OK" });
        });
      });
    });
  }
};


//esta es otra versión de update tours para cuando se hace un por uno y no
//toda la lista como la versión previa
exports.addOneTour = function(req, res) {
  const data = req.body;
  const companyId = mongoose.Types.ObjectId(data.companyId);
  let timetableId = mongoose.Types.ObjectId(data.timetableId);
  let stops = data.stops;

  console.log(
    "Intentando registrar tours in timetables en company " +
    companyId +
    " timetable " +
    timetableId
  );
  let tours = _.map(data.data, tour => {
    tour.id_company = companyId;
    tour.id_timetable = timetableId;
    tour._id = mongoose.Types.ObjectId();
    return tour;
  });
  //console.log(tours);
  if (_.has(data, "date")) {
    //elimina los tours del dia DATE
    //deleteTours(data).then(function(result) {        
    addPlaces(stops, data.companyId).then(function(stops) {
      console.log("+++++++++++ places added");
      configTours(data).then(function(tours) {
        console.log("+++++++++ tours configure")
        Tour.insertMany(tours, function(err) {
          if (err) {
            console.log(err)
            res.status(500).send({ message: err });
          } else {
            console.log("tours agregados")
            updateTotalTours(companyId, 1);
            res.status(200).send({ message: "OK", data: tours });
          }
        })
      });
    });
  }
};



var addPlaces = function(places, companyId) {
  return new Promise(function(resolve, reject) {
    _.each(places, (place, index) => {
      console.log("Try to save a new place" + index);
      place._id = new mongoose.Types.ObjectId();
      lomodeboaPlaceListControllers.saveNewPlace(companyId, place);
      console.log(places.length - 1 === index)
      if (places.length - 1 === index) {
        console.log("total places procesado")
        resolve({ message: "Place added", data: place })
      } else {
        resolve({ message: "No se ha registrado ningún place" })
      }
    });
  });

};


exports.updateOneTour = function(req, res) {
  console.log("intentando actualizar tour")
  let data = req.body;
  const tour = data.tour;
  let hasTickets = data.tickets;
  const messageForPassangers = data.mensaje;
  // console.log(data)
  const departure = tour.departure;
  const unity = tour.unity;
  const driver = tour.driver;
  const prices = tour.prices;
  // if (hasTickets) {
  //     Tour.updateOne({ _id: tour._id }, { $set: { "departure": departure, "unity": unity, "driver" : driver, "prices": prices } },
  //         (err, to) => {
  //             if (err) {
  //                 console.log(err);
  //                 res.status(500).send({ message: err });
  //             } else {
  //                 notifyAllPassanger(tour, messageForPassangers);
  //                 console.log(to);
  //                 res.status(200).send({ message: "OK" });
  //             }
  //         }
  //     );

  // } else {
  console.log("actualizar todo el one tour " + tour._id);
  configOneTourForUpdate(data, hasTickets).then(function(tourConfigured) {
    //console.log(tourConfigured)
    Tour.updateOne({ _id: tour._id }, { $set: tourConfigured }, { upsert: true },
      (err, to) => {
        if (err) {
          console.log(err);
          res.status(500).send({ message: err });
        } else {
          console.log(to);
          res.status(200).send({ message: "OK" });
        }
      });
  }).catch(err => {
    console.log(err)
    res.status(500).send({ message: err });
  });
  // }

}


function configOneTourForUpdate(data, hasTickets = false) {
  console.log(data)
  let tour = data.tour;
  console.log(data)
  const timetableId = mongoose.Types.ObjectId(data.timetableId);
  const companyId = mongoose.Types.ObjectId(data.companyId);
  return new Promise(function(resolve, reject) {
    console.log("Configurando para la empresa ************** " + companyId);
    CompanyModel.findOne({ $and: [{ _id: companyId }] }, function(
      err,
      company
    ) {
      //FIXME: solo se tiene que cambiar los precios cuando hay tickets.
      let result = _.filter(company.routes, route => {
        //TODO:  Buscar antes el tour y tomar el id de la ruta de este
        return route._id == tour.route._id;
      });
      let ruta = result[0];
      let rutaCustom = _.map(ruta.tracks, track => {
        let priceCustom = _.filter(track.prices, price => {
          return price._id == tour.prices._id;
        });
        let departure = sumOfTimes(
          tour.departure,
          track.tiempo_acumulado_salida
        );
        let departureSplit = departure.split(":");
        departure = departureSplit[0] + ":" + departureSplit[1];
        let amountDayDeparture = departureSplit[2];
        let arrival_time = sumOfTimes(
          departure,
          track.duracion_horas + ":" + track.duracion_minutos
        );
        let shortdate = moment(tour.shortdate, "YYYY-MM-DD")
          .add(amountDayDeparture, "d")
          .format("YYYY-MM-DD");
        track.arrival_time = arrival_time;
        track.prices = priceCustom[0];
        track.departure = departure;
        track.shortdate = shortdate;
        track.isbooking = priceCustom[0].isbooking;
        return track;
      });
      result.tracks = rutaCustom;
      let companyParse = { name: company.name, adress: company.address, telephone: company.phone, logo: company.logo, domain: company.domain };
      let tourCustom = {}
      if (!hasTickets) {
        tourCustom = {
          _id: tour._id,
          id_company: companyId,
          id_timetable: timetableId,
          date: tour.date,
          date_created: moment().format(),
          shortdate: tour.shortdate,
          departure: tour.departure,
          lead: tour.lead,
          overbooking: tour.overbooking,
          route: result[0],
          prices: tour.prices,
          unity: tour.unity,
          company: companyParse,
          driver: tour.driver,
        };
      } else {
        tourCustom = {
          _id: tour._id,
          id_company: companyId,
          id_timetable: timetableId,
          date: tour.date,
          date_created: moment().format(),
          shortdate: tour.shortdate,
          departure: tour.departure,
          lead: tour.lead,
          overbooking: tour.overbooking,
          route: result[0],
          prices: tour.prices,
          unity: tour.unity,
          company: companyParse,
        };
      }
      resolve(tourCustom)
    });
  });

}

function notifyAllPassanger(tour, message) {
  console.log("TODO: notificar pasajeros " + message)
  //TODO: enviar correos electrónico informando el cambio
}


//retornar los tours de un dia especifico en el timetable
exports.findToursInTimeTable = function(req, res) {
  //console.log(req.params)
  let companyId = req.params.id;
  let date = req.params.date;
  let timeTableId = mongoose.Types.ObjectId(req.params.idTimeTable);
  console.log(
    "Intentando encontrar timetable " +
    timeTableId +
    " de la empresa " +
    companyId +
    "para la fecha " +
    date
  );
  Tour.findOne({
      $and: [{ id_company: companyId }, { id_timetables: timeTableId }]
    },
    function(err, company) {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
      } else {
        //console.log(company)
        if (company.length == 0)
          res.status(500).send({ message: "No se ecnuentra resultados" });
        else {
          let result = _.filter(company.timetables, timetable => {
            return timetable._id == req.params.idTimeTable;
          });

          let tours = _.filter(result.tours, tour => {
            console.log(tour);
            return moment(tour.date).format("DD-MM-YYYY") == date;
          });

          console.log(tours);
          res.status(200).send({ message: "OK", data: tours });
        }
      }
    }
  );
};

function updateTotalTours(idCompany, value) {
  console.log("updae total tour para company ", idCompany, " con valor ", value)
  CompanyModel.updateOne(
    { _id: idCompany }, { $inc: { total_tours: value } },
    (err, msg) => {
      if (err) {
        console.log(err)
      } else {
        console.log(msg)
        console.log("incremento/decremento total de tours actualizado")
      }
    }
  );
}

exports.updateTotalTours = updateTotalTours; 

var findTemplate = function(data) {
  return new Promise(function(resolve, reject) {
    CompanyModel.findOne({ _id: data.id_company }, (err, company) => {
      if (err) console.log(err);
      else {
        let timetable = _.filter(company.timetables, timetable => {
          return timetable._id == data.id_timetable;
        });
        resolve(timetable);
      }
    });
  });
};

var updateTours = function(data) {
  return new Promise(function(resolve, reject) {
    const companyId = mongoose.Types.ObjectId(data.companyId);
    const timeTableId = mongoose.Types.ObjectId(data.timetableId);
    let date = data.date;
    var tours = [];
    Tour.findOne({
        $and: [{ id_company: companyId }, { "timetables._id": timeTableId }]
      },
      function(err, company) {
        if (err) {
          console.log(err);
        } else {
          if (company.length == 0) console.log("Nada encontrado");
          else {
            let result = _.filter(company.timetables, timetable => {
              return timetable._id == data.timetableId;
            });
            tours = _.filter(result[0].tours, tour => {
              return moment(tour.date).format("DD-MM-YYYY") !== date;
            });
            if (tours.length > 0) {
              Tour.findOneAndUpdate({
                  $and: [
                    { id_company: companyId },
                    { "timetables._id": timeTableId }
                  ]
                }, { $set: { "timetables.$.tours": tours } },
                (err, company) => {
                  if (err) console.log(err);
                  else {
                    console.log("eliminados correctamente");
                    resolve();
                  }
                }
              );
            }
          }
        }
      }
    );
  });
};

/*
ejemplo de pull varios

var updateTours2 = function(data) {
  return new Promise(function(resolve, reject) {
    const companyId = mongoose.Types.ObjectId(data.companyId);
    const timeTableId = mongoose.Types.ObjectId(data.timetableId);
    let date = moment(data.date, "DD-MM-YYYY").format("YYYY-MM-DD");
    Tour.findOneAndUpdate(
      {
        $and: [{ id_company: companyId }, { "timetables._id": timeTableId }]
      },
      { $pull: { "timetables.$.tours": { shortdate: { $eq: date } } } },
      (err, company) => {
        if (err) console.log(err);
        else {
          console.log("eliminados correctamente");
          resolve();
        }
      }
    );
  });
};

*/

var deleteTours = function(data) {
  //console.log(data)
  return new Promise(function(resolve, reject) {
    const companyId = mongoose.Types.ObjectId(data.companyId);
    const timeTableId = mongoose.Types.ObjectId(data.timetableId);
    let date = moment(data.date, "DD-MM-YYYY").format("YYYY-MM-DD");
    // Tour.deleteMany({
    //         $and: [
    //             { id_company: companyId },
    //             { id_timetable: timeTableId },
    //             { shortdate: date }
    //         ]
    //     },
    //     err => {
    //         if (err) console.log(err);
    //         else {
    //             console.log("eliminados correctamente");
    //             resolve();
    //         }
    //     }
    // );
    Tour.find({
        $and: [
          { id_company: companyId },
          { id_timetable: timeTableId },
          { shortdate: date }
        ]
      },
      (err, tours) => {
        if (err) console.log(err);
        else {
          if (tours.length > 0) {
            _.each(tours, tour => {
              tryToDeleteOneTour(tour);
              if (tours.indexOf(tour) + 1 == tours.length) {
                resolve()
              }
            })
          } else {
            reject()
          }
        }
      }
    );

  });
};


//eliminar tours en el rango de dias para un template de una company

exports.deleteOneTour = function(req, res) {
  console.log("eliminando un tour");
  let data = req.body;
  let tour = data.tour;
  tryToDeleteOneTour(tour).then(result => {
    if (result)
      res.status(200).send({ message: "ok" });
    else
      res.status(500).send({ message: "No se puede eliminar" });
  });
};



//eliminar tour si no tiene asientos reservados
var tryToDeleteOneTour = function(tour) {
  //console.log(data)
  return new Promise(function(resolve, reject) {
    let seats = tour.seats;
    let counterBooking = 0;
    _.each(seats, (seat) => {
      let tracksBooked = _.filter(seat.booking_tracks, (bkt) => {
        return bkt.is_payment == true
      });
      if (tracksBooked.length > 0)
        counterBooking++;
    });
    if (counterBooking == 0) {
      Tour.deleteOne({ _id: tour._id },
        (err) => {
          if (err)
            console.log(err)
          else {
            console.log("eliminado correctamente " + tour._id);
            resolve(true)
          }
        }
      );
    } else resolve(false)
  })
}

//eliminar tours en el rango de dias para un template de una company
exports.deleteTours = function(req, res) {
  console.log("eliminando todos los tours para las fechas");
  let data = req.body;
  const companyId = mongoose.Types.ObjectId(data.companyId);
  let timetableId = mongoose.Types.ObjectId(data.timetableId);

  let listDates = data.dates;
  _.each(listDates, actualDate => {
    data.date = actualDate;
    //console.log(data.date);
    deleteTours(data).then(function(result) {
      console.log("se ha elimnado dia " + actualDate);
      if (listDates.indexOf(actualDate) + 1 == listDates.length) {
        res.status(200).send({ message: "ok" });
      }
    }, err => {
      console.log(err)
      res.status(500).send({ message: "problemas en la eliminación" })
    });
  });
};

//eliminar tours en el rango de dias para un template de una company
exports.deleteTimeTable = function(req, res) {
  console.log("eliminando todos los tours de un timetable");
  let data = req.body;
  const companyId = mongoose.Types.ObjectId(data.companyId);
  let timetableId = mongoose.Types.ObjectId(data.timetableId);
  //TODO: hay que verificar que no tenga ticket antes de eliminar
  let listDates = data.dates;
  _.each(listDates, actualDate => {
    data.date = actualDate;
    //console.log(data.date);
    deleteTours(data).then(function(result) {
      console.log("se ha elimnado dia " + actualDate);
      if (listDates.indexOf(actualDate) + 1 == listDates.length) {
        res.status(200).send({ message: "ok" });
      }
    });
  });
};

//eliminar timetable de la empresa
exports.deleteEmptyTimeTable = function(req, res) {
  console.log("intenando eliminar timetable vacío...");
  let data = req.body;
  const companyId = mongoose.Types.ObjectId(data.companyId);
  let timetableId = mongoose.Types.ObjectId(data.timetableId);
  hasTourTimetable(data).then(function(result) {
    if (!result) {
      CompanyModel.updateOne({
          $and: [{ _id: companyId }, { "timetables._id": timetableId }]
        }, { $pull: { "timetables": { "_id": timetableId } } },
        (err, company) => {
          if (err) {
            console.log(err);
            res.status(500).send({ message: err });
          } else {
            console.log(company);
            console.log("eliminado correctamente");
            res.status(200).send({ message: "ok" });
          }
        }
      );
    } else {
      res.status(500).send({ message: "El timetable tiene tours" });
    }
  });
}

//cambiar estado del time table
exports.changeSatusTimeTable = function(req, res) {
  let data = req.body;
  let companyId = data.companyId;
  let timeTableId = mongoose.Types.ObjectId(data.timetableId);
  console.log(data.status)
  var status = (/true/i).test(data.status);
  console.log("****************intentando cambiar status de timetable a " + !status);
  hasTourTimetable(data).then(function(result) {
    if (!result) {
      CompanyModel.updateOne({
          $and: [{ _id: companyId }, { "timetables._id": timeTableId }]
        }, { $set: { "timetables.$.active": !status } },
        // {
        // arrayFilters: [{"timetable._id":timeTableId}]
        // },
        (err, company) => {
          if (err) {
            console.log(err);
            res.status(500).send({ message: err });
          } else {
            console.log(company);
            console.log("actualizado correctamente");
            res.status(200).send({ message: "ok" });
          }
        }
      );
    } else {
      res.status(500).send({ message: "No se puede eliminar porque tiene recorridos" });
    }
  });

};




//retorna si se puede o no archivar o eliminar un timetable. Solo se puede archivar los que no tienen
//tours pendientes
function hasTourTimetable(data) {
  return new Promise(function(resolve, reject) {
    let companyId = data.companyId;
    let now = moment().format("YYYY-MM-DD");
    let timeTableId = mongoose.Types.ObjectId(data.timetableId);
    console.log(
      "****** ejecuntado hasTourTimeTables ******* " +
      timeTableId +
      " de la empresa " +
      companyId +
      "para la fecha " +
      now
    );
    Tour.find({
        $and: [
          { id_company: companyId },
          { id_timetable: timeTableId }
        ]
      },
      function(err, tours) {
        console.log("-----------" + tours.length)
        if (err) {
          resolve(false);
        } else {
          let result = _.filter(tours, tour => {
            return !moment(now).isAfter(moment(tour.shortdate, "YYYY-MM-DD")) || now == tour.shortdate
          });
          console.log(result.length)
          if (result.length == 0) {
            resolve(false)
          } else {
            resolve(true)
          }
        }
      });
  });
}


function sumOfTimes(t1, t2) {
  let times = [0, 0];
  let time_split1 = (t1 || "").split(":");
  let time_split2 = (t2 || "").split(":");
  time_split1[0] = isNaN(parseInt(time_split1[0])) ?
    0 :
    parseInt(time_split1[0]);
  time_split1[1] = isNaN(parseInt(time_split1[1])) ?
    0 :
    parseInt(time_split1[1]);

  time_split2[0] = isNaN(parseInt(time_split2[0])) ?
    0 :
    parseInt(time_split2[0]);
  time_split2[1] = isNaN(parseInt(time_split2[1])) ?
    0 :
    parseInt(time_split2[1]);

  times[0] = time_split1[0] + time_split2[0];
  times[1] = time_split1[1] + time_split2[1];

  if (times[1] >= 60) {
    const hours = (times[1] / 60) << 0;
    console.log("hours" + hours);
    times[0] += hours;
    times[1] -= 60 * hours;
  }
  let days = 0;
  if (times[0] >= 24) {
    days = math.fix(times[0] / 24);
    let tmp = simplificarDays(times[0]);
    times[0] = tmp;
  }
  return (
    ("0" + times[0]).slice(-2) + ":" + ("0" + times[1]).slice(-2) + ":" + days
  );
}

function simplificarDays(t) {
  let dias = math.fix(t / 24);
  return t - dias * 24;
}
