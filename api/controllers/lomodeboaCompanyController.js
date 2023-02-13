"use strict";
var mongoose = require("mongoose");
const moment = require("moment");
const jsnx = require("jsnetworkx");
const config = require("../../config");
let Company = mongoose.model("Companies_");
let CompanySystem = mongoose.model("Companies_");
let Settings = mongoose.model("Settings");
let User = mongoose.model("Users");
var mailService = require("../services/mail");
var mailContent = require("../services/contentMail");
var answerCodes = require("../../config/answer_codes.json");
var documentStatus = require("../../config/documentStatus.json");
var mailCodes = require("../../config/mailnotification_codes.json");
let NotifyUser = require("../controllers/messages/lomodeboaMessagesController.js");
var services = require("../services/");
const { add } = require("mathjs");

let CompanyModel = mongoose.model("Companies_");

////////////Validation eMail - Licence  - User Identification/////////////////////////
exports.emailValidationRequest = function (req, res) {
  console.log("Email evaluation request");
  var data = req.body;
  Company.findOneAndUpdate(
    { _id: data.company },
    { $set: { "email.valid": documentStatus.PENDING } },
    { new: true },
    (err, comp) => {
      if (err) {
        console.log("Error validating Email request: " + err.toString());
        res.send(err);
      } else {
        if (comp != null) {
          console.log("Sending email for validation request");
          let token = services.createTokenEmailValidation({
            email: comp.email.email,
            company: data.company,
          });
          let urlReq = config.URL_VAL_EMAIL;
          urlReq += "?token=" + token;
          var cuerpoMail = {
            destinatario: comp.email.email,
            asunto: mailCodes["EMAIL_VAL_REQUEST"].subject,
            html: mailContent.emailValReq(comp.name, urlReq),
          };
          mailService.enviarMail(cuerpoMail);
          console.log(answerCodes.OK.message);
          res.status(200).send({
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
          });
        } else {
          console.log(answerCodes.COMPANY_NOT_FOUND.message);
          res.status(500).send({
            code: answerCodes.COMPANY_NOT_FOUND.code,
            message: answerCodes.COMPANY_NOT_FOUND.message,
          });
        }
      }
    }
  );
};

exports.changeModalUser = function (req, res) {
  let idCompany = req.body.idCompany;
  const isDriver = req.body.isDriver ? req.body.isDriver : false;

  console.log("wft", req.body);

  if (!idCompany) {
    res.status(500).send({ message: "Error updating company no idCompany" });
    return;
  }

  Company.updateOne(
    { _id: idCompany },
    { $set: { is_driver: isDriver } },
    (err, comp) => {
      if (err) {
        console.log("Error updating modal user: " + err.toString());
        res.send(err);
      } else {
        console.log("modal user upated");
        res.status(200).send({
          code: answerCodes.OK.code,
          message: answerCodes.OK.message,
          data: { is_driver: isDriver },
        });
      }
    }
  );
};

exports.phoneManualValidationRequest = function (req, res) {
  console.log("Phone manual evaluation request");
  var data = req.body;
  Company.findOneAndUpdate(
    { _id: data.company },
    { $set: { "phone.valid": documentStatus.PENDING } },
    { new: true },
    (err, comp) => {
      if (err) {
        console.log("Error validating phone manual request: " + err.toString());
        res.send(err);
      } else {
        if (comp != null) {
          console.log("Sending email to admin for validation request");
          let token = services.createTokenPhoneManualValidation({
            email: comp.email.email,
            company: data.company,
          });
          let urlReq = config.URL_VAL_MANUAL_PHONE;
          let phone = comp.phone.number.toString();
          phone = comp.phone.dialcode + phone.replace(/ /g, "").substring(1);
          urlReq += "?token=" + token;
          let text = `Para%20validar%20tu%20tel%C3%A9fono%20da%20click%20en%20el%20siguiente%20enlace.%20Algunos%20tel%C3%A9fonos%20bloquean%20los%20enlances%20de%20n%C3%BAmeros%20no%20registrados%2C%20para%20solucionarlo%20reg%C3%ADstralo%20y%20el%20enlace%20se%20activar%C3%A1%20${urlReq}`;
          const whatsappDeepLink = `https://api.whatsapp.com/send?phone=${phone}&text=${text}`;
          var cuerpoMail = {
            destinatario: config.VALIDATION_EMAIL,
            asunto: mailCodes["PHONE_MANUAL_VAL_REQUEST"].subject + phone,
            html: mailContent.phoneManualValReq(whatsappDeepLink),
          };
          mailService.enviarMail(cuerpoMail);
          console.log(answerCodes.OK.message);
          res.status(200).send({
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
          });
        } else {
          console.log(answerCodes.COMPANY_NOT_FOUND.message);
          res.status(500).send({
            code: answerCodes.COMPANY_NOT_FOUND.code,
            message: answerCodes.COMPANY_NOT_FOUND.message,
          });
        }
      }
    }
  );
};

