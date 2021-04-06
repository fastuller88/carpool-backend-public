'use strict';
var mongoose = require('mongoose');

Trayecto = mongoose.model('Trayectos');

exports.list_all_trayectos = function(req, res) {
  console.log('Intentando recuperar trayectos')
  Trayecto.find({}, function(err, trayecto) {
    if(err)
      res.send(err)
    res.json(trayecto)
   });
};
