"use strict";
var mongoose = require("mongoose");
const webpush = require("web-push");
const bodyParser = require("body-parser");
let Messages = mongoose.model("Messages");
let User = mongoose.model("Users");
var _ = require("underscore");
const admin = require("firebase-admin");

const publicVapidKey =
  "EXAMPLE_CREDENTIAL_EBFDFE67_NOT_VALID";
const privateVapidKey = "EXAMPLE_CREDENTIAL_47E09A98_NOT_VALID";

webpush.setVapidDetails(
  "mailto:test@test.com",
  publicVapidKey,
  privateVapidKey
);

exports.subscribe = function (req, res) {
  // Get pushSubscription object
  const subscription = req.body.subscription;
  const userId = req.body.userId;
  const method = req.body.method;
  // console.log(subscription);
  // console.log(userId);
  // console.log(method);
  updateSubscribeUser(userId, subscription, method);
  res.status(201).json({});
};

// exports.unSubscribeUserBySubscription = function(req, res) {
//     const subscription = req.body.subscription;
//     let query = { subscription: subscription }
//     return new Promise((resolve, reject) => {
//         Usuario.updateOne(
//           query, { $pull: { subscription: subscription } }, { new: true },
//           function(err, usr) {
//             if (err)
//               console.log("err", err)
//             else {
//               console.log("unsubscription in user ", usr)
//             }
//             res.status(201).json({});
//           }

//         );
//       }
//     }

// REALTIME DATABASE
// console.log("messages real time database listening")
// Messages.watch().on('change', (change) => {
//   console.log('Something has changed')
//   let message = change.fullDocument;
//   if (message) {
//     if (message.content.length > 0) {
//       console.log("-------------------> receiver: ", message.content[message.content.length - 1].receiver)
//       if (message.status == 'unread') {
//         sendNotification(message.content[message.content.length - 1].receiver, message)
//       }
//     }
//   } else {
//     console.log('sending')
//     let idMessage = change.documentKey._id;
//     Messages.findOne({ _id: idMessage },
//       function(err, message) {
//         if (err) {
//           console.log(err)
//         } else {
//           if (message) {
//             if (message.content.length > 0) {
//               console.log("-------------------> receiver: ", message.content[message.content.length - 1].receiver)
//               if (message.status == 'unread') {
//                 sendNotification(message.content[message.content.length - 1].receiver, message)
//               }
//             }
//           }
//         }
//       });
//   }
// })

function pushNotificationFromMessages(
  idMessage,
  url = "/nobody/admin/messages/"
) {
  console.log("try to send push notification");
  console.log("ur to redirect", url);
  Messages.findOne({ _id: idMessage })
    .populate("content.sender", "name")
    .populate("content.receiver", "name")
    .exec(function (err, message) {
      if (err) {
        console.log(err);
      } else {
        if (message) {
          if (message.content.length > 0) {
            console.log(
              "-------------------> receiver: ",
              message.content[message.content.length - 1].receiver._id
            );
            if (message.status == "unread") {
              sendNotificationFromMessages(
                message.content[message.content.length - 1].receiver._id,
                message,
                url
              );
            }
          }
        }
      }
    });
}

exports.pushNotificationFromMessages = pushNotificationFromMessages;

function sendNotificationFromMessages(idCompany, noti, url) {
  Usuario.findOne({ company: idCompany }).exec(function (err, usr) {
    if (err) {
      reject(err);
    } else {
      console.log("user find to notification wbpush");
      let title = "Kombicar";
      let message = noti.content[noti.content.length - 1];
      message.type = noti.type;
      message.subtype = noti.subtype;
      message.type = noti.type;
      message.subtype = noti.subtype;
      message.title = message.body;
      let body = getBody(message);
      console.log(title, body);
      const payload = JSON.stringify({ title: title, body: body });
      let subscriptions = usr.subscription;
      sendMessageFCM(usr.registrationTokenFCM, { title, body, url });
      if (subscriptions.length > 0) {
        _.each(subscriptions, (subscription) => {
          webpush
            .sendNotification(subscription, payload)
            .then((res) => {
              console.log("notification pushed", res.statusCode);
            })
            .catch((err) => {
              console.error("No se pudo nofificar: ", err.body);
              if (err.statusCode == 410) {
                removeSubscritionExpired(null, subscription, "unsubscription");
              }
            });
        });
      } else {
        console.log("nothing to push");
      }
    }
  });
}

