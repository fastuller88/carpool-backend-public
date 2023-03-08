"use strict";
//const service = require ('../services/index');
var uuid = require("uuid");
var dias_expiracion = 3650;
var mongoose = require("mongoose");
const moment = require("moment");
var mail = require("../services/mail");
var services = require("../services/");
var bcrypt = require("bcryptjs");
var kickbox = require("kickbox")
  .client(
    "live_012501c32a870ebb1fc9105fcf72913a2b2fa92e1a7a2773824cabea9b5edcb4"
  )
  .kickbox();
var BCRYPT_SALT_ROUNDS = 12;
moment.locale("es");
var mensajes = require("../services/contentMail");
const config = require("../../config");
var frontend = process.env.URL_SIMPLE;
let pathImageLogo = process.env.PATH_IMAGE_LOGO;

const Usuario = mongoose.model("Users");
const Comment = mongoose.model("Comments");
const Messages = mongoose.model("Messages");
const External = mongoose.model("External_Booking");
const Tours = mongoose.model("Tours");

let CompanyModel = mongoose.model("Companies_");

exports.reset_password_token = function (req, res) {
  var token = req.body.token;
  const isNew = req.body.isNew;
  console.log("reseting password", token, isNew);
  token = token.split("?device")[0];
  token = token.split("?registrationToken")[0];
  console.log("edited token", token);
  var query = { reset_password_token: token };
  Usuario.find(query, function (err, user) {
    if (err) res.send(err);
    if (user.length > 0) {
      if (services.verificarTokenReset(token)) {
        bcrypt
          .hash(req.body.password, BCRYPT_SALT_ROUNDS)
          .then(function (hashedPassword) {
            var query2 = { _id: user[0]._id };
            var update = {
              password: hashedPassword,
              reset_password_token: "ninguna",
              status: "enable",
            };
            Usuario.findOneAndUpdate(query2, update, function (err, user) {
              var cuerpoMail = llenarPlantillaConfirmacionResetPwdMail(
                user,
                isNew
              );
              mail.enviarMail(cuerpoMail);
              res.status(200).send({ message: "ok" });
            });
          });
      } else res.status(200).send({ message: "El tiempo ha caducado" });
    } else res.status(200).send({ message: "No se encuentra el usuario" });
  });
};

exports.reset_password = function (req, res) {
  console.log(req.params.email);
  var query = { email: req.params.email, status: "enable" };
  Usuario.findOneAndUpdate(
    query,
    {
      $set: {
        reset_password_token: services.createTokenReset(req.params.email),
      },
    },
    { new: true },
    function (err, user) {
      if (err)
        res.status(500).send({ message: "No se encuentra usuario: ${err}" });
      if (user) {
        var cuerpoMail = llenarPlantillaResetPasswordMail(user);
        mail.enviarMail(cuerpoMail);
        res.status(200).send({ message: "ok" });
      } else res.status(200).send({ message: "No existe el usuario" });
    }
  );
};

exports.verificar_email_existe = function (req, res) {
  kickbox.verify(req.params.email, function (err, response) {
    // Let's see some results
    if (response.body.result === "deliverable")
      res.status(200).send({ message: "ok" });
    else res.status(200).send({ message: "El email no es posible registrar" });
  });
};

//verificar si ya existe el dominio
exports.isDomainTaked = function (req, res) {
  console.log("consultando dominio para " + req.params.domain);
  var query = { domain: req.params.domain };
  CompanyModel.find(query, function (err, company) {
    if (err) res.send(err);
    if (company.length > 0) {
      console.log("dominio existe");
      res.status(200).send({ message: "fail" });
    } else {
      console.log("dominio no existe");
      res.status(200).send({ message: "ok" });
    }
  });
};

exports.verificar_usuario_email = function (req, res) {
  console.log("consultando correo para " + req.params.email);
  var query = {
    email: req.params.email,
    status: { $in: ["pending", "enable", "disabled"] },
  };
  Usuario.find(query, function (err, user) {
    if (err) res.send(err);
    if (user.length > 0) {
      console.log("verificando: correo existe");
      res.status(200).send({ message: "fail" });
    } else {
      console.log("verificando: correo no existe");
      res.status(200).send({ message: "ok" });
    }
  });
};

