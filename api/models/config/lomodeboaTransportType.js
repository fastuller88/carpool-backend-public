'use strict';
var mongoose = require('mongoose');  
var Schema = mongoose.Schema;

var TransportTypeSchema = new Schema({
  _id: String,
  tipo: String
});

module.exports = mongoose.model('TransportType', TransportTypeSchema);



