"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment-timezone");

let Company = mongoose.model("Companies_");
let CompanyMailing = mongoose.model("Companies_");
let Messages = mongoose.model("Messages");
let MessagesList = mongoose.model("Messages");
let Tours = mongoose.model("Tours");
let External = mongoose.model("External_Booking");
var answerCodes = require("../../../config/answer_codes.json");
var mailCodes = require("../../../config/mailnotification_codes.json");
var mailService = require("../../services/mail");
var mailContent = require("../../services/contentMail");
const config = require("../../../config");
const { anySeries } = require("async");
const { response, query } = require("express");
const { number } = require("mathjs");
const lomodeboaSubscribeController = require("../admin/lomodeboaSubscribeController");
////////////NOTIFICATIONS///////////////////

exports.newNotification = function (req, res) {
  newNotificationFunction(req.body).then(function (result) {
    res
      .status(result.status)
      .send({ code: result.code, message: result.message });
  });
};

///////////////CHATS///////////////////

exports.newChat = function (req, res) {
  console.log("create new chat");
  var data = req.body;
  let nowDate = moment().tz(data.zoneName).format();

  Company.updateOne(
    { _id: data.receiver },
    { messages: true },
    (err, compan) => {
      if (err) {
        console.log(
          "Error: " + answerCodes.COMPANY_UP_ERROR.message + err.toString()
        );
        res.send(err);
      }
    }
  );

  const newMessange = new Messages({
    _id: mongoose.Types.ObjectId(),
    sender: data.sender,
    receiver: data.receiver,
    type: "chat",
    subtype: "CHAT_MESSAGE",
    tour: {
      id: data.idTour,
      timezone: { zoneName: data.zoneName },
      departure: data.departure,
      date: data.dateTour,
      track: { id: data.idTrack, origin: data.origin, arrival: data.arrival },
    },
    date_created: nowDate.toString(),
    status: "unread",
    content: [
      {
        id: mongoose.Types.ObjectId(),
        title: data.senderName,
        body: data.message,
        date: nowDate.toString(),
        sender: data.sender,
        receiver: data.receiver,
      },
    ],
  });

  newMessange
    .save()
    .then((mssg) => {
      ///////Sending Email/////////////
      Company.findOne({ _id: data.receiver }).exec((err, comp) => {
        if (err) {
          console.log("Error: " + err.toString());
          //res.send(err);
        } else {
          console.log("Sending email new Chat Notification");
          //var cuerpoMail = fillMail(comp, data.typeMessage, 'http://kombicar.com');
          //mailService.enviarMail(cuerpoMail);
          notificationMail(newMessange, comp);
        }
      });

      console.log("RESPUESTA: " + answerCodes.OK.message);

      res
        .status(200)
        .send({ code: answerCodes.OK.code, message: answerCodes.OK.message });
    })
    .catch((err) => {
      console.log(err);
      res.status(500).send({
        code: answerCodes.MESSAGE_ERROR.code,
        message: answerCodes.MESSAGE_ERROR.message + "${err}",
      });
    });
};

exports.updateChat = function (req, res) {
  console.log("Updating Chat");
  var data = req.body;
  let nowDate = moment().tz(data.zoneName).format();
  //sets company messages true
  console.log("update message en company " + data.receiver);
  Company.updateOne(
    { _id: data.receiver },
    { messages: true },
    (err, compan) => {
      if (err) {
        console.log(
          "Error: " + answerCodes.COMPANY_UP_ERROR.message + err.toString()
        );
        res.send(err);
      } else {
        if (compan) {
          console.log("company encontrado");
          console.log(compan);
        } else {
          console.log("company no encontrado");
        }
      }
    }
  );
  const objChat = {
    id: mongoose.Types.ObjectId(),
    title: data.senderName,
    body: data.message,
    date: nowDate.toString(),
    sender: data.sender,
    receiver: data.receiver,
  };
  Messages.findOneAndUpdate(
    { _id: data.id },
    { $push: { content: objChat }, $set: { status: "unread" } },
    { new: true }
  ).exec(function (err, result) {
    if (err) {
      console.log("Error: " + err.toString());
      res.send(err);
    } else {
      ///////Sending Email/////////////
      Company.findOne({ _id: data.receiver }, (err, comp) => {
        if (err) {
          console.log("Error: " + err.toString());
          //res.send(err);
        } else {
          console.log("Sending email new/update Chat Notification");
          //var cuerpoMail = fillMail(comp, data.typeMessage, 'http://kombicar.com');
          //mailService.enviarMail(cuerpoMail);
          if (result.content.length == 1) {
            notificationMail(result, comp);
          } else if (result.content.length > 1) {
            //length -2 because result has the last message
            var currDate = moment(
              result.content[result.content.length - 2].date
            );
            var endDate = moment();
            var duration = moment.duration(endDate.diff(currDate));
            var minutes = duration.asMinutes();
            //Uncomment if you dont want ti notify all the time
            //if (minutes >= config.MINUTES_TO_NOTIFY_CHAT) notificationMail(result, comp);
            notificationMail(result, comp);
          }
        }
      });
      console.log(answerCodes.OK.message);
      res
        .status(200)
        .send({ code: answerCodes.OK.code, message: answerCodes.OK.message });
    }
  });
};

exports.writeTo = function (req, res) {
  console.log("Creating new Chat");
  var data = req.body;
  let nowDate = moment().tz(data.zoneName).format();
  Messages.findOne({
    type: "chat",
    sender: data.sender,
    receiver: data.receiver,
    "tour.id": data.idTour,
  }).exec(function (err, result) {
    if (err) {
      console.log("Error: " + err.toString());
      res.send(err);
    } else {
      if (result) {
        console.log("Mensaje encontrado... devolviendo");
        console.log(answerCodes.OK.message);
        res.status(200).send({
          code: answerCodes.OK.code,
          message: answerCodes.OK.message,
          data: result,
        });
      } else {
        console.log("Mensaje no encontrado ready to create");
        const newMessange = new Messages({
          _id: mongoose.Types.ObjectId(),
          sender: data.sender,
          receiver: data.receiver,
          type: "chat",
          subtype: "CHAT_MESSAGE",
          tour: {
            id: data.idTour,
            timezone: { zoneName: data.zoneName },
            departure: data.departure,
            date: data.dateTour,
            track: {
              id: data.idTrack,
              origin: data.origin,
              arrival: data.arrival,
            },
          },
          date_created: nowDate.toString(),
          status: "initial",
          content: [],
        });
        newMessange.save((err, messa) => {
          if (err) {
            console.log(err);
            res.status(500).send({
              code: answerCodes.MESSAGE_ERROR.code,
              message: answerCodes.MESSAGE_ERROR.message + "${err}",
            });
          } else {
            console.log("RESPUESTA: " + answerCodes.OK.message);
            res.status(200).send({
              code: answerCodes.OK.code,
              message: answerCodes.OK.message,
              data: messa,
            });
          }
        });
      }
    }
  });
};

