'use strict';
//const service = require ('../services/index');
var uuid = require('uuid');
var mongoose = require('mongoose');
const moment = require('moment-timezone');
var services = require('../../services/');
moment.locale('es');
const axios = require("axios");
var _ = require('underscore');
const contentMail = require('../../services/contentMail')
var mail = require('../../services/mail');
const config = require('../../../config');
var URLIMGEMAIL = config.URLIMGEMAIL;
var URL = config.URL;
var mailCodes = require('../../../config/mailnotification_codes.json');
var documentStatus = require('../../../config/documentStatus.json');

let Booking = mongoose.model('External_Booking');
let Payouts = mongoose.model('Payouts');
let Sales = mongoose.model('Sales');
let Tour = mongoose.model('Tours');
let Payments = mongoose.model('Payments');
const answerCodes = require('../../../config/answer_codes.json');

exports.checkOverlpaBooking = function(req, res) {
    console.log("servicio checkOverlpaBooking")
    isOverlapBooking(req.body).then(response => {
        console.log("Respose chec to send ", response)
            // if(response.)
        res.status(200).send(response)
    })
}

async function isOverlapBooking(data) {
    let overlapTour = true;
    let userExistInTour = true;
    try {
        console.log("Verificado si isOverlapBooking para client ", data.idClient);
        let typeOverlap = ''
        userExistInTour = await checkUserExistInTourForExternalBooking(data);
        if (!userExistInTour) {
            overlapTour = await checkOverlapTour(data)
        }
        let result = userExistInTour || overlapTour;
        return { isOverlapBooking: result, type: "ok" };
    } catch (e) {
        console.log("ERROR====================>", e);
        // return { isOverlapBooking: true, message: "Viaje solapado. No puede reservar" };
        let type = userExistInTour && overlapTour ? "bookingInTour" : (overlapTour ? 'overlapTour' : 'ok');
        return { isOverlapBooking: e, type: type };

    }
}


function checkUserExistInTourForExternalBooking(data) {
    let idClient = mongoose.Types.ObjectId(data.idClient); //id Company
    let idTour = mongoose.Types.ObjectId(data.idTour);

    console.log("checking if user exits in tour ", idTour, " para cliente ", idClient)
    return new Promise(function(resolve, reject) {
        let filter = {
            $and: [
                { "client.company": idClient },
                { "status": { $in: ['valid', 'pending'] } },
                { "tickets.company_affiliate.tour._id": idTour },
            ]
        }
        Booking.find(filter,
            (err, booking) => {
                if (err) {
                    console.log(err);
                    console.log("Algo salio mal ", err)
                    reject(false)
                } else {
                    if (booking.length > 0) {
                        // console.log(booking)
                        console.log("Usuario " + idClient + " encontrado en el tour " + idTour + " con booking en estado valid o pending")
                        reject(true)
                    } else {
                        console.log("Usuario " + idClient + " no existe en el tour " + idTour + " con booking en estado valid o pending")
                        resolve(false)
                    }
                }
            });
    });
}

