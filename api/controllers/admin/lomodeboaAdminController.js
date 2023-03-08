"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
let pathImageLogo = process.env.PATH_IMAGE_LOGO;
let CompanyModel = mongoose.model("Companies_");
let CompanyPlacesModel = mongoose.model("Company_Places");
let PlacesModel = mongoose.model("Places_");
let TimeTable = mongoose.model("Tours");

function upsertRoutes(companyId, routes) {
  // routes = _.map(routes, item => {
  //     item._id = new mongoose.Types.ObjectId();
  //     return item;
  // });

  for (let i = 0; i < routes.length; i++) {
    //CompanyModel.update({ _id: companyId }, { $pusht: { 'unidades': { $each: routes } } }, (err, msg) => {
    CompanyModel.update(
      { _id: companyId },
      { $push: { routes: routes[i] } },
      (err, msg) => {
        if (err) {
          console.log(err);
        }
        console.log("Updated!! " + msg);
      }
    );
  }
}

exports.newRoute = function (req, res) {
  console.log("Intentando registrar nueva ruta");
  const data = req.body;
  //console.log(data);
  //console.log(data.horarios);

  if (!_.has(data, "userId") || !_.has(data, "data")) {
    // Throw an error
  } else {
    const userId = data.userId;
    const companyId = data.companyId;
    let unidades = data.data;
    unidades = unidades[0];
    unidades._id = new mongoose.Types.ObjectId();
    unidades = [unidades];

    CompanyModel.findOne({ _id: companyId }, (err, company) => {
      if (err) {
        console.log(err);
      }
      if (company) {
        upsertRoutes(companyId, unidades);
        //tryToAddPlacesCompany(companyId, unidades); en la nueva version la rutas se agregan antes y no al guardar
      } else console.log("Company no encontrada id " + companyId);
    });

    res
      .status(200)
      .send({ message: "Ruta registrada correctamente", data: unidades });
  }
};

exports.updateRoute = function (req, res) {
  console.log("Intentando actualizar ruta");
  const data = req.body;
  const userId = data.userId;
  const companyId = new mongoose.Types.ObjectId(data.companyId);
  let route = data.data;
  route._id = mongoose.Types.ObjectId(route._id);
  //console.log(route);
  CompanyModel.updateOne(
    { _id: companyId, "routes._id": route._id },
    {
      $set: {
        "routes.$": route,
      },
    },
    function (err, result) {
      if (err) console.log(err);
      else res.status(200).send({ message: "Ruta registrada correctamente" });
    }
  );
};

exports.findCompany = function (req, res) {
  const companyId = req.params.id;

  CompanyModel.findOne({ _id: companyId })
    .populate("accounting.method", "country name backward forward")
    .exec(function (err, company) {
      if (err) {
        res.status(500).send({ message: "Error: ${err}" });
      } else {
        res.status(200).send({ message: "OK", company: company });
      }
    });
};

exports.deleteRoute = function (req, res) {
  console.log("Intentando eliminar ruta");

  let idCompany = req.body.companyId;
  let trayecto = req.body.trayecto;

  // console.log(idCompany)
  // console.log(trayecto)
  let data = {
    idCompany: idCompany,
    ruta: trayecto,
  };

  canIDeleteRoute(data)
    .then((result) => {
      console.log("permitido eliminar");
      CompanyModel.findOneAndUpdate(
        { _id: idCompany },
        { $pull: { routes: { _id: new mongoose.Types.ObjectId(trayecto) } } },
        function (err, company) {
          if (err) res.status(500).send({ message: err });
          else res.status(200).send({ message: "OK" });
        }
      );
    })
    .catch((err) => {
      console.log("negado eliminar");
      console.log(err);
      res.status(500).send({ message: err });
    });
};

var canIDeleteRoute = function (data) {
  console.log(
    "verificando si se puede eliminar la ruta... revisando si esta en templates" +
      data.ruta
  );
  return new Promise(function (resolve, reject) {
    CompanyModel.find(
      { _id: data.idCompany, "templates.tours.route._id": data.ruta },
      (err, company) => {
        if (err) {
          console.log(err);
          reject();
        }
        //console.log(company)
        if (company.length > 0) {
          console.log("contiene templates esta ruta " + data.ruta);
          reject("Contiene templates asociados");
        } else {
          resolve(true);
        }
      }
    );
  });
};