///////CHATS AND NOTIFICATIONS
exports.setMessageAsRead = function (req, res) {
  console.log("Setting Message as Read");
  var data = req.body;

  Messages.updateOne({ _id: data.id }, { status: "read" }, (err, compan) => {
    if (err) {
      console.log(
        "Error: " + answerCodes.MESSAGE_UP_ERROR.message + err.toString()
      );
      res.send(err);
    } else {
      console.log(answerCodes.OK.message);
      res
        .status(200)
        .send({ code: answerCodes.OK.code, message: answerCodes.OK.message });
    }
  });
};

exports.getMessagesByUser = function (req, res) {
  console.log("Getting Messages by User");
  var data = req.body;
  console.log(data);
  //amount types: 'all', 'allHistory', 'unread', 'unreadHistory'

  Messages.find(createBasicQuery(data))
    .populate("sender", "name logo")
    .populate("receiver", "name logo")
    .exec(function (err, result) {
      if (err) {
        console.log("Error: " + err.toString());
        res.send(err);
      } else {
        //console.log("Reees", result)
        if (result.length > 0) {
          console.log("RESULT length", result.length);
          if (data.amount == "allHistory" || data.amount == "unreadHistory") {
            console.log(answerCodes.OK.message);
            res.status(200).send({
              code: answerCodes.OK.code,
              message: answerCodes.OK.message,
              data: result,
            });
          } else if (data.amount == "all" || data.amount == "unread") {
            console.log("Filtrado con caducidad");
            var resFilter = [];
            var upNeeded = true;
            for (var i = 0; i < result.length; i++) {
              //console.log('dateADD: ' + moment(result[i].tour.date).add(config.DAYS_EVALUATION_LIFETIME,'days').format() + ' Current: ' + moment().tz(result[i].tour.timezone.zoneName).format());
              //console.log('IF: ' + moment(result[i].tour.date).add(config.DAYS_EVALUATION_LIFETIME,'days').format() > moment().tz(result[i].tour.timezone.zoneName).format());
              if (
                ((result[i].subtype == "EVAL_REQ_DRIVER" ||
                  result[i].subtype == "EVAL_REQ_CLIENT") &&
                  moment(result[i].tour.date)
                    .add(config.DAYS_EVALUATION_LIFETIME, "days")
                    .format() >
                    moment().tz(result[i].tour.timezone.zoneName).format()) ||
                (result[i].subtype != "EVAL_REQ_DRIVER" &&
                  result[i].subtype != "EVAL_REQ_CLIENT" &&
                  moment(result[i].tour.date).format() >
                    moment().tz(result[i].tour.timezone.zoneName).format())
              ) {
                resFilter.push(result[i]);

                let lastChatIsMine = false;

                if (
                  result[i].status === "unread" &&
                  result[i].type === "chat"
                ) {
                  const lastLine =
                    result[i].content[result[i].content.length - 1];
                  lastChatIsMine =
                    String(lastLine.sender) === String(data.receiver);
                  console.log(lastLine.sender, data.receiver);
                  //console.log("------", lastChatIsMine);
                }

                if (result[i].status == "unread" && !lastChatIsMine)
                  upNeeded = false;
              }
            }
          }

          console.log("===========>", resFilter);

          console.log("-------- upNeeded", upNeeded);

          if (resFilter && resFilter.length > 0) {
            if (upNeeded) {
              Company.updateOne(
                { _id: data.receiver },
                { messages: false },
                (errCom, compan) => {
                  if (errCom) {
                    console.log(
                      "Error: " +
                        answerCodes.COMPANY_UP_ERROR.message +
                        errCom.toString()
                    );
                    res.send(errCom);
                  }
                }
              );
            }
            console.log(answerCodes.OK.message);
            res.status(200).send({
              code: answerCodes.OK.code,
              message: answerCodes.OK.message,
              data: resFilter,
            });
          } else {
            /////sets messages false in case archived notifications are unread////////////
            Company.updateOne(
              { _id: data.receiver },
              { messages: false },
              (errCom, compan) => {
                if (errCom) {
                  console.log(
                    "Error: " +
                      answerCodes.COMPANY_UP_ERROR.message +
                      errCom.toString()
                  );
                  res.send(errCom);
                }
              }
            );
            console.log(answerCodes.NO_NOTIFICATIONS.message);
            res.status(500).send({
              code: answerCodes.NO_NOTIFICATIONS.code,
              message: answerCodes.NO_NOTIFICATIONS.message,
            });
          }
        } else {
          console.log(answerCodes.NO_NOTIFICATIONS.message);
          res.status(500).send({
            code: answerCodes.NO_NOTIFICATIONS.code,
            message: answerCodes.NO_NOTIFICATIONS.message,
          });
        }
      }
    });
};

