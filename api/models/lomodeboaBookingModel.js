'use strict';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var BookingSchema = new Schema({
  id_horario: String,
  fecha_salida: String,
  hora_salida: String,
  hora_llegada: String,
  nombre_cooperativa: String,
  ciudad_origen: {
    type: String,
  },
  direccion_origen: {
    type: String,
  },
  pais_origen: {
    type: String,
  },
  ciudad_destino: {
    type: String,
  },
  direccion_destino: {
    type: String,
  },
  pais_destino: {
    type: String,
  },
  tramo: String,
  via: {
    type: String,
  },
  precio: Number,
  duracion: String,
  logo: String,
  valor_servicio: Number,
  numero_personas: Number,
  asientos: Array,
  created_date: {
    type: Date,
    default: Date.now
  },
  tiempo_fin: Number
});

module.exports = mongoose.model('Booking', BookingSchema);



