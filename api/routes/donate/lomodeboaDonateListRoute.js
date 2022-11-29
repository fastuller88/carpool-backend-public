"use strict";
const roles = require("../../services/roles");
const middleware = require("../../services/middleware");

module.exports = function (app) {
  const lomodeboaDonateControllers = require("../../controllers/donate/lomodeboaDonateController");
  app
    .route("/lomodeboa/newdonate")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaDonateControllers.addDonate
    );
};