exports.checkExistUnReadMessages = function (req, res) {
  console.log("Checking if existr unread messages by User");
  var data = req.body;

  Messages.find(createBasicQuery(data))
    .populate("sender", "name logo")
    .populate("receiver", "name logo")
    .exec(function (err, result) {
      if (err) {
        console.log("Error: " + err.toString());
        res.send(err);
      } else {
        if (result.length > 0) {
          console.log("RESULT length " + result.length);
          if (data.amount == "allHistory" || data.amount == "unreadHistory") {
            console.log(answerCodes.OK.message);
            res.status(200).send({
              code: answerCodes.OK.code,
              message: answerCodes.OK.message,
              data: { messages: true },
            });
          } else if (data.amount == "all" || data.amount == "unread") {
            console.log("Filtrado con caducidad", result.length);
            var resFilter = [];
            var upNeeded = true;
            for (var i = 0; i < result.length; i++) {
              //console.log('dateADD: ' + moment(result[i].tour.date).add(config.DAYS_EVALUATION_LIFETIME,'days').format() + ' Current: ' + moment().tz(result[i].tour.timezone.zoneName).format());
              //console.log('IF: ' + moment(result[i].tour.date).add(config.DAYS_EVALUATION_LIFETIME,'days').format() > moment().tz(result[i].tour.timezone.zoneName).format());
              if (
                ((result[i].subtype == "EVAL_REQ_DRIVER" ||
                  result[i].subtype == "EVAL_REQ_CLIENT") &&
                  moment(result[i].tour.date)
                    .add(config.DAYS_EVALUATION_LIFETIME, "days")
                    .format() >
                    moment().tz(result[i].tour.timezone.zoneName).format()) ||
                (result[i].subtype != "EVAL_REQ_DRIVER" &&
                  result[i].subtype != "EVAL_REQ_CLIENT" &&
                  moment(result[i].tour.date).format() >
                    moment().tz(result[i].tour.timezone.zoneName).format())
              ) {
                resFilter.push(result[i]);
                if (result[i].status == "unread") upNeeded = false;
              }
            }
          }
          if (resFilter && resFilter.length > 0) {
            if (upNeeded) {
              Company.updateOne(
                { _id: data.receiver },
                { messages: false },
                (errCom, compan) => {
                  if (errCom) {
                    console.log(
                      "Error: " +
                        answerCodes.COMPANY_UP_ERROR.message +
                        errCom.toString()
                    );
                    res.send(errCom);
                  }
                }
              );

              res.status(200).send({
                code: answerCodes.OK.code,
                message: answerCodes.OK.message,
                data: { messages: false },
              });
            }
            console.log(answerCodes.OK.message);
            res.status(200).send({
              code: answerCodes.OK.code,
              message: answerCodes.OK.message,
              data: { messages: true },
            });
          } else {
            /////sets messages false in case archived notifications are unread////////////
            console.log("---------------");

            Company.updateOne(
              { _id: data.receiver },
              { messages: false },
              (errCom, compan) => {
                if (errCom) {
                  console.log(
                    "Error: " +
                      answerCodes.COMPANY_UP_ERROR.message +
                      errCom.toString()
                  );
                  //res.send(errCom);
                }

                //res.status(200).send({
                //code: answerCodes.OK.code,
                //message: answerCodes.OK.message,
                //data: { messages: false },
                //});
              }
            );
            console.log(answerCodes.NO_NOTIFICATIONS.message);
            res.status(200).send({
              code: answerCodes.NO_NOTIFICATIONS.code,
              message: answerCodes.NO_NOTIFICATIONS.message,
              data: { messages: false },
            });
          }
        } else {
          console.log(answerCodes.NO_NOTIFICATIONS.message);
          res.status(200).send({
            code: answerCodes.NO_NOTIFICATIONS.code,
            message: answerCodes.NO_NOTIFICATIONS.message,
            data: { messages: false },
          });
        }
      }
    });
};

exports.getMessageById = function (req, res) {
  console.log("Getting Message by Id of notification");
  var data = req.body;

  Messages.findOne({ _id: data.id })
    .populate("sender", "name logo")
    .populate("content.sender", "name logo")
    .exec(function (err, result) {
      if (err) {
        console.log("Error: " + err.toString());
        res.send(err);
      } else {
        if (result) {
          let index =
            result.content.length == 0 ? 0 : result.content.length - 1;
          console.log("=================================");
          console.log("Index: " + index);
          // validacion en caso de content initial chat
          if (index >= 0 && result.status != "initial") {
            //if (index >= 0 && result.content.length > 0) {
            if (result.content[index].receiver == data.idUsuario) {
              ////// Automatically sets it as read if isUser is receiver inside content
              Messages.updateOne(
                { _id: data.id },
                { status: "read" },
                (err, compan) => {
                  if (err) {
                    console.log(
                      "Error: " +
                        answerCodes.MESSAGE_UP_ERROR.message +
                        err.toString()
                    );
                    res.send(err);
                  } else {
                    ///// Validates and Update COMPANY if unread messages
                    console.log("Validating unread messages number");
                    MessagesList.find(
                      {
                        $and: [
                          { status: "unread" },
                          {
                            $or: [
                              { receiver: data.idUsuario },
                              { sender: data.idUsuario },
                            ],
                          },
                        ],
                      },
                      function (errMess, resultMess) {
                        if (errMess) {
                          console.log(
                            "Error find List Messages: " + errMess.toString()
                          );
                          res.send(errMess);
                        } else {
                          //Validates if exists unread messages
                          console.log(
                            "Unread messages number " + resultMess.length
                          );
                          if (resultMess.length > 0) {
                            var contador = 0;
                            for (var i = 0; i < resultMess.length; i++) {
                              if (
                                resultMess[i].content[
                                  resultMess[i].content.length - 1
                                ].receiver == data.idUsuario
                              )
                                contador++;
                            }
                            console.log("MENSAJE ID: " + data.idUsuario);
                            console.log("CONTEO DE MENSAJES: " + contador);
                            if (contador == 0) {
                              console.log(
                                "SETTING MESSAGES IN FALSE CAUSE COUNTER IS ZERO"
                              );
                              Company.updateOne(
                                { _id: data.idUsuario },
                                { messages: false },
                                (errCom, compan) => {
                                  if (errCom) {
                                    console.log(
                                      "Error: " +
                                        answerCodes.COMPANY_UP_ERROR.message +
                                        errCom.toString()
                                    );
                                    res.send(errCom);
                                  }
                                }
                              );
                            }
                          } else {
                            console.log(
                              "SETTING MESSAGES IN FALSE CAUSE MESSAGES UNREAD IS ZERO"
                            );
                            Company.updateOne(
                              { _id: data.idUsuario },
                              { messages: false },
                              (errCom, compan) => {
                                if (errCom) {
                                  console.log(
                                    "Error: " +
                                      answerCodes.COMPANY_UP_ERROR.message +
                                      errCom.toString()
                                  );
                                  res.send(errCom);
                                }
                              }
                            );
                          }
                        }
                      }
                    );
                  }
                }
              );
            }
          }

          console.log(answerCodes.OK.message);
          res.status(200).send({
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
            data: result,
          });
        } else {
          console.log(answerCodes.MESSAGE_ID_ERROR.message);
          res.status(500).send({
            code: answerCodes.MESSAGE_ID_ERROR.code,
            message: answerCodes.MESSAGE_ID_ERROR.message,
          });
        }
      }
    });
};

///////////////////////// FUNCTIONS  //////////////////////////////////

function createBasicQuery(data) {
  var query;
  if (data.amount == "all" || data.amount == "allHistory") {
    console.log("createBasicQuery: Se realiza request a todos los mensajes.");
    query = {
      $or: [
        {
          $and: [
            { type: "notification" },
            { receiver: data.receiver },
            { sender: { $ne: null } },
            { status: { $ne: "initial" } },
          ],
        },
        {
          $and: [
            { type: "chat" },
            { $or: [{ receiver: data.receiver }, { sender: data.receiver }] },
            { $and: [{ receiver: { $ne: null } }, { sender: { $ne: null } }] },
            { status: { $ne: "initial" } },
          ],
        },
      ],
    };
  } else {
    console.log("createBasicQuery: Se realiza request a mensajes NO leidos.");
    query = {
      $or: [
        {
          $and: [
            { type: "notification" },
            { receiver: data.receiver },
            { status: "unread" },
          ],
        },
        {
          $and: [
            { type: "chat" },
            { $or: [{ receiver: data.receiver }, { sender: data.receiver }] },
            { status: "unread" },
          ],
        },
      ],
    };
  }
  return query;
}