function checkOverlapTour(data) {
    let idClient = mongoose.Types.ObjectId(data.idClient);
    let idTrack = data.idTrack;
    let idTour = mongoose.Types.ObjectId(data.idTour);

    const utcDeparture = 'America/Guayaquil';
    let nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
    console.log("verificando checkOverlapTour para tour: ", idTour)
    return new Promise(function(resolve, reject) {
        Tour.findOne({ _id: idTour }).exec((err, tour) => {
            if (err) {
                reject(false)
            } else {
                if (tour) {
                    // console.log("tour encontrado ", tour)
                    const utcDeparture = tour.route.tracks[idTrack].lugar_origen.timezone ? tour.route.tracks[idTrack].lugar_origen.timezone.zoneName : 'America/Guayaquil';
                    //TODO: verificar bien este nowdate para otros utcs
                    let nowDate = moment().tz(utcDeparture).format("YYYY-MM-DD");
                    let departureTour = moment(`${tour.route.tracks[idTrack].shortdate} ${tour.route.tracks[idTrack].departure}`, "YYYY-MM-DD HH:mm").tz(utcDeparture)
                    let filter = {
                        $and: [
                            { "client.company": idClient },
                            { "tickets.company_affiliate.tour.date_departure": { "$gte": nowDate } },
                        ]
                    }
                    Booking.find(filter,
                        (err, bookings) => {
                            if (err) {
                                console.log(err);
                                console.log("Bookings no obtenidos")
                                resolve(false);
                            } else {
                                console.log("Booking resultado", bookings)
                                let bookingsOverlap = _.filter(bookings, booking => {
                                    let departure = moment(`${booking.tickets[0].company_affiliate.tour.date_departure} ${booking.tickets[0].company_affiliate.tour.time_departure}`, "YYYY-MM-DD HH:mm").tz(booking.tickets[0].company_affiliate.tour.track.departure.timezone.zoneName)
                                    let arrival = moment(departure).add(booking.tickets[0].company_affiliate.tour.duration_hours, "hour").add(booking.tickets[0].company_affiliate.tour.duration_minutes, "minutes");
                                    let isBetween = departureTour.isBetween(departure, arrival);
                                    console.log(departureTour.format(), " is isBetween ", departure.format(), " - ", arrival.format(), ' ', isBetween);
                                    return isBetween
                                        // console.log(departureBooking.format())
                                })
                                if (bookingsOverlap.length > 0) {
                                    reject(true)
                                } else {
                                    resolve(false);
                                }
                                // resolve(bookingsOverlap.length > 0)
                            }
                        });
                } else {
                    console.log('Error: ' + answerCodes.TOUR_NOT_FOUND.message);
                    // resolve(answerCodes.TOUR_NOT_FOUND.message);
                    resolve(false)
                }
            }
        });



        // tickets.company_affiliate.tour._id
        // tickets.company_affiliate.tour.date_departure
        // tickets.company_affiliate.tour.time_departure
        // tickets.company_affiliate.tour.arrival_time


    });
}


function checkReqStatusBooking(req) {
    return new Promise((resolve, reject) => {
        console.log('Verificado Req Status Booking');
        const data = req.body;
        let idTour = data.idTour;
        let idBooking = data.idBooking;
        let filter = {
            $and: [
                { "_id": idTour },
            ]
        };
        console.log("check estatus request booking");
        Tour.findOne(filter,
            (err, tour) => {
                if (err) {
                    console.log("Error no se encuentran resultados")
                    resolve({ status: 'reponsed' })
                } else {
                    if (tour) {
                        let counter = 0;
                        let totalSeats = tour.seats.length;
                        let seats = tour.seats;
                        let boxes = tour.boxes;
                        let folders = tour.folders;
                        let statusRsponse = 'responsed'

                        _.each(seats, seat => {
                            _.each(seat.booking_tracks, bkt => {
                                if (bkt.id_booking == idBooking && bkt.req_status == 'sent' && bkt.status == 'paid') {
                                    counter++
                                }
                                statusRsponse = bkt.id_booking == idBooking ? bkt.req_status : statusRsponse;
                            })
                        })

                        _.each(boxes, box => {
                            _.each(box.booking_tracks, bkt => {
                                if (bkt.id_booking == idBooking && bkt.req_status == 'sent' && bkt.status == 'paid') {
                                    counter++
                                }
                                statusRsponse = bkt.id_booking == idBooking ? bkt.req_status : statusRsponse;
                            })
                        })

                        _.each(folders, folders => {
                            _.each(folders.booking_tracks, bkt => {
                                if (bkt.id_booking == idBooking && bkt.req_status == 'sent' && bkt.status == 'paid') {
                                    counter++
                                }
                                statusRsponse = bkt.id_booking == idBooking ? bkt.req_status : statusRsponse;
                            })
                        })

                        console.log(`"cccc=================== ${counter} =======================cccc`)

                        if (counter > 0) {
                            console.log("Se encuentran resultados", statusRsponse)
                            resolve({ status: 'unresponsed', type: statusRsponse })
                        } else {
                            console.log("No se encuentran resultados", statusRsponse)
                            resolve({ status: 'responsed', type: statusRsponse })
                        }

                    } else {
                        console.log("No se encuentran resultdos", statusRsponse)
                        resolve({ status: 'responsed', type: statusRsponse })
                    }
                }
            }
        );

    });
}

