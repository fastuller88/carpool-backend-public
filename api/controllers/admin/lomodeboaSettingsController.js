'use strict';
var uuid = require('uuid');
var mongoose = require('mongoose');
let Settings = mongoose.model('Settings');

exports.getSettings = function(req, res) {
    console.log("obteniendo settings")
    Settings.find({}, function(err, settings) {
        if (err)
            res.status(500).send(err)
        res.status(200).send(settings)
    });
}

