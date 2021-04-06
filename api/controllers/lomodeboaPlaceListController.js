"use strict";

var mongoose = require("mongoose");
var _ = require('underscore');
//Place = mongoose.model("Places_");
let CompanyPlacesModel = mongoose.model("Company_Places");
let PlacesModel = mongoose.model("Places_");
let CompanyModel = mongoose.model("Companies_");
let User = mongoose.model('Users');
var frontend = "http://localhost:8080/upload/";
if (process.env.NODE_ENV === 'production')
  frontend = 'https://vayallevando.com/upload/';

//comentado por la nueva version de listar lugares
// exports.list_all_places = function(req, res) {
//     console.log("Intentando recuperar lugares");
//     PlacesModel.find({}, function(err, place) {
//         if (err) res.send(err);
//         res.json(place);
//     });
// };

//nueva vesion de la anterior forma de listar
exports.list_all_places = function(req, res) {
  console.log("recuperar todos los lugares de las empresas activas ->")
  const company = req.params.company;
  CompanyPlacesModel.find({}).populate('id_company', 'name status private').exec(
    function(
      err,
      companyPlaces
    ) {
      // console.log(companyPlaces)
      let companyPlacesActives = _.filter(companyPlaces, cp => {
        return cp.id_company && (cp.id_company.status == 'valid' && !cp.id_company.private);
      })

      let cityAndStreetPlaces = false;
      let justPlaces = []

      if (cityAndStreetPlaces) {
        _.each(companyPlacesActives, cpa => {
          return _.each(cpa.places, place => {
            justPlaces.push(place)
          });
        });
        _.each(justPlaces, place => {
          const placeCity = changeTypePlace(place);
          if (placeCity.name) justPlaces.push(placeCity)

        })
      }else{
        _.each(companyPlacesActives, cpa => {
          return _.each(cpa.places, place => {
            justPlaces.push(changeTypePlace(place))
          });
        });        

      }
      //agregar los lugares tipo city
      //filtrar repetidos
      var uniquePlaces = _.map(_.groupBy(justPlaces, function(place) {
        return place.name;
      }), function(grouped) {
        return grouped[0];
      });

      // console.log(justPlaces)

      if (err) res.send(err);
      else if (uniquePlaces.length > 0) res.json(_.sortBy(uniquePlaces, 'name'));
      else res.json([]);
    });
};

exports.list_all_places_for_company = function(req, res) {
  const company = req.params.company;
  console.log("Intentando recuperar lugares de empresa " + company);
  CompanyPlacesModel.findOne({ id_company: company }, function(
    err,
    companyPlaces
  ) {
    //console.log(companyPlaces)
    if (err) res.send(err);
    else if (companyPlaces) res.json(companyPlaces.places);
    else res.json([]);
  });
};


//este es llamado par la busqueda de reoccridos
exports.list_all_places_for_company_add_city = function(req, res) {
  const company = req.params.company;
  console.log("Intentando recuperar lugares de empresa " + company);
  CompanyPlacesModel.findOne({ id_company: company }, function(
    err,
    companyPlaces
  ) {
    //console.log(companyPlaces)
    if (err) res.send(err);
    else if (companyPlaces) {
      let places = companyPlaces.places;
      _.each(places, place => {
        const placeCity = changeTypePlace(place);
        if (placeCity.name) places.push(placeCity)

      })

      //filtrar repetidos
      var uniquePlaces = _.map(_.groupBy(places, function(place) {
        return place.name;
      }), function(grouped) {
        return grouped[0];
      });

      uniquePlaces = _.sortBy(uniquePlaces, 'name');
      res.json(uniquePlaces);
    } else res.json([]);
  });
};



exports.list_all_places_for_company_domain = async function(req, res) {
  const domain = req.params.domain;
  console.log("Intentando recuperar lugares de empresa por el dominio " + domain);
  CompanyModel.findOne({ domain: domain },
    function(err, recompany) {
      if (err) res.send(err);
      else if (recompany) {

        console.log("empresa encontrada " + recompany._id)
        CompanyPlacesModel.findOne({ id_company: recompany._id }, function(
          err,
          companyPlaces
        ) {
          //console.log(companyPlaces)
          if (err) res.send(err);
          else if (companyPlaces) {
            let comp = {
              id: recompany._id,
              status: recompany.status,
              private: recompany.private,
              name: recompany.name,
              domain: recompany.domain,
              currecies: recompany.currencies,
              adress: recompany.address,
              logo: frontend + recompany.logo
            }
            let places = companyPlaces.places;



            //agregar los lugares tipo city
            _.each(places, place => {
              const placeCity = changeTypePlace(place);
              if (placeCity.name) places.push(placeCity)

            })

            //filtrar repetidos
            var uniquePlaces = _.map(_.groupBy(places, function(place) {
              return place.name;
            }), function(grouped) {
              return grouped[0];
            });

            uniquePlaces = _.sortBy(uniquePlaces, 'name');

            let result = {
              company: comp,
              places: uniquePlaces
            }
            if (String(recompany.private) == String("false")) {
              console.log("cuenta publica")
              res.json(result)
            } else {
              console.log("cuenta privada")
              result = {
                company: { private: recompany.private },
                places: {}
              }
              res.json(result)
            }
          } else res.json([]);
        });

      } else {
        console.log("no existe la empresa")
        let result = {
          company: { private: true },
          places: {}
        }
        res.status(500).send({ message: 'Empresa no existe' })

      }
    }
  )
};