exports.checkReqStatusBooking = function(req, res) {
    checkReqStatusBooking(req).then(response => {
        res.status(200).send(response)
    }).catch(err => {
        res.status(500).send({ status: 'error' })
    });
}


exports.responseRequestBooking = function(req, res) {
    checkReqStatusBooking(req).then(response => {
        if (response.status == 'unresponsed') {
            console.log("responseRequestBooking")
            let data = req.body;
            responseRequestBooking(data, res)
        } else {
            console.log("ya esta respondida")
            res.status(500).send(response)
        }
    }).catch(err => {
        res.status(500).send(response)
    });

}


exports.booking = function(req, res) {
    let data = req.body;
    data.departure = data.tour.departure + ' ' + moment(data.tour.shortdate, "YYYY-MM-DD").format("ddd D MMM");
    data.url = URLIMGEMAIL;
    data.link = URL;
    console.log(data)
    console.log('++++++++++++++' + data.url)
    booking(data, res);
}

async function booking(data, res) {
    try {
        console.log("++++++++++++++Iniciando prceso booking+++++++++++", data);
        let userExistInTour = await checkUserExistInTourForExternalBooking({ idTour: data.tourId, idClient: data.companyId, idTrack: data.idTrack });
        let overlapTour = await checkOverlapTour({ idTour: data.tourId, idClient: data.companyId, idTrack: data.idTrack })
        let resPay = await tryPay(data); // unnecesary now it could be commented
        
        data.sender = data.sender; //Comment because we dont have sender
        // let settingIdApp = await getSetting("id_app", data);
        // data.sender = settingIdApp[0].value;
        console.log("--------------------- id sender vaya " + data.sender)
        console.log("--------------------- id affiliate " + data.affiliate.id)
        let bookingInCompany = await bookingInCompanyAffiliated(data);
        let bookingOwnCompany = await registerBookingInOwnCompany(data, bookingInCompany.data);
        let sale = await registerSale(bookingOwnCompany, data.affiliate);
        let payout = await registerPayouts(bookingOwnCompany, data.affiliate);
        let idBooking = bookingInCompany.data[0].id_booking
        data.idBooking = idBooking
        let users = [];

        if (data.automatic_booking && data.typeBooking == 'packages') {
            console.log("---------------------->Automatic booking && packaeges")
            users = await populateNotifications(data, ['CR_BOOKED_DRIVER', 'CR_BOOKED_CLIENT'])
        } else if (!data.automatic_booking && data.typeBooking == 'packages') {
            console.log("---------------------->No automatic booking && packaeges")
            users = await populateNotifications(data, ['CR_BOOKING_REQ_DRIVER', 'CR_BOOKING_REQ_CLIENT'])
        } else if (data.automatic_booking && data.typeBooking == 'passanger') {
            console.log("---------------------->Automatic booking && passanger")
            users = await populateNotifications(data, ['BOOKED_DRIVER', 'BOOKED_CLIENT'])
        } else if (!data.automatic_booking && data.typeBooking == 'passanger') {
            console.log("---------------------->No Automatic booking && passanger")
            users = await populateNotifications(data, ['BOOKING_REQ_DRIVER', 'BOOKING_REQ_CLIENT'])
        }
        let notifyDriver = await notify(users[0]);
        let notifyClient = await notify(users[1]);
        // let content = await createContentEmail(data, bookingInCompany.data);
        if (data.automatic_booking) {
            try {
                // mail.enviarMail(content);
            } catch (err) {
                console.log(err)
            }
        }
        res.status(200).send({ message: 'OK', data: bookingInCompany.data, notify: notifyClient });
    } catch (e) {
        console.log(e)
        res.status(500).send({ message: e })
    }

}

