'use strict';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var PlaceSchema = new Schema({
    lugar: {
        type: String,
    },
    tipo_lugar: {
        type: String,
    },
    country: {
        type: String,
    },
    address: String,
    county: {
        type: String,
    },
    name: {
        type: String,
    },
    coordenates: {
        longitud: {
            type: String
        },
        latitud: {
            type: String
        }
    }
});

module.exports = mongoose.model('Places', PlaceSchema);