exports.filter_places = function(req, res) {
  const place = req.params.place;
  const country = req.params.country;
  console.log("Intentando filtrar lugares por " + place);
  const query = {
    lugar: {
      $regex: place + ".*",
      $options: "i"
    },
    country: country
  };

  Place.find(query, function(err, places) {
    if (err) res.send(err);
    res.json(places);
  });
};

exports.filter_places_company = function(req, res) {
  const place = req.params.place;
  const company = req.params.company;
  //console.log("aqui estamos" + place + "com" + company)
  console.log("Intentando filtrar lugares por " + place);
  const query = {
    "places.value": {
      $regex: place + ".*",
      $options: "i"
    },
    id_company: company
  };
  CompanyPlacesModel.find(query, function(err, places) {
    if (err) res.send(err);
    console.log(places);
    res.json(places);
  });
};

exports.find_one_place = function(req, res) {
  const lugar = req.params.lugar;
  const country = req.params.country;
  console.log("Intentando recuperar un lugar " + lugar);
  const query = { lugar: lugar, country: country };
  Place.findOne(query, function(err, place) {
    if (err) res.send(err);
    res.json(place);
  });
};

exports.save_new_place = function(req, res) {
  console.log("Try to save a new place");
  const place = req.body.place;
  const companyId = req.body.companyId;
  place._id = new mongoose.Types.ObjectId();
  const a = tryToAddPlacesCompany(companyId, place); //crea el docuemnto si no existe y agrega
  const b = tryToAddPlaceToPlaces(place);
  const c = tryToAddPlaceToPlaces(changeTypePlace(place));
  if (a) res.status(200).send({ message: "Place added", data: place });
  else
    return res
      .status(500)
      .send({ message: "No se ha registrado ningún place" });
};

exports.saveNewPlace = function saveNewPlace(companyId, place) {
  return new Promise((resolve, reject) => {
    const a = tryToAddPlacesCompany(companyId, place); //crea el docuemnto si no existe y agrega
    const b = tryToAddPlaceToPlaces(place);
    const c = tryToAddPlaceToPlaces(changeTypePlace(place));
    if (a) {
      console.log("Place added")
      resolve(true)
    } else {
      console.log("no se agregado ningun lugar porque ya existen")
      resolve(false)
    }
  })
}

function tryToAddPlaceToPlaces(place) {
  let filter = [{ value: place.value }];
  PlacesModel.findOne({ $and: filter }, function(err, respuesta) {
    if (!respuesta) return savePlaceInPlaces(place);
  });
}

function savePlaceInPlaces(place) {
  const newPlace = new PlacesModel(place);
  newPlace.save(err => {
    if (err) {
      console.log(err);
      return false;
    } else {
      console.log("Place agregado a Places_");
      return true;
    }
  });
}





exports.deletePlace = function(req, res) {
  console.log("*********** intentando eliminar lugar **************");
  const place = req.body.place;
  const companyId = mongoose.Types.ObjectId(req.body.companyId);
  const placeId = mongoose.Types.ObjectId(place._id);
  let filter = [{ id_company: companyId }, { "places._id": placeId }];

  CompanyModel.find({ "_id": companyId, "routes.tracks.stops._id": place._id }, (err, company) => {
    if (company.length > 0) {
      console.log("no se puede eliminar")
      res.status(500).send({ message: "No se puede eliminar, existen dependencias" });
    } else {
      CompanyPlacesModel.update({ $and: filter }, { $pull: { "places": { "_id": placeId } } },
        function(err, place) {
          if (err) {
            console.log(err);
            res.status(500).send({ message: err });
          } else {
            console.log(place);
            res.status(200).send({ message: "OK" });
          }
        });
    }
  });


};

