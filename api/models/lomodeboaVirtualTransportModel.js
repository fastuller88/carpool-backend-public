'use strict';
var mongoose = require('mongoose');  
var Schema = mongoose.Schema;

var VirtualTransportSchema = new Schema({
  id_horario: String,
  fecha_salida: String,
  numero_unidad: String,
  asientos: [{
  	numero_asiento : String,
  	tramo_reservado: [{
      tramo: String,    
  	  id_booking: String,
      is_comprado: Boolean   
  	}]
  }]
});

module.exports = mongoose.model('VirtualTransport', VirtualTransportSchema);