exports.phoneManualValidation = function (req, res) {
  console.log("Validating phone");
  var valRes = services.verificarTokenEmail(req.query.token);
  if (valRes.respuesta) {
    var data = valRes.sub;
    Company.findOneAndUpdate(
      { _id: data.company },
      { $set: { "phone.valid": documentStatus.VALID } },
      { new: true },
      (err, comp) => {
        if (err) {
          console.log("Error updating company: " + err.toString());
          res.send(err);
        } else {
          console.log(answerCodes.PHONE_MANUAL_VAL_SUCCESS.subject);
          var urlCertifications =
            config.URL + comp.domain + "/admin/settings/certifications";
          res.setHeader("Content-Type", "text/html");
          res.send(
            mailContent.validationResult(
              mailCodes["PHONE_MANUAL_VAL_SUCCESS"].message,
              urlCertifications,
              config.APP_NAME
            )
          );
        }
      }
    );
  } else {
    console.log(answerCodes.PHONE_MANUAL_VAL_FAIL.message);
    res.setHeader("Content-Type", "text/html");
    res.send(
      mailContent.validationResult(
        mailCodes["PHONE_MANUAL_VAL_FAIL"].message,
        config.URL,
        config.APP_NAME
      )
    );
  }
};

exports.emailValidation = function (req, res) {
  console.log("Validating email");
  var valRes = services.verificarTokenEmail(req.query.token);
  if (valRes.respuesta) {
    var data = valRes.sub;
    Company.findOneAndUpdate(
      { _id: data.company },
      { $set: { "email.valid": documentStatus.VALID } },
      { new: true },
      (err, comp) => {
        if (err) {
          console.log("Error updating company: " + err.toString());
          res.send(err);
        } else {
          User.findOneAndUpdate(
            { company: data.company },
            { $set: { valid_email: true } },
            (err, user) => {
              if (err) {
                console.log(
                  "Email validation error updating user: " + err.toString()
                );
                res.send(err);
              } else {
                console.log(answerCodes.EMAIL_VAL_SUCCESS.subject);
                var urlCertifications =
                  config.URL + comp.domain + "/admin/settings/certifications";
                res.setHeader("Content-Type", "text/html");
                res.send(
                  mailContent.validationResult(
                    mailCodes["EMAIL_VAL_SUCCESS"].message,
                    urlCertifications,
                    config.APP_NAME
                  )
                );
              }
            }
          );
        }
      }
    );
  } else {
    console.log(answerCodes.EMAIL_VAL_FAIL.message);
    var urlCertifications = config.URL + "nobody/admin/settings/certifications";
    res.setHeader("Content-Type", "text/html");
    res.send(
      mailContent.validationResult(
        mailCodes["EMAIL_VAL_FAIL"].message,
        urlCertifications,
        config.APP_NAME
      )
    );
  }
};

exports.licenseValidationRequest = function (req, res) {
  console.log("License evaluation request");
  var data = req.body;
  Company.findOneAndUpdate(
    { _id: data.company },
    { $set: { "driving_license.valid": documentStatus.PENDING } },
    { new: true },
    (err, comp) => {
      if (err) {
        console.log("Error: " + err.toString());
        res.send(err);
      } else {
        if (comp != null) {
          console.log("Sending email for license validation request");
          let tokenAccepting = services.createTokenDocumentsValidation({
            email: comp.email.email,
            company: data.company,
            accepted: true,
          });
          let tokenRejecting = services.createTokenDocumentsValidation({
            email: comp.email.email,
            company: data.company,
            accepted: false,
          });
          let urlAccepting =
            config.URL_VAL_LICENSE + "?token=" + tokenAccepting;
          let urlRejecting =
            config.URL_VAL_LICENSE + "?token=" + tokenRejecting;
          let urlProfile =
            comp.logo == null || comp.logo == ""
              ? config.URL_IMAGES + "default_company.png"
              : config.URL_IMAGES + comp.logo;
          console.log("urlProfile", urlProfile);
          let urlDocument = config.URL_IMAGES + comp.driving_license.file_name;
          var cuerpoMail = {
            destinatario: config.VALIDATION_EMAIL,
            asunto:
              mailCodes["LICENSE_VAL_REQUEST"].subject +
              " " +
              comp.idetification_document.number,
            html: mailContent.documentsValReq(
              comp.name,
              comp.name + " " + comp.last_name,
              comp.idetification_document.number,
              comp.phone.number,
              comp.email.email,
              comp.birthday,
              urlProfile,
              urlDocument,
              urlRejecting,
              urlAccepting
            ),
          };
          mailService.enviarMail(cuerpoMail);
          console.log(answerCodes.OK.message);
          res.status(200).send({
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
          });
        } else {
          console.log(answerCodes.COMPANY_NOT_FOUND.message);
          res.status(500).send({
            code: answerCodes.COMPANY_NOT_FOUND.code,
            message: answerCodes.COMPANY_NOT_FOUND.message,
          });
        }
      }
    }
  );
};

