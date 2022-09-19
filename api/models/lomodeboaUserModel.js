'use strict';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var UserSchema = new Schema({
  _id: {
    type: Schema.Types.ObjectId
  },
  name: {
    type: String,
    required: 'El nombre de usuario es requerido'
  },
  company: { type: Schema.Types.ObjectId, ref: 'Companies_' },
  phone: {
    type: String
  },
  email: {
    type: String,
    required: 'El email es neceario'
  },
  valid_email: {
    type: Boolean,
    default: false
  },
  password: {
    type: String,
    required: 'El password es necesaria'
  },
  date_creation: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    default: ['enable']
  },
  deactivated: [],
  role: String,
  token: Array,
  reset_password_token: {
    type: String
  },
  observations: String,
  place: {},
  subscription: {
    type: Array,
    default: []
  },
  registrationTokenFCM: Array
});

module.exports = mongoose.model('Users', UserSchema);