exports.deleteTemplate = function (req, res) {
  console.log("Intentando eliminar template");
  let idCompany = req.body.companyId;
  let template = req.body.template;
  // console.log(template)
  CompanyModel.updateOne(
    { _id: idCompany, "templates._id": mongoose.Types.ObjectId(template._id) },
    { $pull: { templates: { _id: mongoose.Types.ObjectId(template._id) } } },
    function (err, company) {
      console.log(company);
      if (err) res.status(500).send({ message: err });
      else res.status(200).send({ message: "OK" });
    }
  );
};

let User = mongoose.model("Users");

exports.updateInfoCompany = function (req, res) {
  //TODO: verificar que el dominio este libre antes
  const data = req.body.data;
  console.log("intentando actualizar información de company", req.body.id);
  const companyId = req.body.id;
  let query = { _id: companyId };
  // console.log(data)
  let canUpdateData = false;
  if (data.email) {
    User.find({ email: data.email.email }, function (err, user) {
      if (err) {
        console.log(err);
        res.send(err);
      }
      if (user.length > 0) {
        canUpdateData = user[0].company == companyId ? true : false;
      } else {
        canUpdateData = true;
      }
      console.log("--------> se puede actualiza info:", canUpdateData);
      if (canUpdateData) {
        CompanyModel.updateOne(query, data, function (err, company) {
          if (err) res.status(500).send({ message: err });
          else {
            console.log("Company updated ", company);
            User.updateOne(
              { company: companyId },
              { email: data.email.email, name: data.email.email },
              function (err, user) {
                if (err) {
                  res.status(500).send({ message: err });
                } else {
                  console.log("User updated", user);
                  res.status(200).send({ message: "OK", company: company });
                }
              }
            );
          }
        });
      } else {
        res.status(500).send("No se puede cambiar el email");
      }
    });
  } else {
    CompanyModel.updateOne(query, data, function (err, company) {
      if (err) {
        res.status(500).send({ message: err });
      } else {
        console.log("Company updated ", company);
        res.status(200).send({ message: "OK", company: company });
      }
    });
  }
};

const Jimp = require("jimp");

async function convertImage(images, width, height = Jimp.AUTO, quality) {
  await Promise.all(
    images.map(async (imgPath) => {
      const image = await Jimp.read(imgPath);
      image.resize(width, Jimp.AUTO);
      image.quality(quality);
      image.writeAsync(imgPath);
      console.log("imagen convertida");
    })
  );
}

exports.upload = function (req, res) {
  console.log("upload image", req.body);
  const companyId = req.body.companyId;
  console.log(req.body);
  let nombreAleatorio = req.body.nameFile
    ? req.body.nameFile
    : uuid.v4() + ".jpg";
  console.log("itentando subir archivo ");

  if (!req.files) {
    console.log("no se ha subido el archivo");
    return res.status(500).send({ message: "No se ha subido el archivo" });
  }

  let sampleFile = req.body.type ? req.files.files : req.files.foo;
  console.log("vamos", pathImageLogo + nombreAleatorio);
  console.log(sampleFile);
  // console.log(req.files);
  sampleFile.mv(pathImageLogo + nombreAleatorio, function (err) {
    if (err) {
      console.log("error moviendo el archivo");
      return res.status(500).send(err);
    } else {
      console.log("archivo subido ", pathImageLogo + nombreAleatorio);

      if (req.body.typeDoc) {
        convertImage([pathImageLogo + nombreAleatorio], 400, null, 80);
      } else {
        convertImage([pathImageLogo + nombreAleatorio], 100, 100, 80);
      }
      //convertImage([pathImageLogo + nombreAleatorio], 100, 100, 70)
      res
        .status(200)
        .send({ message: "Archivo subido", nameFile: nombreAleatorio });
    }
  });
};

function updateLogoCompany(idCompany, nameFile) {
  const data = req.body;
  const companyId = data.id;
  let query = { _id: idCompany };
  let update = { logo: nameFile };

  CompanyModel.findOneAndUpdate(query, update, function (err, user) {
    console.log("Logo company updated");
  });
}

