'use strict';
//const moment = require('moment');
const moment = require('moment-timezone');
let mongoose = require('mongoose');
var _ = require('underscore');
var _l = require('lodash');
let Tour = mongoose.model('Tours');
let Payment = mongoose.model('Payments');
const config = require('../../config');
const helpers = require('./helpers');
var frontend = config.URLWEB;

exports.addShipmentToTour = function(req, res) {
    console.log("Intentando registrar encomienda")
    addShipmentToTour(req, res);


}

async function addShipmentToTour(req, res) {
    try {
        let data = req.body;
        // console.log(data);
        //TODO: TOMAR LA ZONA HORARIA DINAMICAMENTE DESDE LA COMPANY
        const utcDeparture = 'America/Guayaquil';
        const nowDate = moment().tz(utcDeparture).format();
        const dataCounter = { sequenceName: "shipments", companyId: mongoose.Types.ObjectId(data.companyId) };
        const counter = await helpers.getNextSequenceValuePromise(dataCounter);
        const tourId = data.tourId;
        data.shipmentId = new mongoose.Types.ObjectId();
        let cadena = Math.random().toString(36).substr(2, 5);
        const ticketCode = counter.sequence_value + "-" + cadena;
        let payment = await configPayment(data, nowDate)
        let shipment = await configShipment(data, nowDate, ticketCode, payment);
        let registerPayment = await registerInPayments(payment);
        const isPut = putShipmentIntoTour(tourId, shipment);
        res.status(200).send({ data: [shipment] });

    } catch (err) {
        console.log(err)
        res.status(500).send({ message: err });

    }

}

function configPayment(data, nowDate) {
    console.log("configurando payment");
    return new Promise((resolve, reject) => {
        let payment = {
            _id: new mongoose.Types.ObjectId(),
            date_created: nowDate,
            total: data.payment.total,
            status: 'successful',
            client: data.whoSend,
            channel: 'ventanilla',
            agent: mongoose.Types.ObjectId(data.payment.agent),
            id_company: mongoose.Types.ObjectId(data.companyId),
            detail: {
                whosend: data.whoSend,
                whoreceive: data.whoReceive,
                total: data.payment.total,
                id_ticket: data.shipmentId,
                id_tour: data.tourId,
                details: data.infoShipment.details,
                accounting: data.infoShipment.accounting
            }
        }
        resolve(payment);
    });
}

function configShipment(data, nowDate, ticketCode, payment) {
    console.log("configurando shipment");
    return new Promise((resolve, reject) => {
        let paymentParse = {
            _id:  new mongoose.Types.ObjectId(),
            id_payment: payment._id,
            channel: 'ventanilla',
            total: payment.total,
            status: 'successful'
        }

        let shipment = {
            _id: data.shipmentId,
            track: {
                cities: data.track.tramo,
                name: data.track.tramo_corto,
            },
            is_local_sale: true,
            is_payment: true,
            status: "in",
            date_created: nowDate,
            ticket_code: ticketCode,
            whosend: data.whoSend,
            whoreceive: data.whoReceive,
            seller: data.payment.agent,
            payments: [paymentParse]

        }
        resolve(shipment);

    });
}

function putShipmentIntoTour(tourId, shipment) {
    return new Promise((resolve, reject) => {
        Tour.updateOne({ _id: tourId }, { $push: { shipments: shipment } },
            (err, tours) => {
                if (err) {
                    console.log(err)
                    reject(false);
                } else {
                    console.log(tours)
                    resolve(true)
                }

            });
    });

}



// crea el documento de pago
//NOTE: cuando son multiples trayectos se recibira del mismo pasajero varios tickets
function registerInPayments(payment) {
    console.log("registrado payment de encomienda")
    return new Promise(function(resolve, reject) {
        Payment.insertMany(payment, function(err) {
            if (err) {
                console.log(err)
                reject()
            } else {
                resolve(true);
            }
        });

    });
}