async function responseRequestBooking(data, res) {
    //FIXME: validar que no este contestado, solo se puede contestar una vez

    try {
        let whoCancel = data.status == 'reject-client' ? 'client' : 'driver';
        data.whoCancel = whoCancel;
        console.log('************************CANCEL REQ********************* FOR: ', whoCancel);
        console.log("update tour to " + data.status, data);
        let result = {}
        let resultUpdateBooking = await updateExternalBooking(data);
        data.status = data.status == 'reject-client' ? 'reject' : data.status;
        let resultUpdatePayment = await updatePayment(data);
        let resultUpdatePayouts = await updatePayouts(data);
        let users = []
        if (data.status == 'ok') {
            if (data.typeBooking == 'packages') {
                result = await updateBoxes(data)
                result = await updateFolders(data)
                users = await populateNotificationsResponseRequest(data, ['CR_BOOKING_ACCEPT_DRIVER', 'CR_BOOKED_CLIENT'])
            } else {
                result = await updateTour(data)
                users = await populateNotificationsResponseRequest(data, ['BOOKING_ACCEPT_DRIVER', 'BOOKING_ACCEPT_CLIENT'])
            }
        } else {
            if (data.typeBooking == 'packages') {
                result = await updateBoxes(data)
                result = await updateFolders(data)
                if (whoCancel == 'driver') {
                    users = await populateNotificationsResponseRequest(data, ['CR_BOOKING_REJECT_DRIVER', 'CR_BOOKING_REJECT_CLIENT'])
                } else {
                    console.log("cancelar por el cliente")
                    users = await populateNotificationsResponseRequest(data, ['CR_BOOKING_REQ_CANCELLED_DRIVER', 'CR_BOOKING_REQ_CANCELLED_USER'])
                }
            } else {
                result = await updateTour(data)
                if (whoCancel == 'driver') {
                    users = await populateNotificationsResponseRequest(data, ['BOOKING_REJECT_DRIVER', 'BOOKING_REJECT_CLIENT'])
                } else {
                    console.log("cancelar viaje por el cliente")
                    users = await populateNotificationsResponseRequest(data, ['BOOKING_REQ_CANCELLED_DRIVER', 'BOOKING_REQ_CANCELLED_USER'])
                }
            }
        }
        let notifyDriver = await notify(users[0]);
        let notifyClient = await notify(users[1]);
        res.status(200).send({ result })
    } catch (e) {
        console.log(e)
        res.status(500).send({ message: e })
    }
}


async function automaticRejectedBooking(data) {

    console.log("update tour to " + data.status, data);
    try {
        let result = {}
        let resultUpdateBooking = await updateExternalBooking(data);
        let resultUpdatePayment = await updatePayment(data);
        let resultUpdatePayouts = await updatePayouts(data);
        if (data.typeBooking == 'packages') {
            result = await updateBoxes(data)
            result = await updateFolders(data)
        } else {
            result = await updateTour(data)
        }
        return true

    } catch (e) {
        console.log(e)
        return false

    }
}

exports.automaticRejectedBooking = automaticRejectedBooking;

function updateTour(data) {
    let isPayment = data.status == 'ok' ? true : false;
    let reqStatus = data.status == 'ok' ? 'ok' : 'reject';
    let statusBkt = data.status == 'ok' ? 'paid' : 'cancelled';
    let idTour = data.idTour;
    let idBooking = data.idBooking;
    console.log("update tour to ", statusBkt, reqStatus);
    return new Promise((resolve, reject) => {
        Tour.updateOne({ _id: idTour }, {
                $set: {
                    "seats.$[].booking_tracks.$[bkt].status": statusBkt,
                    "seats.$[].booking_tracks.$[bkt].req_status": reqStatus,
                }
            }, {
                arrayFilters: [
                    { "bkt.id_booking": idBooking }
                ]
            },
            (err, tour) => {
                if (err) {
                    console.log(err);
                    console.log("problems status in company updating")
                    reject(err);
                } else {
                    console.log("status in company updated")
                    resolve(true)
                }
            }
        );
    });
}