//ESTE CODIGO DE AÑADIR LUGARES DE ESTA FORMA YA NO SE USA, SE DEJA POR POSIBLES EJEMPLOS
/*
function tryToAddPlacesCompany(companyId, routes){
      CompanyPlacesModel.findOne( {"id_company": companyId},
        function (err, companyPlaces) {
          if (err)
            console.log(err);
          if(companyPlaces)
            addPlaces(companyId, routes)
          else
            addPlacesCompany(companyId, routes)
          }
          );
}

function addPlacesCompany(companyId, routes){
  const companyPlacesModel = new CompanyPlacesModel({id_company: companyId, places: []});
    companyPlacesModel.save((err, companyPlaces)  => {
      if (err)
        console.log(err)
      else
        addPlaces(companyId, routes)
    });
}

function addPlaces(companyId, routes){
  let newPlaces = []
  _.each(routes, function(route){
    _.each(route.horarios, function(horario){
      _.each(["lugar_origen", "lugar_destino"], function(lugar){
        newPlaces.push( horario[lugar])
        if(lugar.type!='city')
          newPlaces.push(addCity(horario[lugar]));
      });
    });
  });
  newPlaces = _.uniq(newPlaces, false, function(place){
    return place.value
  });
  _.each(newPlaces, function(place){
    let filter = [
        {"id_company" : companyId},
        {"places.value" : place.value}
      ]
    CompanyPlacesModel.findOne(
      {$and: filter}
      ,function(err, respuesta) {
        if(!respuesta)
          pushPlaceInCompany(companyId, place)
      });
  });
  tryToAddPlaceToPlaces(newPlaces)
}

function pushPlaceInCompany(companyId, place){
  CompanyPlacesModel.findOneAndUpdate(
    {"id_company": companyId},
    {$push : {places: place}},
    function(err, place) {
    if (err) console.log("Error "+err)
    else console.log("lugar ingresado a company")
  });

}


function tryToAddPlaceToPlaces(places){
  _.each(places, function(place){
    let filter = [
        {"value" : place.value}
      ]
    PlacesModel.findOne(
      {$and: filter}
      ,function(err, respuesta) {
        if(!respuesta)
          savePlaceInPlaces(place)
      });
  });

}

function savePlaceInPlaces(place){

  const newPlace = new PlacesModel(place);
  newPlace.save((err) => {
    if (err)
      console.log(err)
    else
      console.log("Place agregado a Places_")
  });

}

function addCity(lugar){
  const administrative = lugar.administrative || ''
  let value = ""
  if(lugar.administrative)
    value = lugar.city + ", " + lugar.administrative + ", " + lugar.country
  else
    value = lugar.city + ", " + lugar.country

  const newCityPlace = {
          latlng: lugar.latlng,
          administrative: administrative,
          city: lugar.city,
          country: lugar.country,
          countryCode: lugar.countryCode,
          name: lugar.city,
          type: "city",
          value: value
        }

  return newCityPlace
}




*/

//agregar nueva unidad de transporte
exports.newDriver = function (req, res) {
  console.log("Intentando registrar nuevo conductor");
  const data = req.body;
  const companyId = data.companyId;
  const driver = data.driver;
  driver._id = new mongoose.Types.ObjectId();
  CompanyModel.update(
    { _id: companyId },
    { $push: { drivers: driver } },
    (err, msg) => {
      if (err) res.status(500).send({ message: err });
      else res.status(200).send({ message: "OK" });
    }
  );
};

//actualizar  conductor
exports.updateDriver = function (req, res) {
  console.log("Intentando actualizar conductor");
  const data = req.body;
  const companyId = data.companyId;
  const driver = data.driver;
  driver._id = new mongoose.Types.ObjectId(driver._id);

  let filtro = {
    $and: [
      { _id: companyId },
      { "drivers._id": mongoose.Types.ObjectId(driver._id) },
    ],
  };

  //FIXME: SE TIENE QUE CAMBIAR POR UN UPDATE CON ARRAY FILTER PARA NO REPETIR DOS VECES EL UPDATE
  CompanyModel.updateOne(
    { _id: companyId },
    { $pull: { drivers: { _id: mongoose.Types.ObjectId(driver._id) } } },
    (err, msg) => {
      console.log(msg);
      if (err) res.status(500).send({ message: err });
      else {
        CompanyModel.update(
          { _id: companyId },
          { $push: { drivers: driver } },
          (err, msg) => {
            if (err) res.status(500).send({ message: err });
            else res.status(200).send({ message: "OK" });
          }
        );
      }
    }
  );
};

