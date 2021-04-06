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


let Affiliates = mongoose.model('Affiliates');
let Booking = mongoose.model('External_Booking');
let Payouts = mongoose.model('Payouts');
let Sales = mongoose.model('Sales');

exports.booking = function(req, res) {
    let data = req.body;
    data.departure = data.tour.departure + ' ' + moment(data.tour.shortdate, "YYYY-MM-DD").format("ddd D MMM");
    data.url = URLIMGEMAIL;
    data.link = URL;
    console.log('++++++++++++++' + data.url)
    booking(data, res);
}


async function booking(data, res) {
    try {
        console.log("Iniciando prceso booking");
        let resPay = await tryPay(data);
        let bookingInCompany = await bookingInCompanyAffiliated(data);
        let bookingOwnCompany = await registerBookingInOwnCompany(data, bookingInCompany.data);
        let sale = await registerSale(bookingOwnCompany, data.affiliate);
        let payout = await registerPayouts(bookingOwnCompany, data.affiliate);
        let content = await createContentEmail(data, bookingInCompany.data);
        mail.enviarMail(content);
        res.status(200).send({ message: 'OK', data: bookingInCompany.data });
    } catch (e) {
        console.log(e)
        res.status(500).send({ message: e })
    }

}


function tryPay(data) {
    return new Promise((resolve, reject) => {
        console.log("Intentar pagar")
        console.log(data)
        const config = {
            headers: {
                Authorization: 'Bearer ' + data.serviceTour.token_service
            }
        }
        resolve("Pago exitoso")

    });
}

function bookingInCompanyAffiliated(data) {
    //console.log(data)
    return new Promise((resolve, reject) => {
        console.log("intentar  booking en company " + data.tour.company.name);
        const config = {
            headers: {
                Authorization: 'Bearer ' + data.serviceTour.token_service
            }
        }
        data.payment.total = data.payment.subTotal;

        data = {
            compnay: "dasdasdas",
            name: "dasdasdasd"
        }
        
        axios.post(data.serviceTour.url_service + 'admin/seat/booking/pay', data, config)
            .then(response => {
                console.log("se pudo reservar en la company")
                resolve(response.data);

            })
            .catch(e => {
                const message = "no se pudo reservar en la company";
                console.log(message)
                reject(message);
            })
    });
}



function registerBookingInOwnCompany(data, passangers) {
    // console.log("**********************************************************");
    // console.log(data)
    // console.log("**********************************************************");
    // console.log(passangers)
    return new Promise((resolve, reject) => {
        console.log("intentar  registar booking en buscarfly para " + data.tour.company.name);
        const idBooking = passangers[0].id_booking;
        const utcOwnCompany = 'America/Guayaquil';
        const now = moment().tz(utcOwnCompany).format();
        const payer = data.payment.payer;
        const company = data.tour.company;
        const tour = data.tour;
        const payment = data.payment;

        const client = {
            identity_type: payer.identity_type,
            identity_number: payer.identity_number,
            name: payer.name,
            last_name: payer.last_name,
            email: payer.email,
            country: payer.country
        }

        const tickets = _.map(passangers, passanger => {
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
                company_affiliate: {
                    tour: {
                        _id: mongoose.Types.ObjectId(data.tourId),
                        track_large: data.track,
                        track_short: data.trackCities,
                        time_departure: tour.departure,
                        date_departure: tour.shortdate,
                        arrival_time: tour.arrival_time,
                        duration_hours: tour.duracion_horas,
                        duration_minutes: tour.duracion_minutos,
                        track:{
                            departure: tour.lugar_origen,
                            arrival: tour.lugar_destino
                        },
                        transport: tour.unity
                    },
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
            status: 'valid',

        });
        newBooking.save((err, booking) => {
            if (err)
                reject(err)
            else
                resolve(newBooking)
        });

    });
}


function createContentEmail(data, passangers) {
    return new Promise((resolve, reject) => {
        try {
            data.link= data.link + `booking/find?id=${passangers[0].id_booking}`;
            console.log("/////////// data lin/////////" + data.departure)
            let section = '';
            _.each(passangers, (passanger, index) => {
                passanger.position = index + 1;
                section += contentMail.getContentPassangerTicketToEmail(passanger);
                if (passangers.indexOf(passanger) + 1 == passangers.length) {
                    let html = contentMail.fillContetnEmail(data, section, passangers[0]);
                    let content = {
                        destinatario: passangers[0].email,
                        asunto: `Confirmación de tu viaje ${data.tour.tramo}, ${moment(data.tour.shortdate, "YYYY-MM-DD").format("DD-MM-YYYY")} número de reserva: ${passangers[0].id_booking}`,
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
    console.log("intentar registrar sale")
    return new Promise((resolve, reject) => {
        const idBooking = booking._id;
        const utcOwnCompany = 'America/Guayaquil';
        const now = moment().tz(utcOwnCompany).format();
        const newSale = new Sales({
            _id: new mongoose.Types.ObjectId(),
            booking: mongoose.Types.ObjectId(idBooking),
            affiliate: mongoose.Types.ObjectId(affiliate.id),
            date_created: now,
            value: booking.ownFee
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
    console.log("intentar registrar payout")
    return new Promise((resolve, reject) => {
        const idBooking = booking._id;
        const utcOwnCompany = 'America/Guayaquil';
        const now = moment().tz(utcOwnCompany).format();
        const newPayout = new Payouts({
            _id: new mongoose.Types.ObjectId(),
            booking: mongoose.Types.ObjectId(idBooking),
            affiliate: mongoose.Types.ObjectId(affiliate.id),
            date_created: now,
            value: booking.subtotal,
            status: 'pending',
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