exports.checkIdetificationDocument = function (req, res) {
  console.log(
    "consultando identity number para " + req.params.idetificationDocument
  );
  var query = {
    "idetification_document.number": req.params.idetificationDocument,
  };
  CompanyModel.find(query, function (err, company) {
    if (err) res.send(err);
    if (company.length > 0) {
      console.log("idetification_document ya existe");
      res.status(200).send({ message: "fail" });
    } else {
      console.log("idetification_document no existe");
      res.status(200).send({ message: "ok" });
    }
  });
};

function updateTokenUser(query, token) {
  return new Promise((resolve, reject) => {
    Usuario.updateOne(query, { $push: { token: token } }, function (err, usr) {
      if (err) reject(err);
      else resolve();
    });
  });
}

function updateRegistrationTokenFCM(query, registrationToken) {
  console.log("updating registration token", registrationToken);
  if (
    registrationToken === null ||
    registrationToken === undefined ||
    registrationToken === "null"
  ) {
    return;
  }

  return new Promise((resolve, reject) => {
    Usuario.updateOne(
      query,
      { $push: { registrationTokenFCM: registrationToken } },
      function (err, usr) {
        if (err) reject(err);
        else resolve();
      }
    );
  });
}

exports.verificar_usuario = function (req, res) {
  var query = { email: req.params.email, status: "enable" };

  console.log("data for login", req.params);

  const registrationToken = req.params.registrationToken
    ? req.params.registrationToken
    : null;

  var respuesta = "idToken: null";

  Usuario.findOne(query, function (err, user) {
    if (err) {
      console.log(err);
      res.send(err);
    } else {
      if (user) {
        bcrypt
          .compare(req.params.password, user.password)
          .then(function (samepassword) {
            console.log("samepassword", samepassword);

            if (samepassword) {
              let token = services.createToken(user);

              console.log("token created", token, "for user", user);

              updateRegistrationTokenFCM(query, registrationToken);

              updateTokenUser(query, token)
                .then((result) => {

                  console.log("updateTokenUser", query, token);

                  CompanyModel.findOne(
                    { _id: user.company },
                    function (err, company) {
                      if (company) {
                        console.log("sesión iniciada");
                        res.status(200).send({
                          idToken: token,
                          localId: user._id,
                          expiresIn: moment()
                            .add(dias_expiracion, "days")
                            .unix(),
                          companyId: user.company,
                          logo: company.logo,
                          notifications: company.messages,
                          userEmail: user.email,
                          domain: company.domain,
                          private: company.private,
                          name: company.name,
                          role: user.role,
                          office: user.place
                            ? {
                                office: user.place.nameStation,
                                county: user.place.county,
                              }
                            : "",
                          accounting: company.accounting
                            ? company.accounting.connection
                            : false,
                        });
                      } else {
                        res
                          .status(500)
                          .send({ message: "No se encuentra la empresa" });
                      }
                    }
                  );
                })
                .catch((err) => {
                  console.log("error", err);

                  res
                    .status(500)
                    .send({ message: "Problemas actualizando token" });
                });
            } else {
              console.log("wrong password");

              res.status(500).send({ message: "Contraseña incorrecta" });
            }
          });
      } else {
        console.log("usuario no encontrado");

        res.status(500).send({ message: "No se encuentra el usuario" });
      }
    }
  });
};

exports.getUsers = function (req, res) {
  var query = {
    company: req.params.company,
    status: { $in: ["pending", "enable", "disabled"] },
  };
  Usuario.find(query, function (err, users) {
    if (err) res.status(500).send(err);
    res.status(200).send(users);
  });
};

