'use strict';
var mongoose = require('mongoose');

TransportType = mongoose.model('TransportType');

exports.getTransportType = function(req, res) {
  console.log('Intentando recuperar tipos de vehiculo');
  TransportType.find({}, function(err, records) {
    if(err)
      res.send(err)
    res.json(records);
   });
};