'use strict';

var mongoose = require('mongoose');

var Schema = mongoose.Schema;

var HorarioSchema = new Schema({
  _id: Number,
  hora_salida: {
    type: String,
  },
  precio: {
    type: Number,
  },
  dias: {
    type: String,
  },
  tipo: {
    type: String,
  },
  duracion: {
    type: String,
  },
  isreserva: {
    type: Boolean,
  }
});

var TrayectoSchema = new Schema({
    _id: Number,
  ciudad_origen: {
    type: String,
  },
  lugar_origen: {
    type: String,
  },
  pais_origen: {
    type: String,
  },
  ciudad_destino: {
    type: String,
  },
  lugar_destino: {
    type: String,
  },
  pais_destino: {
    type: String,
  },
  via: {
    type: String,
  },
  horario: HorarioSchema
});


var CompanieSchema = new Schema({
  _id: Number,
  cooperativa: {
    type: String,
  },
  tipo: {
    type: String,
  },
  direccion: {
    type: String,
  },
  telefono: {
    type: String,
  },
  web: {
    type: String,
  },
  web_shop: {
    type: String,
  },
  trayecto: TrayectoSchema

});

module.exports = mongoose.model('Companies', CompanieSchema);
module.exports = mongoose.model('Trayectos', TrayectoSchema);
module.exports = mongoose.model('Horarios', HorarioSchema);