exports.licenseValidation = function (req, res) {
  console.log("Validating license");
  var valRes = services.verificarTokenDocuments(req.query.token);
  if (valRes.respuesta) {
    var data = valRes.sub;
    var valid =
      data.accepted == true ? documentStatus.VALID : documentStatus.REJECTED;
    Company.findOneAndUpdate(
      { _id: data.company },
      { $set: { "driving_license.valid": valid } },
      (err, comp) => {
        if (err) {
          console.log("Error updating company: " + err.toString());
          res.send(err);
        } else {
          var msg =
            data.accepted == true
              ? mailCodes["LICENSE_VAL_SUCCESS"].message
              : mailCodes["LICENSE_VAL_REJECT"].message;
          var typeMsg =
            data.accepted == true
              ? "LICENSE_VAL_SUCCESS"
              : "LICENSE_VAL_REJECT";
          /////////////Notification/////////
          Settings.findOne({ name: "id_app" }, function (err, settings) {
            if (err) {
              console.log(
                "ERR: License validation new notification: " + err.toString()
              );
            } else {
              if (settings != null) {
                CompanySystem.findOne(
                  { _id: settings.value },
                  function (errSys, compSys) {
                    if (errSys) {
                      console.log(
                        "ERR: License validation new notification: " +
                          errSys.toString()
                      );
                    } else {
                      if (compSys != null) {
                        var obs =
                          req.query.observacion == "" ||
                          req.query.observacion == " " ||
                          req.query.observacion == null
                            ? "Ninguna"
                            : req.query.observacion;
                        var setNotification = {
                          sender: compSys._id,
                          senderName: compSys.name,
                          receiver: data.company,
                          idTour: "",
                          departure: moment().format("HH:mm"),
                          dateTour: moment().add(7, "days").format(),
                          idTrack: "",
                          origin: "",
                          arrival: "",
                          zoneName: "America/Guayaquil",
                          typeMessage: typeMsg,
                          idBooking: "",
                          observacion: obs,
                        };
                        NotifyUser.newNotificationFunction(setNotification);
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
          //////////////////////////////////
          console.log(msg);
          var url = config.URL + comp.domain + "/admin/settings/certifications";
          res.setHeader("Content-Type", "text/html");
          res.send(mailContent.validationResultForDocuments(msg));
        }
      }
    );
  } else {
    console.log(answerCodes.LICENSE_VAL_FAIL.message);
    res.setHeader("Content-Type", "text/html");
    res.send(
      mailContent.validationResultForDocuments(
        mailCodes["LICENSE_VAL_FAIL"].message
      )
    );
  }
};

exports.identificationValidationRequest = function (req, res) {
  console.log("User identification evaluation request");
  var data = req.body;
  Company.findOneAndUpdate(
    { _id: data.company },
    { $set: { "idetification_document.valid": documentStatus.PENDING } },
    { new: true },
    (err, comp) => {
      if (err) {
        console.log("Error: " + err.toString());
        res.send(err);
      } else {
        if (comp != null) {
          console.log(
            "Sending email for user identification validation request"
          );
          let tokenAccepting = services.createTokenDocumentsValidation({
            email: comp.email.email,
            company: data.company,
            accepted: true,
          });
          let tokenRejecting = services.createTokenDocumentsValidation({
            email: comp.email.email,
            company: data.company,
            accepted: false,
          });
          let urlAccepting =
            config.URL_VAL_IDENTIFICATION + "?token=" + tokenAccepting;
          let urlRejecting =
            config.URL_VAL_IDENTIFICATION + "?token=" + tokenRejecting;
          let urlProfile =
            comp.logo == null || comp.logo == ""
              ? config.URL_IMAGES + "default_company.png"
              : config.URL_IMAGES + comp.logo;
          let urlDocument =
            config.URL_IMAGES + comp.idetification_document.file_name;
          var cuerpoMail = {
            destinatario: config.VALIDATION_EMAIL,
            asunto:
              mailCodes["ID_VAL_REQUEST"].subject +
              " " +
              comp.idetification_document.number,
            html: mailContent.documentsValReq(
              comp.name,
              comp.name + " " + comp.last_name,
              comp.idetification_document.number,
              comp.phone.number,
              comp.email.email,
              comp.birthday,
              urlProfile,
              urlDocument,
              urlRejecting,
              urlAccepting
            ),
          };
          mailService.enviarMail(cuerpoMail);
          console.log(answerCodes.OK.message);
          res.status(200).send({
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
          });
        } else {
          console.log(answerCodes.COMPANY_NOT_FOUND.message);
          res.status(500).send({
            code: answerCodes.COMPANY_NOT_FOUND.code,
            message: answerCodes.COMPANY_NOT_FOUND.message,
          });
        }
      }
    }
  );
};

exports.identificationValidation = function (req, res) {
  console.log("Validating user identification");
  var valRes = services.verificarTokenDocuments(req.query.token);
  if (valRes.respuesta) {
    var data = valRes.sub;
    var valid =
      data.accepted == true ? documentStatus.VALID : documentStatus.REJECTED;
    Company.findOneAndUpdate(
      { _id: data.company },
      { $set: { "idetification_document.valid": valid } },
      (err, comp) => {
        if (err) {
          console.log("Error updating company: " + err.toString());
          res.send(err);
        } else {
          var msg =
            data.accepted == true
              ? mailCodes["ID_VAL_SUCCESS"].message
              : mailCodes["ID_VAL_REJECT"].message;
          var typeMsg =
            data.accepted == true ? "ID_VAL_SUCCESS" : "ID_VAL_REJECT";
          /////////////Notification/////////
          Settings.findOne({ name: "id_app" }, function (err, settings) {
            if (err) {
              console.log(
                "ERR: Identification validation new notification: " +
                  err.toString()
              );
            } else {
              if (settings != null) {
                CompanySystem.findOne(
                  { _id: settings.value },
                  function (errSys, compSys) {
                    if (errSys) {
                      console.log(
                        "ERR: Identification validation new notification: " +
                          errSys.toString()
                      );
                    } else {
                      if (compSys != null) {
                        var obs =
                          req.query.observacion == "" ||
                          req.query.observacion == " " ||
                          req.query.observacion == null
                            ? "Ninguna"
                            : req.query.observacion;
                        var setNotification = {
                          sender: compSys._id,
                          senderName: compSys.name,
                          receiver: data.company,
                          idTour: "",
                          departure: moment().format("HH:mm"),
                          dateTour: moment().add(7, "days").format(),
                          idTrack: "",
                          origin: "",
                          arrival: "",
                          zoneName: "America/Guayaquil",
                          typeMessage: typeMsg,
                          idBooking: "",
                          observacion: obs,
                        };
                        NotifyUser.newNotificationFunction(setNotification);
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
          //////////////////////////////////
          console.log(msg);
          var url = config.URL + comp.domain + "/admin/settings/certifications";
          res.setHeader("Content-Type", "text/html");
          res.send(mailContent.validationResultForDocuments(msg));
        }
      }
    );
  } else {
    console.log(answerCodes.ID_VAL_FAIL.message);
    res.setHeader("Content-Type", "text/html");
    res.send(
      mailContent.validationResultForDocuments(mailCodes["ID_VAL_FAIL"].message)
    );
  }
};

////////////////////////////////////////////////////

exports.list_all_companies = function (req, res) {
  console.log("Intentando recuperar empresas");
  Companie.find({}, function (err, companie) {
    if (err) res.send(err);
    res.json(companie);
  });
};

exports.list_companies_for_trayecto2 = function (req, res) {
  var resultado_horarios = [];
  console.log("Intentando recuperar empresas por trayecto");

  Companie.find(
    {
      $and: [
        { "trayecto.ciudad_origen": "Cuenca" },
        { "trayecto.ciudad_destino": "Loja" },
      ],
    },
    function (err, companie) {
      if (err) res.send(err);

      var len = companie.length;
      var counter = 0;

      var data = companie.toJSON(); //turns it into JSON YAY!

      /*_.each(data.trayecto, function(sq){
        Question.findById(sq.question, function(err, q){
            sq.question = q;

            if(++counter == len) {
                res.send(data);
            }
        });
    });    */

      for (var i = 0; i < data.length; i++) {
        var num = objLength(data[i].trayecto[0]);
        console.log(num);
        for (var j = 0; j < data[i].trayecto.length; j++) {
          for (var k = 0; k < data[i].trayecto[j].horario.length; k++) {
            console.log(data[i].trayecto[j].horario[k]);
          }
        }
      }

      res.json(companie);
    }
  );
};

exports.list_companies_for_trayecto = function (req, res) {
  var peticion_lorigen = req.params.lugar_salida;
  var peticion_ldestino = req.params.lugar_destino;

  var resultado_horarios = [];
  console.log("Intentando recuperar empresas por trayecto");

  Companie.find({
    $and: [
      { "trayecto.ciudad_origen": peticion_lorigen },
      { "trayecto.ciudad_destino": peticion_ldestino },
    ],
  })
    .lean()
    .exec(function (err, data) {
      if (err) res.send(err);

      var len = data.length;
      console.log("Numero de empresas resultado :" + len);
      var resultado = [];

      for (var i = 0; i < data.length; i++) {
        for (var j = 0; j < data[i].trayecto.length; j++) {
          for (var k = 0; k < data[i].trayecto[j].horario.length; k++) {
            if (
              data[i].trayecto[j].ciudad_origen === peticion_lorigen &&
              data[i].trayecto[j].ciudad_destino === peticion_ldestino
            ) {
              var duracion = moment(
                data[i].trayecto[j].duracion,
                "HH:mm"
              ).format("HH:mm");
              var duracion_horas = moment.duration(duracion);
              var time_salida = moment(
                data[i].trayecto[j].horario[k].hora_salida,
                "HH:mm"
              ).format("HH:mm");
              var time_llegada = moment(time_salida, "HH:mm")
                .add(duracion_horas)
                .format("HH:mm");

              var new_horario = {
                id: data[i]._id,
                cooperativa: data[i].cooperativa,
                logo: data[i].logo,
                ciudad_origen: data[i].trayecto[j].ciudad_origen,
                pais_origen: data[i].trayecto[j].pais_origen,
                lugar_origen: data[i].trayecto[j].lugar_origen,
                ciudad_destino: data[i].trayecto[j].ciudad_destino,
                lugar_destino: data[i].trayecto[j].lugar_destino,
                pais_destino: data[i].trayecto[j].pais_destino,
                tipo: data[i].tipo,
                hora_salida: time_salida,
                hora_llegada: time_llegada,
                precio: data[i].trayecto[j].horario[k].precio,
                dias: data[i].trayecto[j].horario[k].dias,
                duracion: duracion + " h",
                isreserva: data[i].trayecto[j].horario[k].isreserva,
                id_horario: data[i].trayecto[j].horario[k]._id,
                cambios: "Directo",
              };
              resultado.push(new_horario);
            }
          }
        }
      }
      rutaMasCorta(peticion_lorigen, peticion_ldestino);
      var resultado_ordenado = sortByKey(resultado, "hora_salida");
      res.send(resultado_ordenado);
    });
};

exports.find_company = function (req, res) {
  let idCompany = req.params.idCompany;

  let filter = { _id: idCompany };

  CompanyModel.findOne(filter, function (err, company) {
    if (err) res.status(500).send({ message: err });
    else res.status(200).send(company);
  });
};

function sortByKey(array, key) {
  return array.sort(function (a, b) {
    var x = a[key];
    var y = b[key];
    return x < y ? -1 : x > y ? 1 : 0;
  });
}

Place = mongoose.model("Places");

function rutaMasCorta(origen, destino) {
  var penalizacionCambio = 1.0;
  var lugares = [];
  var trayectos = [];
  var tiempo, edge;
  var horas;
  Place.find({}, function (err, place) {
    if (err) console.log("Error al recuperar lugares");
    place.forEach(function (p) {
      lugares.push(p.lugar);
    });
    Companie.find({})
      .lean()
      .exec(function (err, companie) {
        if (err) console.log("Error al recuperar compnias");

        companie.forEach(function (c) {
          c.trayecto.forEach(function (t) {
            if (horas) horas = moment.duration(t.duracion).asHours();
            else horas = 20.0;

            tiempo = horas == 0 ? 20.0 : horas + penalizacionCambio;
            console.log(tiempo);

            edge = [t.ciudad_origen, t.ciudad_destino, { weight: tiempo }];
            trayectos.push(edge);
          });
        });

        var G = new jsnx.Graph();
        G.addNodesFrom(lugares);
        G.addEdgesFrom(trayectos);
        G.removeEdge(origen, destino);

        //var path  = jsnx.shortestPath(G, {source: origen, target: destino, weight: 'weight'});
        var path = jsnx.shortestPath(G, { source: origen, target: destino });

        console.log(path);
        //console.log(trayectos)
      });
  });
}