function updateBoxes(data) {
    let isPayment = data.status == 'ok' ? true : false;
    let reqStatus = data.status == 'ok' ? 'ok' : 'reject';
    let statusBkt = data.status == 'ok' ? 'paid' : 'cancelled';
    let idTour = data.idTour;
    let idBooking = data.idBooking;
    console.log("update tour to ", statusBkt, reqStatus);
    return new Promise((resolve, reject) => {
        Tour.updateOne({ _id: idTour }, {
                $set: {
                    "boxes.$[].booking_tracks.$[bkt].status": statusBkt,
                    "boxes.$[].booking_tracks.$[bkt].req_status": reqStatus,
                }
            }, {
                arrayFilters: [
                    { "bkt.id_booking": idBooking }
                ]
            },
            (err, tour) => {
                if (err) {
                    console.log(err);
                    console.log("problems status in company updating")
                    reject(err);
                } else {
                    console.log("status in company updated")
                    resolve(true)
                }
            }
        );
    });
}

function updateFolders(data) {
    let isPayment = data.status == 'ok' ? true : false;
    let reqStatus = data.status == 'ok' ? 'ok' : 'reject';
    let statusBkt = data.status == 'ok' ? 'paid' : 'cancelled';
    let idTour = data.idTour;
    let idBooking = data.idBooking;
    console.log("update tour to ", statusBkt, reqStatus);
    return new Promise((resolve, reject) => {
        Tour.updateOne({ _id: idTour }, {
                $set: {
                    "folders.$[].booking_tracks.$[bkt].status": statusBkt,
                    "folders.$[].booking_tracks.$[bkt].req_status": reqStatus,
                }
            }, {
                arrayFilters: [
                    { "bkt.id_booking": idBooking }
                ]
            },
            (err, tour) => {
                if (err) {
                    console.log(err);
                    console.log("problems status in company updating")
                    reject(err);
                } else {
                    console.log("status in company updated")
                    resolve(true)
                }
            }
        );
    });
}


function updateExternalBooking(data) {
    // let status = data.status == 'ok' ? 'valid' : (data.status == 'reject-client' ? documentStatus.CANCELLEDUSER : 'cancelled');
    let status = 'null';

    console.log('DATA STATUS TEST: ', data.status)
    switch (data.status) {
        case 'ok':
            status = 'valid';
            break;
        case 'reject-client':
            status = documentStatus.CANCELLEDUSER;
            break;
        case 'reject-auto':
            status = documentStatus.REJECTAUTO;
            break;
        case 'reject':
            status = documentStatus.REJECT;
            break;
        default:
            status = documentStatus.CANCELLED;
            break;
    }


    let idBooking = data.idBooking;
    let idTour = mongoose.Types.ObjectId(data.idTour);
    console.log("update external booking to ", idBooking, status);
    let filter = {
        $and: [
            { "id_booking": idBooking },
            { "tickets.company_affiliate.tour._id": idTour },
        ]
    }
    return new Promise((resolve, reject) => {
        Booking.updateOne(filter, {
                $set: {
                    "status": status,
                }
            },
            (err, booking) => {
                if (err) {
                    console.log(err);
                    console.log("problems status in booking updating")
                    reject(err);
                } else {
                    console.log("status in booking updated")
                    console.log(booking)
                    resolve(true)
                }
            }
        );
    });
}

function updatePayment(data) {
    let status = data.status == 'ok' ? 'valid' : 'cancelled';
    let idBooking = data.idBooking;
    let idTour = mongoose.Types.ObjectId(data.idTour);
    console.log("update payment to ", idBooking, status);
    let filter = {
        $and: [
            { "id_booking": idBooking },
            { "detail.id_tour": idTour },
        ]
    }
    return new Promise((resolve, reject) => {
        Payments.updateOne(filter, {
                $set: {
                    "status": status,
                }
            },
            (err, payment) => {
                if (err) {
                    console.log(err);
                    console.log("problems status in paymente updating")
                    reject(err);
                } else {
                    console.log("status in paymente updated")
                    console.log(payment)
                    resolve(true)
                }
            }
        );
    });
}

