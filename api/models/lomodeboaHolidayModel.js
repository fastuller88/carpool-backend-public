'use strict';
var mongoose = require('mongoose');  
var Schema = mongoose.Schema;

var HolidaySchema = new Schema({
  fecha_inicio: String,
  fecha_fin: String,
  lugar: String,
  nombre: String,
  imagen: String,
  fecha_value: String,
  descripcion: String
});

module.exports = mongoose.model('Holidays', HolidaySchema);