function sendMessageFCM(tokens, payload) {
  console.log("Sending messages FCM", tokens, payload);
  const { title, body, url } = payload;

  if (!tokens || tokens.length === 0) return;

  const message = {
    notification: {
      body,
      title,
    },
    data: {
      click_action: "REDIRECT_NOTIFICATION",
      url,
    },
    apns: {
      headers: {
        "apns-collapse-id": "solo_changed_administrator",
        "content-available": "1",
        "apns-priority": "10",
      },
      payload: {
        aps: {
          sound: "default",
          badge: 0,
        },
      },
    },
    tokens,
  };

  console.log(message);

  admin
    .messaging()
    .sendEachForMulticast(message)
    //.sendMulticast(message)
    .then((response) => {
      console.log("succes response 1", response);
      if (response.failureCount > 0) {
        const failedTokens = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            console.log("response error =======>", resp);
            failedTokens.push(tokens[idx]);

            const error = resp.error.errorInfo.code;

            if (
              error === "messaging/invalid-registration-token" ||
              error === "messaging/registration-token-not-registered"
            ) {
              console.log("------- Removing invalid token --------");

              User.updateOne(
                { registrationTokenFCM: tokens[idx] },
                {
                  $pull: { registrationTokenFCM: tokens[idx] },
                },
                (err, res) => {
                  console.log("response pulling registrationTokenFCM", res);
                }
              );
            }
          }
        });
        console.log("List of tokens that caused failures: " + failedTokens);
        console.log("end sendMessageFCM");
      }
    });

  //FIXE: delete error tokens
  //if (error) {
  //if (error.code === 'messaging/invalid-registration-token' ||
  //error.code === 'messaging/registration-token-not-registered') {
  //tokensSnapshot.ref.child(tokens[index]).remove();
  //}
  //}
}

function removeSubscritionExpired(idUser, subscription, method) {
  console.log("removing expire subscription");
  updateSubscribeUser(idUser, subscription, method);
}

function updateSubscribeUser(idUser, subscription, method) {
  let query = "";
  if (idUser) {
    query = { _id: idUser };
  } else {
    query = { subscription: subscription };
  }
  // console.log("==============>", method, subscription)

  return new Promise((resolve, reject) => {
    if (method == "subscription") {
      Usuario.updateOne(
        query,
        { $push: { subscription: subscription } },
        function (err, usr) {
          if (err) reject(err);
          else {
            console.log("subscription save in user ", usr);
            resolve();
          }
        }
      );
    } else {
      Usuario.updateOne(
        query,
        { $pull: { subscription: subscription } },
        { new: true },
        function (err, usr) {
          if (err) reject(err);
          else {
            console.log("unsubscription in user ", usr);
            resolve();
          }
        }
      );
    }
  });
}

function sendNotification(idCompany, notificationDocument) {
  Usuario.findOne({ company: idCompany }, function (err, usr) {
    if (err) {
      reject(err);
    } else {
      console.log("user find to notification wbpush");
      let title = "Kombicar";
      // let body = notificationDocument.content[notificationDocument.content.length - 1].body;
      Messages.findOne({ _id: notificationDocument._id })
        .populate("content.sender", "name")
        .populate("content.receiver", "name")
        .exec(function (err, result) {
          if (result) {
            // console.log("resultado encontrado", result)
            let message = result.content[result.content.length - 1];
            message.type = result.type;
            message.subtype = result.subtype;
            message.title = message.body;
            console.log(message);
            let body = getBody(message);
            console.log(body);
            const payload = JSON.stringify({ title: title, body: body });
            let subscriptions = usr.subscription;
            //TODO: notificar a todos
            if (subscriptions.length > 0) {
              _.each(subscriptions, (subscription) => {
                webpush
                  .sendNotification(subscription, payload)
                  .then((res) => {
                    console.log("notification pushed", res);
                  })
                  .catch((err) => {
                    console.error("No se pudo nofificar: ", err.body);
                  });
              });
            } else {
              console.log("nothing to push");
            }
          } else {
            console.log("No se ha encuentra el message");
          }
        });
    }
  });
}