//buscar todos los tickets de una empresa por rango de fechas
exports.findShipmments = function(req, res) {
    const data = req.body;
    let companyId = data.companyId
    let since = moment(data.since, "DD-MM-YYYY").isValid() ? moment(data.since, "DD-MM-YYYY").subtract(1, "days").format("YYYY-MM-DD") : '';
    let until = moment(data.until, "DD-MM-YYYY").isValid() ? moment(data.until, "DD-MM-YYYY").add(1, "days").format("YYYY-MM-DD") : '';
    let trackName = data.track;
    let whoSendName = data.whoSendName;
    let whoSendId = data.whoSendId;
    let whoReceiveName = data.whoReceiveName;
    let whoReceiveId = data.whoReceiveId;
    let agentName = data.agent;
    let code = data.code;
    let tourId = data.tour;
    let shortdate = moment(data.shortdate, "DD-MM-YYYY").isValid() ? moment(data.shortdate, "DD-MM-YYYY").subtract(1, "days").format("YYYY-MM-DD") : '';
    let shortdateF = moment(data.shortdateF, "DD-MM-YYYY").isValid() ? moment(data.shortdateF, "DD-MM-YYYY").add(1, "days").format("YYYY-MM-DD") : '';
    let numberUnity = data.unity;
    console.log('Intentando recuperar shipments de una empresa entre' + since + ' y ' + until + ' o ' + shortdate + ' y ' + shortdateF);
    let filter = []
    filter.push({ "id_company": companyId })

    if (tourId != "") filter.push({ "_id": mongoose.Types.ObjectId(tourId) })
    if (since != "" && until != "" & tourId == "") filter.push({ "shipments.date_created": { $gt: since, $lt: until } })
    if (shortdate != "" && shortdateF != "" & tourId == "") filter.push({ "route.tracks.shortdate": { $gt: shortdate, $lt: shortdateF } })
    if (trackName != "") filter.push({ "shipments.track.name`": trackName })
    if (numberUnity != "") filter.push({ "unity.number": numberUnity })
    if (code != "") filter.push({ "shipments.ticket_code": { $regex: code + ".*", $options: "i" } })
    if (whoSendId != "") filter.push({ "shipments.whosend.identity_number": { $regex: whoSendId + ".*", $options: "i" } })
    if (whoReceiveId != "") filter.push({ "shipments.whoreceive.identity_number": { $regex: whoReceiveId + ".*", $options: "i" } })
    if (whoSendName != "") {
        filter.push({
            $or: [
                { "shipments.whosend.name": { $regex: whoSendName + ".*", $options: "i" } },
                { "shipments.whosend.last_name": { $regex: whoSendName + ".*", $options: "i" } }
            ]

        });
    }
    if (whoReceiveName != "") {
        filter.push({
            $or: [
                { "shipments.whoreceive.name": { $regex: whoReceiveName + ".*", $options: "i" } },
                { "shipments.whoreceive.last_name": { $regex: whoReceiveName + ".*", $options: "i" } }
            ]

        });
    }


    console.log(filter)

    Tour.find({ $and: filter }).populate('shipments.seller', 'name place').populate('id_company', 'name adress logo domain terms_service legal_name number_identification phone')
        .exec(function(err, data) {
            //console.log(data)
            if (err) {
                console.log(err);
                res.status(200).send({ message: err })
            } else {
                let listShipment = [];
                if (data.length > 0) {
                    const tour0 = data[0];
                    let tourParse = {
                        date: tour0.date,
                        shortdate: tour0.shortdate,
                        departure: tour0.departure,
                        unity: tour0.unity,
                        driver: tour0.driver,
                        route: tour0.route
                    }
                    _.each(data, (tour) => {
                        _.each(tour.shipments, shi => {
                            let shipment = JSON.parse(JSON.stringify(shi));
                            shipment.unity = tour.unity;
                            shipment.id_tour = tour._id;
                            let track = _.filter(tour.route.tracks, track => {
                                if (track.tramo_extendido == shipment.track.name)
                                    return track
                            });
                            shipment.departure = track[0] ? track[0].departure : '';
                            shipment.shortdate = track[0] ? track[0].shortdate : '';
                            shipment.route = tour.route;
                            let dateBooking = moment(shipment.date_created, "YYYY-MM-DD");
                            let isBetween = dateBooking.isBetween(moment(since, "YYYY-MM-DD"), moment(until, "YYYY-MM-DD"));
                            let dateShortDate = moment(shipment.shortdate, "YYYY-MM-DD");
                            let isBetweenDeparture = dateShortDate.isBetween(moment(shortdate, "YYYY-MM-DD"), moment(shortdateF, "YYYY-MM-DD"));
                            let isTrack = trackName == "" ? true : (trackName == shipment.track.name)
                            let isUnity = numberUnity == "" ? true : tour.unity.number == numberUnity;
                            let fullNameWhoSend = 'Temporal';
                            if (shipment.whosend)
                                fullNameWhoSend = shipment.whosend.name + ' ' + shipment.whosend.last_name;
                            let isWhoSendName = whoSendName == "" ?
                                true : (fullNameWhoSend.toLowerCase().indexOf(whoSendName.toLowerCase()) > -1);


                            let fullNameWhoReceive = 'Temporal';
                            if (shipment.whoreceive)
                                fullNameWhoReceive = shipment.whoreceive.name + ' ' + shipment.whoreceive.last_name;
                            let isWhoReceiveName = whoReceiveName == "" ?
                                true : (fullNameWhoReceive.toLowerCase().indexOf(whoReceiveName.toLowerCase()) > -1);

                            let fullNameSeller = shipment.seller ? shipment.seller.name : 'Temporal';
                            let isAgent = agentName == "" ?
                                true : (fullNameSeller.toLowerCase().indexOf(agentName.toLowerCase()) > -1);

                            let isCode = code == "" || !shipment.ticket_code ?
                                true : (shipment.ticket_code.toLowerCase().indexOf(code.toLowerCase()) > -1);

                            let isWhoSendId = whoSendId == "" ?
                                true : (shipment.whosend.identity_number.toLowerCase().indexOf(whoSendId.toLowerCase()) > -1);

                            let isWhoReceiveId = whoReceiveId == "" ?
                                true : (shipment.whoreceive.identity_number.toLowerCase().indexOf(whoReceiveId.toLowerCase()) > -1);

                            let isTour = tourId == "" ? true : tour._id == tourId;
                            if (tour._id == tourId || (since == "" && until == "")) isBetween = true;
                            if (tour._id == tourId || (shortdate == "" && shortdateF == "")) isBetweenDeparture = true;
                            if (isBetween && isBetweenDeparture && isTrack && isWhoSendName && isWhoReceiveName && isCode && isTour && isAgent && isUnity && isWhoSendId && isWhoReceiveId) {
                                // copia profunda de un objeto
                                let dataParse = JSON.parse(JSON.stringify(shipment));
                                let currency = tour.route.tracks[0].prices.currency;
                                dataParse.company = tour.id_company;
                                dataParse.company.logo = frontend + tour.company.logo;
                                dataParse.currency = currency;
                                dataParse.driver = tour.driver;
                                listShipment.push(dataParse);
                            }

                        });

                        if (data.indexOf(tour) + 1 == data.length) {

                            if (listShipment.length > 0) {
                                let attrSort = tourId == '' ? 'date_created' : 'number'
                                let resultado_ordenado = sortByKey(listShipment, attrSort);
                                if (attrSort != 'number')
                                    resultado_ordenado = resultado_ordenado.reverse();

                                //console.log(resultado_ordenado);

                                res.status(200).send({ data: resultado_ordenado, tour: tourParse });


                            } else {
                                console.log("enviar solo el tour")
                                res.status(200).send({ data: [], tour: tourParse });
                            }
                        }
                    });
                } else {
                    console.log("enviar vacio")
                    res.status(200).send({ data: [], tour: [] });
                }
            }
        });
};


function sortByKey(array, key) {
    return array.sort(function(a, b) {
        let x = a[key];
        let y = b[key];
        return ((x < y) ? -1 : ((x > y) ? 1 : 0));
    });
}