exports.getUserByToken = function (req, res) {
  console.log("===============> recuperando usuario por token");

  const token = req.params.token;
  const registrationToken = req.params.registrationToken;

  console.log("getUserByToken", token, "registrationToken", registrationToken);

  const isToken = token !== "null" && token !== undefined && token !== null;
  const isRegistrationToken =
    registrationToken !== "null" &&
    registrationToken !== undefined &&
    registrationToken !== null;

  if (!isToken && !isRegistrationToken) {
    res.status(500).send({ message: "there is not token" });
    return;
  }

  let query = {};

  if (isToken) {
    query = {
      token: req.params.token,
      status: "enable",
    };
  }

  if (!isToken) {
    query = {
      registrationTokenFCM: req.params.registrationToken,
      status: "enable",
    };
  }

  console.log("query for token", query);

  Usuario.findOne(query)
    .populate("company", "_id name domain logo private accounting messages")
    .exec(function (err, user) {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
      } else {
        if (user) {
          console.log(
            "===============> usuario encontrado ",
            user.email,
            "token",
            req.params.token
          );

          let data = {
            idToken: isToken ? req.params.token : user.token[0], //add this for mobile app
            localId: user._id,
            expiresIn: moment().add(dias_expiracion, "days").unix(),
            companyId: user.company._id,
            userEmail: user.email,
            logo: user.company.logo,
            notifications: user.company.messages,
            domain: user.company.domain,
            name: user.company.name,
            private: user.company.private,
            role: user.role,
            office: user.place
              ? { office: user.place.nameStation, county: user.place.county }
              : "",
            accounting: user.company.accounting
              ? user.company.accounting.connection
              : false,
          };

          if (isRegistrationToken) {
            console.log(
              "Request with registrationsTokenFCM",
              registrationToken
            );

            const registrationsTokenFCM = user.registrationTokenFCM;

            const existsRegistrationTokenFCM = registrationsTokenFCM.reduce(
              (acc, el) => {
                if (el === registrationToken) {
                  console.log("entra");
                  return (acc = true);
                } else {
                  return acc;
                }
              },
              false
            );

            if (!existsRegistrationTokenFCM) {
              console.log("This registrationTokenFCM does not exist in array");

              Usuario.updateOne(
                query,
                {
                  $push: {
                    registrationTokenFCM: registrationToken,
                  },
                },
                (err, res) => {
                  console.log("Missed registrationTokenFCM added", res);
                }
              );
            }
          }

          //console.log(data)
          res.status(200).send({ data });
        } else {
          console.log(
            "===============>ERROR: ningun usuario encontrado con este token"
          );
          res.status(200).send({});
        }
      }
    });
};

//FIXME: revirt los datos grabados en la base si da error en ingreso
//cuando crea una cuenta se crea el usuario y la company
exports.createUserAndCompany = function (req, res) {
  console.log("intentado crear usuario");

  let data = req.body;

  const registrationTokenFCM = data.registrationToken
    ? data.registrationToken
    : null;

  console.log("this is token from phone", registrationTokenFCM);

  let name = uuid.v4() + ".jpg";

  if (data.logo) {
    let namePath = pathImageLogo + name;
    let namePhoto = saveImageToDisk(data.logo.data.url, namePath);
  }

  data.logo = data.logo ? String(name) : "";

  bcrypt
    .hash(data.password, BCRYPT_SALT_ROUNDS)
    .then(function (hashedPassword) {
      const new_user = new Usuario({
        _id: mongoose.Types.ObjectId(),
        name: data.user,
        // phone: data.telefono,
        email: data.email,
        password: hashedPassword,
        registrationTokenFCM: [registrationTokenFCM],
        role: "administrator",
      });

      let token = services.createToken(new_user);
      new_user.token = token;

      new_user.save()
        .then((user) => {
          console.log("usuario creado " + new_user.name);
          console.log("company to save", data);

          createCompanie(new_user, user._id, data).then(function (company) {

            res.status(200).send({
              idToken: token,
              localId: new_user._id,
              expiresIn: moment().add(dias_expiracion, "days").unix(),
              companyId: company._id,
              name: company.name,
              userEmail: new_user.email,
              logo: company.logo,
              role: new_user.role,
            });

            var cuerpoMail = llenarPlantillaSingUpMail(new_user);

            mail.enviarMail(cuerpoMail);

          });
        })
        .catch((err) => {
          console.log(err);
          res.status(500).send({ message: "Error al crear usuario: ${err}" });
        });
    });
};

exports.createUser = function (req, res) {
  console.log("intentado crear usuario nuevo para una company");

  console.log(req.body);

  const new_user = new Usuario({
    _id: mongoose.Types.ObjectId(),
    name: req.body.name,
    phone: req.body.phone,
    email: req.body.email,
    role: req.body.role,
    status: "pending",
    company: mongoose.Types.ObjectId(req.body.company),
    password: "EXAMPLE_CREDENTIAL_3ADD284F_NOT_VALID",
    place: req.body.place,
    reset_password_token: services.createTokenReset(req.body.email),
  });
  // console.log(new_user)

  new_user.save((err, user) => {
    if (err) {
      console.log(err);
      res.status(500).send({ message: "Error al crear usuario: ${err}" });
    } else {
      console.log("usuario creado " + new_user.name);
      var cuerpoMail = llenarPlantillaResetPasswordMailForNewUser(user).then(
        (res) => {
          mail.enviarMail(res);
        }
      );
      res.status(200).send({ message: "OK" });
    }
  });
};

