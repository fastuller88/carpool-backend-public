"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
let pathImageLogo = "";
//const pathImageLogo = 'D:/ProjectsWeb/ext/bus/ProjectsWebextbus/static/img/upload/'
//const pathImageLogo = '/Users/terra/lomodeboa/frontend/upload'

if (process.env.NODE_ENV === "production") {
    pathImageLogo = "/usr/local/nginx/html/vayallevando.com/img/upload/";
} else {
    //pathImageLogo = "D:/ProjectsWeb/ext/bus/ProjectsWebextbus/upload/"
    pathImageLogo = "/Users/terra/lomodeboa/frontend/upload/";
}

let CompanyModel = mongoose.model("Companies_");


// var CronJob = require('cron').CronJob;  
// new CronJob('* * * * * *', function() {  
//     console.log('This is a test batch job started at ' + new Date());  
// }, null, true, '');  


exports.updatePrice = function(req, res) {
    const data = req.body;
    const companyId = data.companyId;
    const routeId = data.route;
    const prices = data.prices;
    let idRoute = mongoose.Types.ObjectId(routeId);
    const idPrice = mongoose.Types.ObjectId(prices[0]._id);
    let filtro = {
        $and: [{ _id: companyId }, { "routes._id": idRoute }]
    };
    console.log(
        "Intentando actualizar precios para company " +
        companyId +
        " en ruta " +
        routeId +
        " y precio " + idPrice
    );
    let query = { _id: companyId };
    _.each(prices, (price, index) => {
        //console.log(price.types)
        price._id = mongoose.Types.ObjectId(price._id);
        CompanyModel.updateOne(
            filtro, { $set: { "routes.$[route].tracks.$[track].prices.$[pri]": price } }, {
                arrayFilters: [{"route._id":idRoute},{ "pri._id": idPrice }, { "track.id": index }]
            },
            function(err, company) {
                if (err) {
                    console.log(err);
                    //res.status(500).send({ message: err });
                } else {
                    console.log(company);
                    if (prices.indexOf(price) + 1 == prices.length) res.status(200).send({ message: "OK" });
                }
            }
        );

    });

};