function newNotificationFunction(req) {
  return new Promise(function (resolve, reject) {
    console.log("Creating new Notification");
    //var data = req.body;
    var data = req;
    let nowDate = moment().tz(data.zoneName).format();
    var resp = { status: Number, code: String, message: String };
    var user;
    ///Validates if type of message exists
    if (!(data.typeMessage in mailCodes)) {
      console.log("Error: " + answerCodes.MESSAGE_TYPE_ERROR.message);
      //res.status(500).send({ code: answerCodes.MESSAGE_TYPE_ERROR.code, message: answerCodes.MESSAGE_TYPE_ERROR.message });
      resp = {
        status: 500,
        code: answerCodes.MESSAGE_TYPE_ERROR.code,
        message: answerCodes.MESSAGE_TYPE_ERROR.message,
      };
      resolve(resp);
    } else {
      var typ = data.typeMessage;
      //sets company messages true
      Company.updateOne(
        { _id: data.receiver },
        { messages: true },
        (err, compan) => {
          if (err) {
            console.log(
              "Error: " + answerCodes.COMPANY_UP_ERROR.message + err.toString()
            );
            //res.send(err);
            //resp = {'status': 500, 'code' : answerCodes.COMPANY_UP_ERROR.code, "message": answerCodes.COMPANY_UP_ERROR.message};
            //resolve(resp);
          }
        }
      );

      const newID = new mongoose.Types.ObjectId();

      const newMessange = new Messages({
        _id: newID,
        sender: data.sender,
        receiver: data.receiver,
        type: "notification",
        subtype: data.typeMessage,
        tour: {
          id: data.idTour,
          timezone: { zoneName: data.zoneName },
          departure: data.departure,
          date: data.dateTour,
          track: {
            id: data.idTrack,
            origin: data.origin,
            arrival: data.arrival,
          },
        },
        tour_user: {
          id: data.idTourUser == null ? "" : data.idTourUser,
          offer_comment: data.offer_comment == null ? "" : data.offer_comment,
        },
        booking: data.idBooking,
        date_created: nowDate.toString(),
        status: "unread",
        content: [
          {
            id: mongoose.Types.ObjectId(),
            title: data.senderName,
            body: getNotificationBody(data),
            date: nowDate.toString(),
            sender: data.sender,
            receiver: data.receiver,
          },
        ],
      });

      newMessange.save((err, user) => {
        if (err) {
          console.log(err);
          //res.status(500).send({ code: answerCodes.MESSAGE_ERROR.code, message: answerCodes.MESSAGE_ERROR.message + '${err}' })
          resp = {
            status: 500,
            code: answerCodes.MESSAGE_ERROR.code,
            message: answerCodes.MESSAGE_ERROR.message,
          };
          resolve(resp);
        } else {
          console.log("RESPUESTA: " + answerCodes.OK.message);
          ///////Sending Email/////////////
          Company.findOne({ _id: data.receiver }).exec((err, comp) => {
            if (err) {
              console.log("Error: " + err.toString());
              //res.send(err);
              resp = { status: 500, code: "9999", message: err.toString() };
              resolve(resp);
            } else {
              console.log("Sending email new Notification");
              //var cuerpoMail = fillMail(comp, data.typeMessage, 'http://kombicar.com');
              //mailService.enviarMail(cuerpoMail);
              notificationMail(newMessange, comp);
            }
          });
          //res.status(200).send({ code: answerCodes.OK.code, message: answerCodes.OK.message });
          resp = {
            status: 200,
            code: answerCodes.OK.code,
            message: answerCodes.OK.message,
          };
          resolve(resp);
        }
      });
    }
    //resolve(resp);
  }); ////end promise
}