exports.updateUser = function (req, res) {
  console.log("intentando actualizar información de usuario");
  const data = req.body.data;
  const userId = req.body.userId;
  const companyId = req.body.companyId;
  let query = { _id: userId, company: companyId };
  //TODO: si el status: "deleted" se tiene que validar que no sea el mismo usuario y que por lo menos exista un administrador
  Usuario.updateOne(query, data, function (err, user) {
    if (err) res.status(500).send({ message: err });
    else {
      console.log("usuario actualizado");
      res.status(200).send({ message: "OK", user: user });
    }
  });
};

exports.deleteAccount = async function (req, res) {
  //TODO: check user has pending tours
  console.log("delete user's data");

  const companyId = req.body.companyId;

  try {
    const areThereToursActive = await checkIfUserHasPendingTours(companyId);

    if (areThereToursActive) {
      return res.status(500).send({ message: "The are active tours pending" });
    }

    const areThereActiveReservations = await checkIfUserHasPendingReservations(
      companyId
    );

    if (areThereActiveReservations) {
      return res
        .status(500)
        .send({ message: "The are active reservations pending" });
    }

    const comments = await Comment.deleteOne({ company: companyId });

    console.log("comments deleted", comments);

    const companyWhoComment = await Comment.updateMany(
      {},
      { $pull: { comment: { company_who_comment: companyId } } }
    );

    console.log("company who comment pulled", companyWhoComment);

    const messages = await Messages.deleteMany({
      $or: [{ receiver: companyId }, { sender: companyId }],
    });

    console.log("messages deleted", messages);

    //const external = await External.deleteMany({
    //"client.company": companyId,
    //});

    //console.log("external booking deleted", external);

    const tours = await Tours.deleteMany({
      id_company: companyId,
    });

    console.log("tours deleted", tours);

    const company = await CompanyModel.deleteOne({
      _id: companyId,
    });

    const user = await Usuario.deleteOne({
      company: companyId,
    });

    console.log("user deleted", user);

    //TODO: delete documents and profile images

    res.status(200).send({ message: "OK" });
  } catch (err) {
    res.status(500).send({ message: err });
    console.log(err);
  }
};

const checkIfUserHasPendingTours = async (companyId) => {
  console.log("companyId", companyId);
  const tours = await Tours.aggregate([
    {
      $set: { dateDeparture: { $toDate: "$date" } },
    },
    {
      $match: {
        id_company: mongoose.Types.ObjectId(companyId),
        dateDeparture: { $gte: new Date() },
        cancelled: false,
      },
    },
  ]);

  return tours.length > 0;
};

