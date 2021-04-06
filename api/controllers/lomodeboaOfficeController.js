'use strict';
var mongoose = require('mongoose');

let Office = mongoose.model('Offices');


exports.newOffice = function(req, res) {
    console.log("Try to save a new office");

    // const newOffice = new Usuario({
    //     _id: mongoose.Types.ObjectId(),
    //     name: req.body.user,
    // });

    // Office.save((err, user) => {
    //     if (err) {
    //         console.log(err)
    //         res.status(500).send({ message: 'Error al crear usuario: ${err}' })
    //     } else {

    //             res.status(200).send({
    //                 idToken: token,
    //                 localId: newOffice._id,
    //                 expiresIn: moment().add(dias_expiracion, 'days').unix(),
    //                 companyId: company._id,
    //                 userEmail: newOffice.email,
    //                 logo: company.logo,
    //                 role: newOffice.role
    //             });
    //     }
    //   });


};