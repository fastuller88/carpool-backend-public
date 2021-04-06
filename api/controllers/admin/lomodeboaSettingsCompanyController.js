"use strict";
var mongoose = require("mongoose");
const AccountingMethods = mongoose.model("Accounting_Methods");

exports.getAccountingMethodsByCountry = function(req, res) {
    console.log("Intentando obtener metodos de contabilidad");
    const country = req.params.country
    AccountingMethods.find({country: country},
        function(err, accountingMethods) {
            if (err)
                res.status(500).send({message:err})
            else
                res.status(200).send(accountingMethods)
        });

};

