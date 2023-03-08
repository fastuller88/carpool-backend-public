const jwt = require("jwt-simple");
const moment = require("moment");
const config = require("../../config");
const roles = require("./roles");
let mongoose = require("mongoose");
const Users = mongoose.model("Users");

// exports.ensureAuthenticated = function(req, res, next) {
//   if(!req.headers.authorization) {
//     return res
//       .status(403)
//       .send({message: "Tu petición no tiene cabecera de autorización"});
//   }

//   var token = req.headers.authorization.split(" ")[1];
//   var payload = jwt.decode(token, config.SECRET_TOKEN);

//   if(payload.exp <= moment().unix()) {
//      return res
//       .status(401)
//         .send({message: "El token ha expirado"});
//   }
//   req.user = payload.sub;
//   next();
// }

// exports.ensureAuthenticated = function(req, res, next) {
//   console.log("++++++++++++++++++++rol+++++++++++++" + role);

//   const user = req.params.user
//   if(!req.headers.authorization) {
//     return res
//       .status(403)
//       .send({message: "Tu petición no tiene cabecera de autorización"});
//   }

//   var token = req.headers.authorization.split(" ")[1];
//   var payload = jwt.decode(token, config.SECRET_TOKEN);

//   if(payload.exp <= moment().unix()) {
//      return res
//       .status(401)
//         .send({message: "El token ha expirado"});
//   }

//   var query = { _id: user};

//   Usuario.findOne((query),
//    function(err, user) {
//     if(user.rol.indexOf(roles.admin) < 0 )
//       return res.status(401).send({message: "Usuario no permitido"});
//     else{
//       req.user = payload.sub;
//       next()
//     }
//   });

// ;
// }

exports.ensureAuthenticated = function (...allowed) {
  return (req, res, next) => {
    if (!req.headers.authorization) {
      console.log("authorization header missed");

      res
        .status(403)
        .send({ message: "Tu petición no tiene cabecera de autorización" });

      return;
    }

    var token = req.headers.authorization.split(" ")[1];

    console.log("verificando validez de token para servicio local");

    try {
      var payload = jwt.decode(token, config.SECRET_TOKEN);
    } catch (err) {
      return res.status(403).send({ message: err });
    }

    if (payload.exp <= moment().unix()) {
      console.log("xxxxx token expirado xxxxxxxxx");
      return res.status(401).send({ message: "El token ha expirado" });
    }

    var query = { token: token, status: "enable" };
    console.log("this is the query", query);
    const isAllowed = (role) => allowed.indexOf(role) > -1;

    console.log("query to find user by token", query);

    Users.findOne(query, function (err, user) {
      if (err) {
        console.log("Error al buscar");
        return res.status(401).send({ message: "Usuario no existe" });
      } else {
        if (user) {
          console.log("user found by token", user);
          //console.log(isAllowed(user.role))
          if (!isAllowed(user.role)) {
            console.log("Usuario no permitido");
            return res.status(401).send({ message: "Usuario no permitido" });
          } else {
            req.user = payload.sub;
            next();
          }
        } else {
          console.log("Usuario no existe");
          return res.status(401).send({ message: "Usuario no existe" });
        }
      }
    });
  };
};

exports.ensureAuthenticatedForRemote = function (...allowed) {
  return (req, res, next) => {
    if (!req.headers.authorization) {
      return res
        .status(403)
        .send({ message: "Tu petición no tiene cabecera de autorización" });
    }

    var token = req.headers.authorization.split(" ")[1];

    console.log("verificando token para servicio remoto");
    var payload = jwt.decode(token, config.SECRET_TOKEN);
    var query = { token: token, status: "enable" };
    const isAllowed = (role) => allowed.indexOf(role) > -1;
    Users.findOne(query, function (err, user) {
      if (err) {
        console.log("Error al buscar");
        return res.status(401).send({ message: "Usuario no existe" });
      } else {
        if (user) {
          //console.log(isAllowed(user.role))
          if (!isAllowed(user.role)) {
            console.log("Usuario no permitido");
            return res.status(401).send({ message: "Usuario no permitido" });
          } else {
            req.user = payload.sub;
            next();
          }
        } else {
          console.log("Usuario no existe");
          return res.status(401).send({ message: "Usuario no existe" });
        }
      }
    });
  };
};

// // middleware for doing role-based permissions
// exports.permit = function (...allowed) {
//   const isAllowed = role => allowed.indexOf(role) > -1;

//   // return a middleware
//   return (request, response, next) => {
//     console.log(request.user)
//     if (request.user && isAllowed(request.user.role))
//       next(); // role is allowed, so continue on the next middleware
//     else {
//       response.status(403).json({message: "Forbidden"}); // user is forbidden
//     }
//   }
// }