function updatePayouts(data) {
    let status = data.status == 'ok' ? 'valid' : 'cancelled';
    let idBooking = data.idBooking;
    console.log("update payout to ", idBooking, status);
    let filter = {
        $and: [
            { "code_booking": idBooking },
            { "tour": data.idTour },
        ]
    }
    return new Promise((resolve, reject) => {
        Payouts.updateOne(filter, {
                $set: {
                    "status": status,
                }
            },
            (err, payouts) => {
                if (err) {
                    console.log(err);
                    console.log("problems status in payout updating")
                    reject(err);
                } else {
                    console.log("status in payout updated")
                    console.log(payouts)
                    resolve(true)
                }
            }
        );
    });
}



function getSetting(name, data) {
    console.log("get setting " + name)
    return new Promise((resolve, reject) => {
        const config = {
            headers: {
                Authorization: 'Bearer ' + data.token
            }
        }
        axios.get(data.url_service + 'admin/settings', config)
            .then(response => {
                console.log("**************************** setting recuperado *************************")
                let setting = _.filter(response.data, setting => {
                    return setting.name == name
                });
                resolve(setting);
            })
            .catch(e => {
                const message = "no se pudo recueprar setting";
                console.log(e)
                reject(message);
            })
    });
}



function notify(data) {
    return new Promise((resolve, reject) => {
        console.log("intentar enviar notifications company " + data.receiver);
        const config = {
            headers: {
                Authorization: 'Bearer ' + data.token
            }
        }
        axios.post(data.url_service + 'newnotification', data, config)
            .then(response => {
                console.log("Notificacion enviada")
                resolve(response.data);
            })
            .catch(e => {
                console.log(e)
                const message = "no se pudo notificar";
                reject(message);
            })

    });
}


function tryPay(data) {
    return new Promise((resolve, reject) => {
        console.log("Intentar pagar")
            // console.log(data)
        const config = {
            headers: {
                Authorization: 'Bearer ' + data.serviceTour.token_service
            }
        }
        resolve("Pago exitoso")

    });
}

function bookingInCompanyAffiliated(data) {
    return new Promise((resolve, reject) => {
        console.log("intentar  booking en company " + data.tour.company.name);
        const config = {
            headers: {
                Authorization: 'Bearer ' + data.token
            }
        }
        data.payment.total = data.payment.subTotal;
        console.log("token de usuario que solicita la reserva " + data.token);
        let srevicePayment = data.typeBooking == 'packages' ? 'admin/booking/pay/packages' : 'admin/seat/booking/pay'
        axios.post(data.url_service + srevicePayment, data, config)
            .then(response => {
                console.log("se pudo reservar en la company")
                resolve(response.data);

            })
            .catch(e => {
                const message = "no se pudo reservar en la company";
                reject(message);
            })
    });
}



