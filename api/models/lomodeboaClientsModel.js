'use strict';

var mongoose = require('mongoose');

var Schema = mongoose.Schema;

var PersonSchema = {}

var ClientSchema = {}

ClientSchema = new Schema({
    id_company: { type: Schema.Types.ObjectId, ref: 'Companies_' },
    name: String,
    last_name: String,
    email: String,
    identity_type: String,
    identity_number: String,    
});

module.exports = mongoose.model('Clients', ClientSchema);