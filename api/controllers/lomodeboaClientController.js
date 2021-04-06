'use strict';
var mongoose = require('mongoose');

let Client = mongoose.model('Clients');
var _ = require('underscore');

exports.getClientById = function(req, res) {
    const idCompany = mongoose.Types.ObjectId(req.params.company);
    const identityNumber = req.params.id;
    const data = {
        idCompany: idCompany,
        identityNumber: identityNumber
    }
    console.log('Intentando recuperar cliente ' + identityNumber + ' de la empresa ' + idCompany);
    findUserByIdAndCompany(data).then(client => {
        console.log("cliente encontrado")
        console.log(client);
        res.json(client);
    }).catch(err => {
        res.send(err)
    })
}

function findUserByIdAndCompany(data) {
    console.log(data)
    return new Promise(function(resolve, reject) {
        Client.findOne({ "id_company": data.idCompany, "identity_number": data.identityNumber },
            function(err, client) {
                if (err)
                    reject(err)
                else
                    resolve(client)
            });
    });
}

exports.addNewClients = function(passangers, companyId) {
    console.log("Intentando insertar nuevos clientes")
    let listParsePassanger = [];
    _.each(passangers, p => {
        if (p.isNew == true) {
            let parsePassanger = {
                id_company: mongoose.Types.ObjectId(companyId),
                name: p.name,
                last_name: p.last_name,
                email: p.email,
                identity_type: p.identity_type,
                identity_number: p.identity_number
            }
            listParsePassanger.push(parsePassanger)

        }
        if (passangers.indexOf(p) + 1 == passangers.length) {
            Client.insertMany(listParsePassanger, function(error, res) {
                // console.log(res)
            });
        }
    });
}