"use strict";
const roles = require("../services/roles");
var middleware = require("../services/middleware");

module.exports = function (app) {
  var lomodeboaUserListController = require("../controllers/lomodeboaUserListController");

  app.route("/lomodeboa/loginfb").post(lomodeboaUserListController.loginFB);

  // delete account all data of a user
  app
    .route("/lomodeboa/admin/account/delete")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaUserListController.deleteAccount
    );

  //Reset Password with token
  app
    .route("/lomodeboa/user/auth/reset")
    .post(lomodeboaUserListController.reset_password_token);

  //Reset Password
  app
    .route("/lomodeboa/user/auth/reset_password/:email")
    .get(lomodeboaUserListController.reset_password);

  //Usuarios
  app
    .route("/lomodeboa/user/auth/:email/:password/:registrationToken")
    .get(lomodeboaUserListController.verificar_usuario);

  app
    .route("/lomodeboa/user/auth/validar_email/:email")
    .get(lomodeboaUserListController.verificar_email_existe);

  //verificar si ya existe la ci
  app
    .route("/lomodeboa/user/checkIdetificationDocument/:idetificationDocument")
    .get(lomodeboaUserListController.checkIdetificationDocument);

  app
    .route("/lomodeboa/user/auth/:email")
    .get(lomodeboaUserListController.verificar_usuario_email);

  //verificar si ya existe el dominio
  app
    .route("/lomodeboa/user/auth/domain/name/:domain")
    .get(lomodeboaUserListController.isDomainTaked);

  // crear usuario y company cuando crea la cuenta
  app
    .route("/lomodeboa/user")
    .post(lomodeboaUserListController.createUserAndCompany);

  //recuperar usuario por token
  app
    .route("/lomodeboa/user/token/:token/:registrationToken")
    .get(lomodeboaUserListController.getUserByToken);

  //Obtener todos los usuarios de una empresa
  app
    .route("/lomodeboa/users/:company")
    .get(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaUserListController.getUsers
    );

  app
    .route("/lomodeboa/user/new")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaUserListController.createUser
    );

  app
    .route("/lomodeboa/user/update")
    .post(
      middleware.ensureAuthenticated(roles.admin),
      lomodeboaUserListController.updateUser
    );
  //logut (quitar token)
  app
    .route("/lomodeboa/user/logout/:token/:registrationToken")
    .get(lomodeboaUserListController.logout);
};