function registerBookingInOwnCompany(data, passangers) {
    return new Promise((resolve, reject) => {
        console.log("intentar  registar booking en buscarfly para " + data.tour.company.name);
        const idBooking = passangers[0].id_booking;
        const utcOwnCompany = 'America/Guayaquil';
        const now = moment().tz(utcOwnCompany).format();
        const payer = data.payment.payer;
        const company = data.tour.company;
        const tour = data.tour;
        const payment = data.payment;
        const idCompanyAffiliate = data.tour.company._id;
        const status = data.automatic_booking ? 'valid' : 'pending';



        let defaultDetailsPackages = {
            description: '',
            receiver: {
                name: '',
                phone: ''
            }
        }


        const client = {
            company: data.sender,
            identity_type: payer.identity_type,
            identity_number: payer.identity_number,
            name: payer.name,
            last_name: payer.last_name,
            email: payer.email,
            country: payer.country
        }

        const tickets = _.map(passangers, passanger => {
            let detailPackages = passanger.details_packages || defaultDetailsPackages;
            let ticket = {
                id_ticket: passanger.id_ticket,
                id_booking: passanger.idBooking,
                code_ticket: passanger.ticket_code,
                passanger_identity_type: passanger.identity_type,
                passanger_identity_number: passanger.identity_number,
                passanger_name: passanger.name,
                passanger_last_name: passanger.last_name,
                passanger_type: passanger.type_passanger,
                pasasnger_seat_number: passanger.number,
                passanger_email: passanger.email,
                passanger_country: passanger.country,
                details_packages: detailPackages,
                company_affiliate: {
                    tour: {
                        _id: mongoose.Types.ObjectId(data.tourId),
                        company: idCompanyAffiliate,
                        track_large: data.track,
                        track_short: data.trackCities,
                        time_departure: tour.departure,
                        date_departure: tour.shortdate,
                        arrival_time: tour.arrival_time,
                        duration_hours: tour.duracion_horas,
                        duration_minutes: tour.duracion_minutos,
                        track: {
                            _id: data.idTrack,
                            departure: tour.lugar_origen,
                            arrival: tour.lugar_destino
                        },
                        transport: tour.unity
                    },
                    phone: company.phone.value,
                    name: company.name,
                    domain: company.domain,
                    url_logo: company.logo,
                    local_logo: data.affiliate.logo,
                    stops: tour.stops,
                    terms: company.terms
                },
            }
            return ticket;
        });
        console.log("PAYMENT: ==========================>>>>>>>>>>>>>>>>>  ", payment);
        const newBooking = new Booking({
            _id: new mongoose.Types.ObjectId(),
            id_booking: idBooking,
            date_created: now,
            client: client,
            tickets: tickets,
            subtotal: payment.subTotal,
            ownFee: payment.ownFee,
            taxes: payment.taxes,
            total: payment.ownTotal,
            methodPayment: data.methodPayment,
            status: status,

        });
        newBooking.save((err, booking) => {
            if (err) {
                console.log(err)
                reject(err)
            } else {
                resolve(newBooking)
            }
        });

    });
}


function createContentEmail(data, passangers) {
    return new Promise((resolve, reject) => {
        try {
            data.link = data.link + `booking/find/${passangers[0].id_booking}`;
            console.log("/////////// data lin/////////" + data.departure)
            let section = '';
            _.each(passangers, (passanger, index) => {
                passanger.position = index + 1;
                section += contentMail.getContentPassangerTicketToEmail(passanger);
                if (passangers.indexOf(passanger) + 1 == passangers.length) {
                    let html = contentMail.fillContetnEmail(data, section, passangers[0]);
                    let content = {
                        destinatario: passangers[0].email,
                        asunto: `Confirmación de tu viaje ${data.tour.tramo}, ${moment(data.tour.shortdate).format("DD-MM-YYYY")} número de reserva: ${passangers[0].id_booking}`,
                        html: html
                    }
                    resolve(content);
                }

            });
        } catch (e) {
            console.log(e)
            reject("No se pudo construir el contenido del email")
        }

    });
}


function registerSale(booking, affiliate) {
    console.log("intentar registrar sale for affiliate", affiliate.id);
    return new Promise((resolve, reject) => {
        const idBooking = booking._id;
        const utcOwnCompany = 'America/Guayaquil';
        const now = moment().tz(utcOwnCompany).format();
        const newSale = new Sales({
            _id: new mongoose.Types.ObjectId(),
            booking: mongoose.Types.ObjectId(idBooking),
            affiliate: mongoose.Types.ObjectId(affiliate.id),
            date_created: now,
            value: booking.ownFee,
            status: booking.status
        });
        newSale.save((err, sale) => {
            if (err)
                reject(err)
            else
                resolve(sale)
        });
    });
}