//eliminar conductor
exports.deleteDriver = function (req, res) {
  const data = req.body;
  const companyId = data.companyId;
  const driver = data.driver;
  console.log("Intentando eliminar un conductor " + driver.name);
  CompanyModel.updateOne(
    { _id: companyId },
    { $pull: { drivers: { _id: mongoose.Types.ObjectId(driver._id) } } },
    (err, company) => {
      if (err) res.status(500).send({ message: err });
      else res.status(200).send({ message: "OK" });
    }
  );
};

//agregar nueva unidad de transporte
exports.newTransportUnity = function (req, res) {
  console.log("Intentando registrar nueva unidad de transporte");
  const data = req.body;
  const companyId = data.companyId;
  const transports = data.transports;
  transports._id = new mongoose.Types.ObjectId();
  CompanyModel.updateOne(
    { _id: companyId },
    { $push: { transports: transports } },
    (err, msg) => {
      if (err) res.status(500).send({ message: err });
      else res.status(200).send({ message: "OK" });
    }
  );
};

//actualizar  unidad de transporte
exports.updateTransportUnity = function (req, res) {
  console.log("Intentando actualizar unidad de transporte");
  const data = req.body;
  const companyId = data.companyId;
  const transport = data.transports;
  transport._id = new mongoose.Types.ObjectId(transport._id);

  let filtro = {
    $and: [
      { _id: companyId },
      { "transports._id": mongoose.Types.ObjectId(transport._id) },
    ],
  };

  CompanyModel.updateOne(
    { _id: companyId },
    { $pull: { transports: { _id: mongoose.Types.ObjectId(transport._id) } } },
    (err, msg) => {
      console.log(msg);
      if (err) res.status(500).send({ message: err });
      else {
        CompanyModel.update(
          { _id: companyId },
          { $push: { transports: transport } },
          (err, msg) => {
            if (err) res.status(500).send({ message: err });
            else res.status(200).send({ message: "OK" });
          }
        );
      }
    }
  );
};

exports.deleteTransportUnity = function (req, res) {
  console.log("Intentando eliminar unidad de transporte");
  const data = req.body;
  const companyId = data.companyId;
  const transport = data.transport;
  console.log(transport.number);
  CompanyModel.update(
    { _id: companyId },
    { $pull: { transports: { _id: mongoose.Types.ObjectId(transport._id) } } },
    (err, company) => {
      //console.log(company)
      if (err) res.status(500).send({ message: err });
      else res.status(200).send({ message: "OK" });
    }
  );
};

//agregar nuevo template
exports.newTemplate = function (req, res) {
  console.log("Intentando registrar nueva unidad de transporte");
  const data = req.body;
  const companyId = data.companyId;
  const templates = data.templates;
  templates._id = mongoose.Types.ObjectId();
  CompanyModel.updateOne(
    { _id: companyId },
    { $push: { templates: templates } },
    (err, msg) => {
      if (err) res.status(500).send({ message: err });
      else res.status(200).send({ message: "OK" });
    }
  );
};

//actualizar  template
exports.updateTemplate = function (req, res) {
  console.log("Intentando registrar nueva unidad de transporte");
  const data = req.body;
  const companyId = data.companyId;
  const templates = data.templates;
  templates._id = mongoose.Types.ObjectId(templates._id);
  CompanyModel.updateOne(
    { _id: companyId, "templates._id": templates._id },
    { $set: { "templates.$": templates } },
    (err, msg) => {
      //console.log(msg)
      if (err) res.status(500).send({ message: err });
      else res.status(200).send({ message: "OK" });
    }
  );
};

