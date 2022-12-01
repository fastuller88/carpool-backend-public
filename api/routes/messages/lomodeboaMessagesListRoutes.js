"use strict";
const roles = require("../../services/roles");
var middleware = require("../../services/middleware");
module.exports = function (app) {
  var lomodeboaMessagesControllers = require("../../controllers/messages/lomodeboaMessagesController");
  app
    .route("/lomodeboa/newnotification")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.newNotification
    );
  app
    .route("/lomodeboa/setstatusmessages")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.checkExistUnReadMessages
    );
  app
    .route("/lomodeboa/usermessages")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.getMessagesByUser
    );
  app
    .route("/lomodeboa/message")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.getMessageById
    );
  app
    .route("/lomodeboa/setasread")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.setMessageAsRead
    );
  app
    .route("/lomodeboa/newchat")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.newChat
    );
  app
    .route("/lomodeboa/updatechat")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.updateChat
    );

  // app
  // 	.route('/lomodeboa/createupdatechat')
  // 	.post(middleware.ensureAuthenticated(roles.admin), lomodeboaMessagesControllers.createUpdateChat);

  app
    .route("/lomodeboa/writeto")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaMessagesControllers.writeTo
    );
};