function registerPayouts(booking, affiliate) {
    console.log("intentar registrar payout for affiliate", affiliate.id);
    return new Promise((resolve, reject) => {
        const idBooking = booking._id;
        const utcOwnCompany = 'America/Guayaquil';
        const now = moment().tz(utcOwnCompany).format();
        const newPayout = new Payouts({
            _id: new mongoose.Types.ObjectId(),
            code_booking: booking.id_booking,
            tour: booking.tickets[0].company_affiliate.tour._id,
            booking: mongoose.Types.ObjectId(idBooking),
            affiliate: mongoose.Types.ObjectId(affiliate.id),
            date_created: now,
            value: booking.subtotal,
            status: booking.status == 'pending' ? 'pending' : 'valid',
            document: ''
        });
        newPayout.save((err, payout) => {
            if (err)
                reject(err)
            else
                resolve(payout)
        });
    });

}


function populateNotifications(data, codes) {
    console.log("filling users for notifications")
        // console.log("filling users for notifications TOUR ======>", data.tour.route[data.idTrack])
    console.log('populate notificaion ---------------. date : ', data.tour.shortdate);
    console.log('populate notificaion ---------------. departure : ', data.tour.departure);
    console.log('populate notificaion ---------------. timezone : ', data.tour.lugar_origen.timezone.zoneName);
    let dateDaparture = moment.tz((data.tour.shortdate + ' ' + data.tour.departure), data.tour.lugar_origen.timezone.zoneName).format();
    console.log('populate notificaion ---------------. convert : ', dateDaparture);
    return new Promise((resolve, reject) => {
        let origin = data.tour.lugar_origen.city;
        let arrival = data.tour.lugar_destino.city;
        let users = []
        let driver = {
            sender: data.sender,
            senderName: config.APP_NAME,
            receiver: data.tour.company._id,
            idTour: data.tourId,
            departure: data.tour.departure,
            dateTour: dateDaparture,
            idTrack: data.idTrack,
            origin: origin,
            arrival: arrival,
            zoneName: data.tour.lugar_origen.timezone.zoneName,
            typeMessage: codes[0],
            token: data.token,
            url_service: data.url_service,
            idBooking: data.idBooking
        }
        let client = {
            sender: data.tour.company._id,
            senderName: config.APP_NAME,
            receiver: data.sender,
            idTour: data.tourId,
            departure: data.tour.departure,
            dateTour: dateDaparture,
            idTrack: data.idTrack,
            origin: origin,
            arrival: arrival,
            zoneName: data.tour.lugar_origen.timezone.zoneName,
            typeMessage: codes[1],
            token: data.token,
            url_service: data.url_service,
            idBooking: data.idBooking

        }
        users.push(driver)
        users.push(client)
        console.log("estos son los users")
        console.log(users)
        resolve(users)
    });
}



function populateNotificationsResponseRequest(data, codes) {
    console.log("filling users for notifications")
    return new Promise((resolve, reject) => {
        let users = []
        let driver = {
            sender: data.whoCancel == 'driver' ? data.notification.sender._id : data.notification.receiver,
            senderName: config.APP_NAME,
            receiver: data.whoCancel == 'driver' ? data.notification.receiver : data.notification.sender._id,
            idTour: data.notification.tour.id,
            departure: data.notification.tour.departure,
            dateTour: data.notification.tour.date,
            idTrack: data.notification.tour.track.id,
            origin: data.notification.tour.track.origin,
            arrival: data.notification.tour.track.arrival,
            zoneName: data.notification.tour.timezone.zoneName,
            typeMessage: codes[0],
            token: data.token,
            url_service: data.url_service,
            idBooking: data.idBooking
        }
        let client = {
            sender: data.whoCancel == 'driver' ? data.sender : data.notification.sender._id,
            senderName: config.APP_NAME,
            receiver: data.whoCancel == 'driver' ? data.notification.sender._id : data.sender,
            idTour: data.notification.tour.id,
            departure: data.notification.tour.departure,
            dateTour: data.notification.tour.date,
            idTrack: data.notification.tour.track.id,
            origin: data.notification.tour.track.origin,
            arrival: data.notification.tour.track.arrival,
            zoneName: data.notification.tour.timezone.zoneName,
            typeMessage: codes[1],
            token: data.token,
            url_service: data.url_service,
            idBooking: data.idBooking

        }
        users.push(driver)
        users.push(client)
        console.log("estos son los users de response request")
        console.log(users)
        resolve(users)
    });
}