const checkIfUserHasPendingReservations = async (companyId) => {
  const result = await Tours.aggregate([
    {
      $facet: {
        totalUnCancelledSeats: [
          {
            $set: { dateDeparture: { $toDate: "$date" } },
          },
          {
            $match: {
              dateDeparture: { $gte: new Date() },
              "seats.booking_tracks.main_passanger":
                mongoose.Types.ObjectId(companyId),
              "seats.booking_tracks.status": { $ne: "cancelled" },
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
            $set: { dateDeparture: { $toDate: "$date" } },
          },
          {
            $match: {
              dateDeparture: { $gte: new Date() },
              "boxes.booking_tracks.main_passanger":
                mongoose.Types.ObjectId(companyId),
              "boxex.booking_tracks.status": { $ne: "cancelled" },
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
            $set: { dateDeparture: { $toDate: "$date" } },
          },
          {
            $match: {
              dateDeparture: { $gte: new Date() },
              "folders.booking_tracks.status": { $ne: "cancelled" },
              "folders.booking_tracks.main_passanger":
                mongoose.Types.ObjectId(companyId),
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
          $arrayElemAt: ["$totalUnCancelledFolders.totalUnCancelledFolders", 0],
        },
        totalUnCancelledBoxes: {
          $arrayElemAt: ["$totalUnCancelledBoxes.totalUnCancelledBoxes", 0],
        },
      },
    },
  ]);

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

  const total =
    totalUnCancelledSeats + totalUnCancelledBoxes + totalUnCancelledFolders;

  return total > 0;
};

exports.logout = async function (req, res) {
  const token = req.params.token ? req.params.token : null;

  const registrationToken = req.params.registrationToken
    ? req.params.registrationToken
    : null;

  var query = { token: token };

  console.log("token", token, "registrationToken", registrationToken);

  if (registrationToken !== null) {
    console.log("pulling registrationToken", registrationToken);
    await Usuario.updateOne(query, {
      $pull: { registrationTokenFCM: registrationToken },
    });
  }

  if (token === null) {
    res.status(200).send();
  }

  Usuario.updateOne(query, { $pull: { token: token } }).exec(function (
    err,
    usr
  ) {
    if (err) {
      console.log("logout token", token);
      res.status(500).send(err);
    } else {
      console.log(usr);
      res.status(200).send();
    }
  });
};

exports.SigUpOrLogin = function (req, res) {
  console.log("consultando correo para " + req.params.email);
  let data = req.body;

  const registrationToken =
    data.registrationToken !== null &&
    data.registrationToken !== undefined &&
    data.registrationToken !== "null"
      ? data.registrationToken
      : null;

  console.log("this is registrationToken", registrationToken);

  var query = { email: data.email };
  let name = uuid.v4() + ".jpg";

  if (data.logo) {
    let namePath = pathImageLogo + name;
    let namePhoto = saveImageToDisk(data.logo.data.url, namePath);
  }

  data.logo = String(name);
  console.log("@@@@@@@ name phto @@@@" + data.logo);

  Usuario.findOne(query, function (err, user) {
    if (err) {
      res.status(500).send(err);
    }
    if (user) {
      let token = services.createToken(user);
      console.log("usuario encontrado, actualizando token");
      Usuario.findOneAndUpdate(query, {
        $push: { token: token, registrationTokenFCM: registrationToken },
      })
        .populate("company", "domain name logo")
        .exec(function (err, usr) {
          if (err) {
            res.status(500).send(err);
          } else {
            res.status(200).send({
              idToken: token,
              localId: usr._id,
              expiresIn: moment().add(dias_expiracion, "days").unix(),
              usrEmail: usr.email,
              role: usr.role,
              domain: usr.company.domain,
              name: usr.company.name,
              logo: name,
            });
          }
        });
    } else {
      console.log("correo no existe, creando usuario");
      let idUser = mongoose.Types.ObjectId();
      let token = services.createToken({ _id: idUser });
      const new_user = new Usuario({
        _id: mongoose.Types.ObjectId(idUser),
        name: data.email,
        email: data.email,
        password: data.token,
        role: "administrator",
        token: token,
        registrationTokenFCM: [registrationToken],
      });
      console.log("creating new user", new_user);
      new_user.save((err, user) => {
        if (err) {
          console.log(err);
          res.status(500).send({ message: "Error al crear usuario: ${err}" });
        } else {
          console.log("usuario creado " + new_user.name);
          createCompanie(new_user, user._id, data).then(function (company) {
            res.status(200).send({
              idToken: token,
              localId: new_user._id,
              expiresIn: moment().add(dias_expiracion, "days").unix(),
              companyId: company._id,
              name: company.name,
              domain: company.domain,
              userEmail: new_user.email,
              logo: name,
              role: new_user.role,
            });
            var cuerpoMail = llenarPlantillaSingUpMail(new_user);
            mail.enviarMail(cuerpoMail);
          });
        }
      });
    }
  });
};

const download = require("image-downloader");

function saveImageToDisk(url, urlWithName) {
  // console.log("intentado guardar foto ", url)
  // var fullUrl = url;
  // var file = fs.createWriteStream(pathImageLogo+nombreAleatorio);
  // var request = https.get(url, function(response) {
  //   response.pipe(file);
  // });
  let options = {
    url: url,
    dest: urlWithName,
    // Where you want to save
  };
  console.log(options);
  download
    .image(options)
    .then(({ filename, image }) => {
      console.log("File saved to", filename);
    })
    .catch((err) => {
      console.error(err);
    });
  return urlWithName;
}

exports.loginFB = function (req, res) {
  console.log("consultando correo para " + req.params.email);
  let data = req.body;
  // console.log(data)
  var query = { email: data.email, status: "enable" };
  Usuario.findOne(query, function (err, user) {
    if (err) {
      res.status(500).send(err);
    }
    if (user) {
      let token = services.createToken(user);
      console.log("usuario encontrado, actualizando token");
      Usuario.findOneAndUpdate(query, { $push: { token: token } })
        .populate("company", "_id domain name logo")
        .exec(function (err, usr) {
          if (err) res.status(500).send(err);
          else
            res.status(200).send({
              idToken: token,
              localId: usr._id,
              expiresIn: moment().add(dias_expiracion, "days").unix(),
              usrEmail: usr.email,
              role: usr.role,
              domain: usr.company.domain,
              name: usr.company.name,
              logo: usr.company.logo,
              company: usr.company._id,
            });
        });
    } else {
      console.log("usuario fb no encotrado");
      res.status(500).send(err);
    }
  });
};

function createCompanie(data, idUser, comp) {
  return new Promise((resolve, reject) => {
    let timezones = {
      default: comp.timezone[comp.timezone.length - 1],
      options: comp.timezone,
    };

    let newCompany = new CompanyModel({
      _id: mongoose.Types.ObjectId(),
      idetification_document: {
        number: comp.idetification_document,
        valid: "initial",
      },
      name: comp.name,
      last_name: comp.last_name,
      gender: comp.gender,
      domain: comp.domain,
      birthday: comp.birthday,
      is_driver: null,
      messages: false,
      country: comp.country,
      timezones: timezones,
      currencies: comp.currencies,
      alt_spellings: comp.altSpellings,
      languages: comp.languages,
      address: "",
      email: { email: data.email, valid: comp.emailVerificated },
      phone: {
        number: comp.telefono.number,
        dialcode: comp.telefono.dialcode,
        country: comp.telefono.country,
        countrycode: comp.telefono.countrycode,
        valid: "initial",
      },
      web: "",
      web_shop: "",
      logo: comp.logo ? comp.logo : "",
      timetables: [
        {
          _id: mongoose.Types.ObjectId(),
          name: "Default",
          active: true,
          date_created: moment().format(),
        },
      ],
      transports: [
        {
          _id: mongoose.Types.ObjectId(),
          number: "Default",
          owner: "Default",
          floor: "1",
          company: comp.name,
          color: "#5151c9",
          type: "car",
          seats: [{ floor: "1", number: "3" }],
        },
      ],
    });

    newCompany.save()
      .then((company) => {
        console.log("Saved companie for new user!! " + company);
        updateUserCompany(idUser, company._id);
        resolve(company);
      })
      .catch((err) => {
        console.log(err);
        reject(err);
      });
  });
}

function updateUserCompany(idUser, idCompany) {
  let query = { _id: idUser };
  let update = { company: idCompany };
  Usuario.findOneAndUpdate(query, update, function (err, user) {
    console.log("Updated company in user");
  });
}

function llenarPlantillaSingUpMail(usr) {
  return {
    destinatario: usr.email,
    //asunto: `Bienvenido a ${config.APP_NAME}`,
    asunto: `Eres un desconocido`,
    html: mensajes.message_welcome(),
  };
}

function llenarPlantillaResetPasswordMail(usr) {
  let enlace = frontend + "/account/reset?token=" + usr.reset_password_token;
  return {
    destinatario: usr.email,
    asunto: "Restablecer contraseña",
    html: mensajes.reset_pass_message(enlace),
  };
}

function llenarPlantillaResetPasswordMailForNewUser(usr) {
  let query = { _id: usr.company };
  return new Promise((resolve, reject) => {
    CompanyModel.findOne(query, function (err, company) {
      if (err) {
        reject();
      } else {
        let enlace =
          frontend +
          "/account/invite?token=" +
          usr.reset_password_token +
          "&domain=" +
          company.domain;
        resolve({
          destinatario: usr.email,
          asunto: `Bienvenido a ${config.APP_NAME}/${company.domain}`,
          html: mensajes.reset_pass_new_user_message(enlace, company.domain),
        });
      }
    });
  });
}

function llenarPlantillaConfirmacionResetPwdMail(usr, isNew) {
  let mensaje = "";
  let enlace = frontend + "/account/login";
  console.log(
    "+++++++++++++++++++++++++++--" +
      (String(isNew) == String("true")) +
      "************************************"
  );
  if (String(isNew) == String("true"))
    mensaje = {
      destinatario: usr.email,
      asunto: "Contraseña establecida correctamente",
      html: mensajes.reset_pass_confirm_message("establecida", enlace),
    };
  else
    mensaje = {
      destinatario: usr.email,
      asunto: "Confirmación de cambio de contraseña",
      html: mensajes.reset_pass_confirm_message("restablecida", enlace),
    };
  return mensaje;
}