//agregar nuevo grupo de precios
exports.newPrice = function (req, res) {
  const data = req.body;
  const companyId = data.companyId;
  const route = data.route;
  let idRoute = mongoose.Types.ObjectId(route._id);
  console.log("++++++" + idRoute);

  let filtro = {
    $and: [{ _id: companyId }, { "routes._id": idRoute }],
  };

  let idPrice = new mongoose.Types.ObjectId();

  let tracks = _.map(route.tracks, (track) => {
    let tr = _.map(track.prices, (price, index) => {
      if (index == track.prices.length - 1) price._id = idPrice;
      else price._id = new mongoose.Types.ObjectId(price._id);
      return price;
    });
    return tr;
  });

  //console.log(tracks);

  //console.log(route)
  console.log(
    "Intentando ingresar nuevos precios para company " +
      companyId +
      " en ruta " +
      route._id
  );

  let query = { _id: companyId };
  CompanyModel.updateOne(
    filtro,
    { $set: { "routes.$.tracks": route.tracks } },
    function (err, company) {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
      } else {
        console.log(company);
        res.status(200).send({ message: "OK" });
      }
    }
  );
};

//agregar nuevo grupo de precios
exports.updatePrice = function (req, res) {
  const data = req.body;
  const companyId = data.companyId;
  const routeId = data.route;
  const prices = data.prices;
  let idRoute = mongoose.Types.ObjectId(routeId);
  const idPrice = mongoose.Types.ObjectId(prices[0]._id);
  let filtro = {
    $and: [{ _id: companyId }, { "routes._id": idRoute }],
  };
  console.log(
    "Intentando actualizar precios para company " +
      companyId +
      " en ruta " +
      routeId +
      " y precio " +
      idPrice
  );
  let query = { _id: companyId };
  _.each(prices, (price, index) => {
    //console.log(price.types)
    price._id = mongoose.Types.ObjectId(price._id);
    CompanyModel.updateOne(
      filtro,
      { $set: { "routes.$[route].tracks.$[track].prices.$[pri]": price } },
      {
        arrayFilters: [
          { "route._id": idRoute },
          { "track.id": index },
          { "pri._id": idPrice },
        ],
      },
      function (err, company) {
        if (err) {
          console.log(err);
          //res.status(500).send({ message: err });
        } else {
          console.log(company);
          if (prices.indexOf(price) + 1 == prices.length)
            res.status(200).send({ message: "OK" });
        }
      }
    );
  });
};

//agregar nuevo grupo de precios
exports.deletePrice = function (req, res) {
  const data = req.body;
  const companyId = data.companyId;
  const routeId = data.route;
  const price = data.price;
  let idRoute = mongoose.Types.ObjectId(routeId);
  const idPrice = mongoose.Types.ObjectId(price._id);
  console.log(
    "Intentando eliminar precios para company " +
      companyId +
      " en ruta " +
      idRoute +
      " y precio " +
      idPrice
  );

  let filtro = {
    $and: [{ _id: companyId }],
  };

  CompanyModel.updateMany(
    filtro,
    { $pull: { "routes.$[].tracks.$[].prices": { _id: idPrice } } },
    function (err, company) {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
      } else {
        console.log(company);
        res.status(200).send({ message: "OK" });
      }
    }
  );
};

//retornar una ruta
exports.findRoute = function (req, res) {
  let companyId = req.params.id;
  let routeName = req.params.route;
  console.log("*****Intentando encontrar ruta ****** " + routeName);
  CompanyModel.findOne({
    $and: [
      { _id: companyId },
      { "routes._id": mongoose.Types.ObjectId(routeName) },
    ],
  })
    .populate("accounting.method", "backward fordward")
    .exec(function (err, company) {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
      } else {
        if (company) {
          let result = _.filter(company.routes, (route) => {
            return route._id == routeName;
          });
          // console.log(company)
          let routeParse = JSON.parse(JSON.stringify(result));
          routeParse[0].currency = company.currencies[0];
          routeParse[0].accounting = company.accounting;
          res.status(200).send({ message: "OK", data: routeParse });
        } else {
          res.status(500).send({ message: "Ruta no enonctrada", data: [] });
        }
      }
    });
};