//Agre el place o si no existe agrega y luego agrega
function tryToAddPlacesCompany(companyId, palce) {
  return CompanyPlacesModel.findOne({ id_company: companyId }, function(
    err,
    companyPlaces
  ) {
    if (err) {
      console.log(err);
      return false;
    }
    if (companyPlaces) pushPlaceInCompany(companyId, palce);
    else addPlacesCompany(companyId, palce);
    return true;
  });
}

exports.editPlace = async function(req, res) {
  console.log("Try to edit a place");
  const place = req.body.place;
  let oriPlace = req.body.place;
  const companyId = new mongoose.Types.ObjectId(req.body.companyId);
  const placeId = new mongoose.Types.ObjectId(place._id);
  place._id = placeId;

  let filter = [{ id_company: companyId }, { "places._id": placeId }];
  console.log("++++++" + oriPlace._id);
  CompanyPlacesModel.updateOne({ $and: filter }, { $set: { "places.$": place } },
    function(err, pl) {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
      } else {
        let filter2 = [{ _id: companyId }];
        console.log("places succes edited");
        console.log(
          "start edit places in tracks of route. id_place: " + oriPlace._id
        );
        let idPlaceToEdit = oriPlace._id;
        idPlaceToEdit = String(idPlaceToEdit);
        idPlaceToEdit = idPlaceToEdit.trim();
        oriPlace._id = idPlaceToEdit;
        //actualizar matriz y locales
        if (oriPlace.type == 'shop') {
          User.updateMany({ company: companyId, "place._id": idPlaceToEdit }, {
              $set: {
                "place": oriPlace
              },
            },
            // {
            //     arrayFilters: [{ "place._id": idPlaceToEdit }]
            // },
            function(err, company) {
              if (err) console.log(err);
              else {
                console.log("Usuarios actualizados")
                console.log(company);
                res.status(200).send({ message: "Place edited", data: oriPlace });
              }
            }
          );

        } else {
          CompanyModel.updateMany({ _id: companyId }, {
              $set: {
                "routes.$[].tracks.$[track].lugar_origen": oriPlace
              }
            }, {
              arrayFilters: [{ "track.lugar_origen._id": idPlaceToEdit }]
            },
            function(err, company) {
              if (err) console.log(err);
              else console.log(company);
            }
          );

          CompanyModel.updateMany({ _id: companyId }, {
              $set: {
                "routes.$[].tracks.$[track].lugar_destino": oriPlace
              }
            }, {
              arrayFilters: [{ "track.lugar_destino._id": idPlaceToEdit }]
            },
            function(err, company) {
              if (err) console.log(err);
              else console.log(company);
            }
          );

          CompanyModel.updateMany({ _id: companyId }, {
              $set: {
                "routes.$[].stops.$[stop]": oriPlace
              }
            }, {
              arrayFilters: [{ "stop._id": idPlaceToEdit }]
            },
            function(err, company) {
              if (err) console.log(err);
              else {
                console.log(company);
                res.status(200).send({ message: "Place edited", data: oriPlace });
              }
            }
          );

        }


      }
    }
  );
};

// // obtener los tours de un determinado timetable
// var updatePlaceInTrack = function(companyId, timetableId) {
//   return new Promise(function(resolve, reject) {
//     Tour.find(
//       {
//         $and: [{ id_company: companyId }, { id_timetable: timetableId }]
//       },
//       (err, tours) => {
//         if (err) console.log(err);
//         else {
//           resolve(tours);
//         }
//       }
//     );
//   });
// };

function addPlacesCompany(companyId, place) {
  console.log("creando company places e intentar push el nuevo lugar en places");
  const companyPlacesModel = new CompanyPlacesModel({
    id_company: companyId,
    places: []
  });
  companyPlacesModel.save((err, companyPlaces) => {
    if (err) console.log(err);
    else pushPlaceInCompany(companyId, place);
  });
}

function pushPlaceInCompany(companyId, place) {
  console.log("intendo push en places de company_places")
  let filter = [{ "places.value": place.value }, { id_company: companyId }];
  CompanyPlacesModel.findOne({ $and: filter }, function(err, respuesta) {
    if (!respuesta) {
      CompanyPlacesModel.findOneAndUpdate({ id_company: companyId }, { $push: { places: place } },
        function(err, place) {
          if (err) console.log("Error " + err);
          else console.log("Place ingresado a Company_Places");
        }
      );
    }
  });
}


function changeTypePlace(place) {
  const newCityPlace = {
    latlng: place.latlng,
    administrative: place.administrative,
    city: place.city,
    county: place.county,
    country: place.country,
    countryCode: place.countryCode,
    name: place.city,
    type: "city",
    timezone: place.timezone,
    value: place.city + ", " + place.administrative + ", " + place.country
  };
  // console.log("vamos a cambiar el lugar a city")
  //console.log(place)
  return newCityPlace;
}