function getBody(item) {
  // console.log(item)
  let title = item.title;
  switch (item.subtype) {
    case "TOUR_OFFER_REJECT_DRIVER":
      title = "Invitación no aceptada por " + item.sender.name;
      break;
    case "BOOKED_CLIENT":
      title = item.title + " con " + item.sender.name;
      break;
    case "CR_BOOKED_CLIENT":
      title = item.title + " con " + item.sender.name;
      break;
    case "BOOKED_DRIVER":
      title = item.sender.name + " ha reservado tu viaje";
      break;
    case "CR_BOOKED_DRIVER":
      title = item.sender.name + " ha reservado una encomienda";
      break;
    case "BOOKING_REQ_DRIVER":
      title = item.sender.name + " ha solicitado viajar contigo";
      break;
    case "BOOKING_REQ_CANCELLED_DRIVER":
      title = item.sender.name + " ha cancelado su solicitud";
      break;
    case "CR_BOOKING_REQ_CANCELLED_DRIVER":
      title = item.sender.name + " ha cancelado su solicitud";
      break;
    case "CR_BOOKING_REQ_DRIVER":
      title = item.sender.name + " ha solicitado enviar encomienda";
      break;
    case "BOOKING_REQ_CLIENT":
      title = "Solicitud de viaje enviada al conductor " + item.sender.name;
      break;
    case "BOOKING_REQ_CANCELLED_USER":
      title =
        "Cancelación de solicitud de viaje al conductor " + item.sender.name;
      break;
    case "CR_BOOKING_REQ_CLIENT":
      title =
        "Solicitud de encomienda enviada al conductor " + item.sender.name;
      break;
    case "CR_BOOKING_REQ_CANCELLED_USER":
      title =
        "Cancelación de solicitud de encomienda al conductor " +
        item.sender.name;
      break;
    case "BOOKING_REJECT_CLIENT":
      title = "Reserva negada por el conductor " + item.sender.name;
      break;
    case "CR_BOOKING_REJECT_CLIENT":
      title =
        "Reserva de encomienda negada por el conductor " + item.sender.name;
      break;
    case "BOOKING_REJECT_DRIVER":
      title = "Reserva negada al viajero " + item.sender.name;
      break;
    case "CR_BOOKING_REJECT_DRIVER":
      title = "Reserva de encomienda negada al viajero " + item.sender.name;
      break;
    case "BOOKING_ACCEPT_DRIVER":
      title = "Aceptación de viaje al viajero " + item.sender.name;
      break;
    case "CR_BOOKING_ACCEPT_DRIVER":
      title = "Aceptación de encomienda al viajero " + item.sender.name;
      break;
    case "ID_VAL_SUCCESS":
      title = "Aceptación del doc. identidad";
      break;
    case "ID_VAL_REJECT":
      title = "Desaprobación del doc. identidad";
      break;
    case "LICENSE_VAL_SUCCESS":
      title = "Aceptación de la licencia de conducir";
      break;
    case "LICENSE_VAL_REJECT":
      title = "Desaprobación de la licencia de conducir";
      break;
    case "EVAL_REQ_CLIENT":
      title = "Deja una opinión a " + item.sender.name;
      break;
    case "EVAL_REQ_DRIVER":
      title = "Deja una opinión a " + item.sender.name;
      break;
    case "TOUR_CANCELLED_USER":
      title = "Viaje cancelado por el conductor " + item.sender.name;
      break;
    case "EVAL_RESULT":
      title = "Nueva opinión de " + item.sender.name;
      break;
    case "TOUR_OFFER_DRIVER":
      title = "Invitación enviada a " + item.sender.name;
      break;
    case "TOUR_OFFER_USER":
      title = item.sender.name + " te invita a su viaje";
      break;
    default:
      title = item.title;
      break;
  }
  return title;
}