function notificationMail(notif, receiver) {
  console.log("Selecting email template");
  console.log("MESSAGE: " + notif._id);
  let url;
  let urlLogo;
  let dateTrip;
  var date;
  var currDate;
  var endDate;
  var duration;
  var limitDate;
  var hours;
  var sub;
  CompanyMailing.findOne({ _id: notif.sender }, (err, send) => {
    if (err) {
      console.log(
        "Error selecting template sender find error: " + err.toString()
      );
      //res.send(err);
    } else {
      if (send != null) {
        try {
          switch (notif.subtype) {
            case "EVAL_REQ_DRIVER":
              url =
                config.URL + receiver.domain + "/admin/evaluate/" + notif._id;
              dateTrip = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "a " +
                send.name +
                " de tu viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.evalReqDriver(
                  receiver.name,
                  dateTrip,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  send.name,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "EVAL_REQ_CLIENT":
              url =
                config.URL + receiver.domain + "/admin/evaluate/" + notif._id;
              dateTrip = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "a " +
                send.name +
                " de tu viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.evalReqClient(
                  receiver.name,
                  dateTrip,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  send.name,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "EVAL_RESULT":
              url =
                config.URL + receiver.domain + "/admin/settings/in-comments";
              dateTrip = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "de " +
                send.name +
                " en tu viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.evalResult(send.name, receiver.name, url),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "ID_VAL_REJECT":
            case "LICENSE_VAL_SUCCESS":
            case "LICENSE_VAL_REJECT":
            case "ID_VAL_SUCCESS":
              url =
                config.URL + receiver.domain + "/admin/settings/certifications";
              // extracts the string that contains the reason for accepting or rejecting a License or ID
              //var obser = (notif.content[notif.content.length - 1].body.split('||').pop() == null) ? "" : notif.content[notif.content.length - 1].body.split('||').pop();
              var obser = "Ninguna";
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: mailCodes[notif.subtype].subject,
                html: mailContent.validationResultMail(
                  receiver.name,
                  obser,
                  mailCodes[notif.subtype].message,
                  url,
                  config.APP_NAME
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "CHAT_MESSAGE":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/chat/" +
                notif._id;
              //sender may vary in case of chat
              getChatNotificationData(notif).then(function (result) {
                if (result != null) {
                  sub =
                    mailCodes[notif.subtype].subject +
                    "de " +
                    result.senderName +
                    " de tu viaje " +
                    notif.tour.track.origin +
                    " - " +
                    notif.tour.track.arrival +
                    " del " +
                    moment(notif.tour.date)
                      .tz(notif.tour.timezone.zoneName)
                      .format("DD/MM/YYYY");
                  mailService.enviarMail({
                    destinatario: receiver.email.email,
                    asunto: sub,
                    html: mailContent.newChatNotification(result, url),
                  });
                } else {
                  console.log("Error: Chat_message mail not send");
                }
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "CR_BOOKING_REQ_DRIVER":
            case "BOOKING_REQ_DRIVER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              urlLogo =
                send.logo == null || send.logo == ""
                  ? config.URL_IMAGES + "company_default.svg"
                  : config.URL_IMAGES + send.logo;

              currDate = moment().tz(notif.tour.timezone.zoneName);
              endDate = moment(notif.tour.date).tz(
                notif.tour.timezone.zoneName
              );
              duration = moment.duration(endDate.diff(currDate));
              hours = duration.asHours();
              //console.log("Hours: "+ hours.toString() + currDate + endDate);
              if (hours >= config.HOURS_TO_ACCEPT_BOOKING.condition) {
                limitDate =
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(config.HOURS_TO_ACCEPT_BOOKING.value, "hours")
                    .format("HH:mm") +
                  " del " +
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(config.HOURS_TO_ACCEPT_BOOKING.value, "hours")
                    .format("ddd DD MMM");
              } else {
                limitDate =
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(
                      hours * config.HOURS_TO_ACCEPT_BOOKING.default,
                      "hours"
                    )
                    .format("HH:mm") +
                  " del " +
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(
                      hours * config.HOURS_TO_ACCEPT_BOOKING.default,
                      "hours"
                    )
                    .format("ddd DD MMM");
              }

              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "de " +
                send.name +
                " para tu viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.bookingReqDriver(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  urlLogo,
                  send.name,
                  limitDate,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "CR_BOOKING_REQ_CLIENT":
            case "BOOKING_REQ_CLIENT":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              urlLogo =
                send.logo == null || send.logo == ""
                  ? config.URL_IMAGES + "default_company.png"
                  : config.URL_IMAGES + send.logo;

              currDate = moment().tz(notif.tour.timezone.zoneName);
              endDate = moment(notif.tour.date).tz(
                notif.tour.timezone.zoneName
              );
              duration = moment.duration(endDate.diff(currDate));
              hours = duration.asHours();
              //console.log("Hours: "+ hours.toString() + currDate + endDate);
              if (hours >= config.HOURS_TO_ACCEPT_BOOKING.condition) {
                limitDate =
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(config.HOURS_TO_ACCEPT_BOOKING.value, "hours")
                    .format("HH:mm") +
                  " del " +
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(config.HOURS_TO_ACCEPT_BOOKING.value, "hours")
                    .format("ddd DD MMM");
              } else {
                limitDate =
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(
                      hours * config.HOURS_TO_ACCEPT_BOOKING.default,
                      "hours"
                    )
                    .format("HH:mm") +
                  " del " +
                  moment()
                    .tz(notif.tour.timezone.zoneName)
                    .add(
                      hours * config.HOURS_TO_ACCEPT_BOOKING.default,
                      "hours"
                    )
                    .format("ddd DD MMM");
              }

              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                receiver.name +
                " para el viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.bookingReqClient(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  urlLogo,
                  send.name,
                  limitDate,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "CR_BOOKING_REJECT_DRIVER":
            case "BOOKING_REJECT_DRIVER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "a " +
                send.name +
                " para tu viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.bookingReject(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url,
                  "Abrir notificación"
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "CR_BOOKING_REJECT_CLIENT":
            case "BOOKING_REJECT_CLIENT":
              url = config.URL + "search/options";
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "por " +
                send.name +
                " para el viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.bookingReject(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url,
                  "Buscar viaje"
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "BOOKED_CLIENT":
              getBookedNotificationData(notif, send, receiver).then(function (
                bookingResult
              ) {
                url =
                  config.URL +
                  "booking/find/" +
                  bookingResult.id_booking +
                  "/" +
                  notif._id;
                sub =
                  mailCodes[notif.subtype].subject +
                  notif.tour.track.origin +
                  " - " +
                  notif.tour.track.arrival +
                  " del " +
                  moment(notif.tour.date)
                    .tz(notif.tour.timezone.zoneName)
                    .format("DD/MM/YYYY") +
                  " número de reserva: " +
                  bookingResult.id_booking;
                mailService.enviarMail({
                  destinatario: receiver.email.email,
                  asunto: sub,
                  html: mailContent.bookingConfirmation(bookingResult, url),
                });

                lomodeboaSubscribeController.pushNotificationFromMessages(
                  notif._id,
                  url
                );
              });

              break;
            case "BOOKING_ACCEPT_CLIENT":
              getBookedNotificationData(notif, send, receiver).then(function (
                bookingResult
              ) {
                url =
                  config.URL +
                  "booking/find/" +
                  bookingResult.id_booking +
                  "/" +
                  notif._id;
                sub =
                  "¡Felicidades! " +
                  send.name +
                  " ha aceptado tu solicitud para tu viaje " +
                  notif.tour.track.origin +
                  " - " +
                  notif.tour.track.arrival +
                  " del " +
                  moment(notif.tour.date)
                    .tz(notif.tour.timezone.zoneName)
                    .format("DD/MM/YYYY") +
                  " número de reserva: " +
                  bookingResult.id_booking;
                mailService.enviarMail({
                  destinatario: receiver.email.email,
                  asunto: sub,
                  html: mailContent.bookingConfirmation(bookingResult, url),
                });

                lomodeboaSubscribeController.pushNotificationFromMessages(
                  notif._id,
                  url
                );
              });

              break;
            case "BOOKING_ACCEPT_DRIVER":
              getDriverBookedNotificationData(notif, send, receiver).then(
                function (bookingResult) {
                  url =
                    config.URL +
                    receiver.domain +
                    "/admin/tours/" +
                    notif.tour.id;
                  sub =
                    "¡Felicidades! has aceptado la solicitud de " +
                    send.name +
                    " para tu viaje " +
                    notif.tour.track.origin +
                    " - " +
                    notif.tour.track.arrival +
                    " del " +
                    moment(notif.tour.date)
                      .tz(notif.tour.timezone.zoneName)
                      .format("DD/MM/YYYY") +
                    " número de reserva: " +
                    bookingResult.id_booking;
                  mailService.enviarMail({
                    destinatario: receiver.email.email,
                    asunto: sub,
                    html: mailContent.bookingConfirmationDriver(
                      bookingResult,
                      url
                    ),
                  });

                  lomodeboaSubscribeController.pushNotificationFromMessages(
                    notif._id,
                    url
                  );
                }
              );

              break;
            case "BOOKED_DRIVER":
              getDriverBookedNotificationData(notif, send, receiver).then(
                function (bookingResult) {
                  url =
                    config.URL +
                    receiver.domain +
                    "/admin/tours/" +
                    notif.tour.id;
                  sub =
                    "¡Felicidades! " +
                    send.name +
                    " ha reservado tu viaje " +
                    notif.tour.track.origin +
                    " - " +
                    notif.tour.track.arrival +
                    " del " +
                    moment(notif.tour.date)
                      .tz(notif.tour.timezone.zoneName)
                      .format("DD/MM/YYYY") +
                    " número de reserva: " +
                    bookingResult.id_booking;
                  mailService.enviarMail({
                    destinatario: receiver.email.email,
                    asunto: sub,
                    html: mailContent.bookedDriver(bookingResult, url),
                  });

                  lomodeboaSubscribeController.pushNotificationFromMessages(
                    notif._id,
                    url
                  );
                }
              );

              break;
            case "CR_BOOKED_CLIENT":
              getBookedNotificationData(notif, send, receiver).then(function (
                bookingResult
              ) {
                url =
                  config.URL +
                  "booking/find/" +
                  bookingResult.id_booking +
                  "/" +
                  notif._id;
                sub =
                  mailCodes[notif.subtype].subject +
                  "para el viaje " +
                  notif.tour.track.origin +
                  " - " +
                  notif.tour.track.arrival +
                  " del " +
                  moment(notif.tour.date)
                    .tz(notif.tour.timezone.zoneName)
                    .format("DD/MM/YYYY") +
                  " número de reserva: " +
                  bookingResult.id_booking;
                mailService.enviarMail({
                  destinatario: receiver.email.email,
                  asunto: sub,
                  html: mailContent.crBookingConfirmation(bookingResult, url),
                });

                lomodeboaSubscribeController.pushNotificationFromMessages(
                  notif._id,
                  url
                );
              });

              break;
            case "CR_BOOKING_ACCEPT_CLIENT":
              getBookedNotificationData(notif, send, receiver).then(function (
                bookingResult
              ) {
                url =
                  config.URL +
                  "booking/find/" +
                  bookingResult.id_booking +
                  "/" +
                  notif._id;
                sub =
                  "¡Felicidades! " +
                  send.name +
                  " ha aceptado tu solicitud de encomienda para el viaje " +
                  notif.tour.track.origin +
                  " - " +
                  notif.tour.track.arrival +
                  " del " +
                  moment(notif.tour.date)
                    .tz(notif.tour.timezone.zoneName)
                    .format("DD/MM/YYYY") +
                  " número de reserva: " +
                  bookingResult.id_booking;
                mailService.enviarMail({
                  destinatario: receiver.email.email,
                  asunto: sub,
                  html: mailContent.crBookingConfirmation(bookingResult, url),
                });

                lomodeboaSubscribeController.pushNotificationFromMessages(
                  notif._id,
                  url
                );
              });

              break;
            case "CR_BOOKING_ACCEPT_DRIVER":
              getDriverBookedNotificationData(notif, send, receiver).then(
                function (bookingResult) {
                  url =
                    config.URL +
                    receiver.domain +
                    "/admin/tours/" +
                    notif.tour.id;
                  sub =
                    "¡Felicidades! has aceptado la solicitud de " +
                    send.name +
                    " para llevar una encomienda en tu viaje " +
                    notif.tour.track.origin +
                    " - " +
                    notif.tour.track.arrival +
                    " del " +
                    moment(notif.tour.date)
                      .tz(notif.tour.timezone.zoneName)
                      .format("DD/MM/YYYY") +
                    " número de reserva: " +
                    bookingResult.id_booking;
                  mailService.enviarMail({
                    destinatario: receiver.email.email,
                    asunto: sub,
                    html: mailContent.crBookingConfirmationDriver(
                      bookingResult,
                      url
                    ),
                  });

                  lomodeboaSubscribeController.pushNotificationFromMessages(
                    notif._id,
                    url
                  );
                }
              );

              break;
            case "CR_BOOKED_DRIVER":
              getDriverBookedNotificationData(notif, send, receiver).then(
                function (bookingResult) {
                  url =
                    config.URL +
                    receiver.domain +
                    "/admin/tours/" +
                    notif.tour.id;
                  sub =
                    "¡Felicidades! " +
                    send.name +
                    " ha reservado el envío de encomienda en tu viaje " +
                    notif.tour.track.origin +
                    " - " +
                    notif.tour.track.arrival +
                    " del " +
                    moment(notif.tour.date)
                      .tz(notif.tour.timezone.zoneName)
                      .format("DD/MM/YYYY") +
                    " número de reserva: " +
                    bookingResult.id_booking;
                  mailService.enviarMail({
                    destinatario: receiver.email.email,
                    asunto: sub,
                    html: mailContent.crBookedDriver(bookingResult, url),
                  });

                  lomodeboaSubscribeController.pushNotificationFromMessages(
                    notif._id,
                    url
                  );
                }
              );

              break;
            case "TOUR_CANCELLED_USER":
              url = config.URL + "search/options";
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "por " +
                send.name +
                " para " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.tourCancelledClient(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url,
                  "Buscar viaje"
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "TOUR_CANCELLED_DRIVER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.tourCancelledDriver(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url,
                  "Abrir notificación"
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "EVAL_REQ_CLIENT_CANCELLED":
              url =
                config.URL + receiver.domain + "/admin/evaluate/" + notif._id;
              dateTrip = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                "Deja una opinión a " +
                send.name +
                " de tu viaje cancelado " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.evalReqClientCancelled(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  dateTrip,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  send.name,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "AUT_BOOKING_REJECT_CLIENT":
              url = config.URL + "search/options";
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "para el viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.autoBookingRejectClient(
                  receiver.name,
                  send.name,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "AUT_CR_BOOKING_REJECT_CLIENT":
              url = config.URL + "search/options";
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "para el viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.autoCRBookingRejectClient(
                  receiver.name,
                  send.name,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url
                ),
              });
              break;
            case "AUT_BOOKING_REJECT_DRIVER":
            case "AUT_CR_BOOKING_REJECT_DRIVER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              urlLogo =
                send.logo == null || send.logo == ""
                  ? config.URL_IMAGES + "company_default.svg"
                  : config.URL_IMAGES + send.logo;
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "para el viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.autoBookingRejectDriver(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  urlLogo,
                  send.name,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "BOOKING_REQ_CANCELLED_USER":
            case "CR_BOOKING_REQ_CANCELLED_USER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "para " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.bookingReqCancelledClient(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "BOOKING_REQ_CANCELLED_DRIVER":
            case "CR_BOOKING_REQ_CANCELLED_DRIVER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "por " +
                send.name +
                "para tu viaje " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              var typeBook =
                notif.subtype == "BOOKING_REQ_CANCELLED_DRIVER"
                  ? "viaje"
                  : "encomienda";
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.bookingReqCancelledDriver(
                  receiver.name,
                  send.name,
                  typeBook,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "TOUR_OFFER_USER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              urlLogo =
                send.logo == null || send.logo == ""
                  ? config.URL_IMAGES + "company_default.svg"
                  : config.URL_IMAGES + send.logo;
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                "Nueva invitación de viaje para " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.offerClient(
                  receiver.name,
                  urlLogo,
                  send.name,
                  notif.content[0].body,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            case "TOUR_OFFER_REJECT_DRIVER":
              url =
                config.URL +
                receiver.domain +
                "/admin/messages/notification/" +
                notif._id;
              date = moment(notif.tour.date)
                .tz(notif.tour.timezone.zoneName)
                .format("ddd DD MMM");
              sub =
                mailCodes[notif.subtype].subject +
                "para " +
                notif.tour.track.origin +
                " - " +
                notif.tour.track.arrival +
                " del " +
                moment(notif.tour.date)
                  .tz(notif.tour.timezone.zoneName)
                  .format("DD/MM/YYYY");
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: sub,
                html: mailContent.offerRejectClient(
                  receiver.name,
                  send.name,
                  notif.tour.departure,
                  date,
                  notif.tour.track.origin + " - " + notif.tour.track.arrival,
                  url
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                url
              );
              break;
            default:
              mailService.enviarMail({
                destinatario: receiver.email.email,
                asunto: mailCodes[notif.subtype].subject,
                html: mailContent.newNotificationEmail(
                  receiver.name,
                  mailCodes[notif.subtype].message,
                  process.env.URL_MINIMAL
                ),
              });

              lomodeboaSubscribeController.pushNotificationFromMessages(
                notif._id,
                process.env.URL_MINIMAL
              );
              break;
          }
        } catch (error) {
          console.log("Error reading template" + error.toString());
        }
      } else {
        console.log("Error selecting template sender not found");
      }
    }
  });
}

function getChatNotificationData(notif) {
  return new Promise(function (resolve, reject) {
    var messg = {
      senderName: String,
      logo: String,
      body: String,
      date: String,
      dateTour: String,
      departure: String,
      originCity: String,
      originStreet: String,
      arrival: String,
      arrivalCity: String,
      arrivalStreet: String,
    };
    messg.date = moment(notif.content[notif.content.length - 1].date)
      .tz(notif.tour.timezone.zoneName)
      .format("ddd DD MMM");
    messg.dateTour = moment(notif.tour.date)
      .tz(notif.tour.timezone.zoneName)
      .format("ddd DD MMM");
    messg.body = notif.content[notif.content.length - 1].body;
    Tours.findOne({ _id: notif.tour.id }).exec(function (err, result) {
      var trackFound = false;
      if (result != null) {
        ///Getting track information///
        for (var i = 0; i < result.route.tracks.length; i++) {
          if (result.route.tracks[i].id == notif.tour.track.id) {
            messg.departure = result.route.tracks[i].departure;
            messg.originCity = result.route.tracks[i].lugar_origen.city;
            messg.originStreet = result.route.tracks[i].lugar_origen.street;
            messg.arrival = result.route.tracks[i].arrival_time.substring(
              0,
              result.route.tracks[i].arrival_time.length - 2
            );
            messg.arrivalCity = result.route.tracks[i].lugar_destino.city;
            messg.arrivalStreet = result.route.tracks[i].lugar_destino.street;
            trackFound = true;
          }
        }
        ////Validates if it was found
        if (trackFound) {
          //////Sender may vary in case of chat
          Company.findOne(
            { _id: notif.content[notif.content.length - 1].sender },
            (err, sender) => {
              if (err) {
                console.log("Error finding company: " + err.toString());
                resolve(null);
              } else {
                if (sender != null) {
                  messg.logo =
                    sender.logo == null || sender.logo == ""
                      ? config.URL_IMAGES + "company_default.svg"
                      : config.URL_IMAGES + sender.logo;
                  messg.senderName = sender.name;
                  resolve(messg);
                } else {
                  console.log(
                    "Error getting data for chat notification: " +
                      answerCodes.COMPANY_NOT_FOUND.message
                  );
                  resolve(null);
                }
              }
            }
          );
        } else {
          console.log(
            "Error getting data for chat notification: Track not found in Tour"
          );
          resolve(null);
        }
      } else {
        console.log(
          "Error getting data for chat notification: " +
            answerCodes.TOUR_NOT_FOUND.message
        );
        resolve(null);
      }
    });
  });
}

function getBookedNotificationData(notif, sender, receiver) {
  return new Promise(function (resolve, reject) {
    console.log("Getting booked notification data");
    var messg = {
      userName: String,
      id_booking: String,
      departure: String,
      tramo: String,
      date: String,
      driverName: String,
      driverPhone: String,
      amount: String,
      paySubTotal: String,
      payTaxes: String,
      payTotal: String,
      tickets: String,
      packages: String,
      boxes: String,
      envelopes: String,
    };

    messg.userName = receiver.name;
    messg.driverName = sender.name;
    var bx = 0;
    var env = 0;
    //External.findOne({$and : [{"tickets" : {$elemMatch : {"company_affiliate.tour.company" : notif.receiver}}}, {"tickets" : {$elemMatch : {"company_affiliate.tour._id" : notif.tour.id}}}]})
    External.findOne({ id_booking: notif.booking }).exec(function (
      err,
      result
    ) {
      if (err) {
        console.log("Error getting Booked data: " + err.toString());
        resolve(null);
      } else {
        if (result != null) {
          result.tickets.forEach((element) => {
            bx += element.passanger_type == "box" ? 1 : 0;
            env += element.passanger_type == "folder" ? 1 : 0;
          });
          messg.boxes = bx;
          messg.envelopes = env;
          messg.id_booking = result.id_booking;
          messg.departure =
            result.tickets[
              result.tickets.length - 1
            ].company_affiliate.tour.time_departure;
          messg.tramo =
            result.tickets[result.tickets.length - 1].company_affiliate.tour
              .track.departure.city +
            " - " +
            result.tickets[result.tickets.length - 1].company_affiliate.tour
              .track.arrival.city;
          messg.date = moment(notif.tour.date)
            .tz(notif.tour.timezone.zoneName)
            .format("ddd DD MMM");
          messg.driverPhone = sender.phone.number;
          messg.amount = result.tickets.length;
          messg.paySubTotal = result.subtotal.toString();
          messg.payTaxes = result.taxes.toString();
          messg.payTotal = result.total.toString();
          messg.tickets = "";
          var costPerUser = result.subtotal / result.tickets.length;
          for (var i = 0; i < result.tickets.length; i++) {
            messg.tickets += mailContent.getContentPassangerTicketToEmail({
              position: i + 1,
              ticket_code: result.tickets[i].code_ticket,
              identity_number: result.tickets[i].passanger_identity_number,
              name: result.tickets[i].passanger_name,
              value: costPerUser,
            });
          }
          messg.packages = mailContent.getContentPackagesTicketToEmail({
            detail:
              result.tickets[result.tickets.length - 1].details_packages
                .description,
            name: result.tickets[result.tickets.length - 1].details_packages
              .receiver.name,
            phone:
              result.tickets[result.tickets.length - 1].details_packages
                .receiver.phone,
          });
          resolve(messg);
        } else {
          console.log(
            "Error getting data for Booked notification: " +
              answerCodes.EBOOKING_NOT_FOUND.message
          );
          resolve(null);
        }
      }
    });
  });
}

function getDriverBookedNotificationData(notif, sender, receiver) {
  return new Promise(function (resolve, reject) {
    console.log("Getting driver booked notification data");
    var messg = {
      userName: String,
      id_booking: String,
      departure: String,
      tramo: String,
      date: String,
      driverName: String,
      userPhone: String,
      amount: String,
      paySubTotal: String,
      payTaxes: String,
      payTotal: String,
      tickets: String,
      packages: String,
      boxes: String,
      envelopes: String,
    };

    messg.userName = sender.name;
    messg.driverName = receiver.name;
    var bx = 0;
    var env = 0;
    //External.findOne({$and : [{"tickets" : {$elemMatch : {"company_affiliate.tour.company" : notif.receiver}}}, {"tickets" : {$elemMatch : {"company_affiliate.tour._id" : notif.tour.id}}}]})
    External.findOne({ id_booking: notif.booking }).exec(function (
      err,
      result
    ) {
      if (err) {
        console.log("Error getting Booked data: " + err.toString());
        resolve(null);
      } else {
        if (result != null) {
          result.tickets.forEach((element) => {
            bx += element.passanger_type == "box" ? 1 : 0;
            env += element.passanger_type == "folder" ? 1 : 0;
          });
          messg.boxes = bx;
          messg.envelopes = env;
          messg.id_booking = result.id_booking;
          messg.departure =
            result.tickets[
              result.tickets.length - 1
            ].company_affiliate.tour.time_departure;
          messg.tramo =
            result.tickets[result.tickets.length - 1].company_affiliate.tour
              .track.departure.city +
            " - " +
            result.tickets[result.tickets.length - 1].company_affiliate.tour
              .track.arrival.city;
          messg.date = moment(notif.tour.date)
            .tz(notif.tour.timezone.zoneName)
            .format("ddd DD MMM");
          messg.userPhone = sender.phone.number;
          messg.amount = result.tickets.length;
          messg.paySubTotal = result.subtotal.toString();
          messg.payTaxes = result.taxes.toString();
          messg.payTotal = result.total.toString();
          messg.tickets = "";
          var costPerUser = result.subtotal / result.tickets.length;
          for (var i = 0; i < result.tickets.length; i++) {
            messg.tickets += mailContent.getContentPassangerTicketToEmail({
              position: i + 1,
              ticket_code: result.tickets[i].code_ticket,
              identity_number: result.tickets[i].passanger_identity_number,
              name: result.tickets[i].passanger_name,
              value: costPerUser,
            });
          }
          messg.packages = mailContent.getContentPackagesTicketToEmail({
            detail:
              result.tickets[result.tickets.length - 1].details_packages
                .description,
            name: result.tickets[result.tickets.length - 1].details_packages
              .receiver.name,
            phone:
              result.tickets[result.tickets.length - 1].details_packages
                .receiver.phone,
          });
          resolve(messg);
        } else {
          console.log(
            "Error getting data for Booked notification: " +
              answerCodes.EBOOKING_NOT_FOUND.message
          );
          resolve(null);
        }
      }
    });
  });
}

function getNotificationBody(data) {
  switch (data.typeMessage) {
    case "BOOKING_REQ_DRIVER":
    case "BOOKING_REQ_CLIENT":
    case "CR_BOOKING_REQ_DRIVER":
    case "CR_BOOKING_REQ_CLIENT":
      var limitDate;
      var currDate = moment().tz(data.zoneName);
      var endDate = moment(data.dateTour).tz(data.zoneName);
      var duration = moment.duration(endDate.diff(currDate));
      var hours = duration.asHours();
      //console.log("Hours: "+ hours.toString() + currDate + endDate);
      if (hours >= config.HOURS_TO_ACCEPT_BOOKING.condition) {
        limitDate =
          moment()
            .tz(data.zoneName)
            .add(config.HOURS_TO_ACCEPT_BOOKING.value, "hours")
            .format("HH:mm") +
          " del " +
          moment()
            .tz(data.zoneName)
            .add(config.HOURS_TO_ACCEPT_BOOKING.value, "hours")
            .format("ddd DD MMM");
      } else {
        limitDate =
          moment()
            .tz(data.zoneName)
            .add(hours * config.HOURS_TO_ACCEPT_BOOKING.default, "hours")
            .format("HH:mm") +
          " del " +
          moment()
            .tz(data.zoneName)
            .add(hours * config.HOURS_TO_ACCEPT_BOOKING.default, "hours")
            .format("ddd DD MMM");
      }
      return "hasta " + limitDate;
    case "LICENSE_VAL_SUCCESS":
    case "LICENSE_VAL_REJECT":
    case "ID_VAL_SUCCESS":
    case "ID_VAL_REJECT":
      // || is used to split message and reason for validating or rejecting a license or ID
      //return mailCodes[data.typeMessage].message + " || " + data.observacion;
      return mailCodes[data.typeMessage].message;
    case "TOUR_OFFER_USER":
      return data.offer_comment == null || data.offer_comment == ""
        ? mailCodes[data.typeMessage].message
        : data.offer_comment;
    default:
      return mailCodes[data.typeMessage].message;
  }
}

exports.newNotificationFunction = newNotificationFunction;
