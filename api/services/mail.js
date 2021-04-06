'use strict';
const nodemailer = require('nodemailer');
const config = require('../../config')

// Generate test SMTP service account from ethereal.email
// Only needed if you don't have a real mail account for testing

function enviarMail(mail){
    nodemailer.createTestAccount((err, account) => {

        // create reusable transporter object using the default SMTP transport
        let transporter = nodemailer.createTransport({
            //service: 'gmail'
            host: 'smtp.gmail.com',
            port: 587,
            //port: 465, //seguro
            //secure: true, // true for 465, false for other ports
            auth: {
                user: 'vayallevando.notificaciones@gmail.com', // generated ethereal user
                pass: 'EXAMPLE_CREDENTIAL_C7536619_NOT_VALID'  // generated ethereal password
            }
        });

        // setup email data with unicode symbols
        let mailOptions = {
            from: `"${config.APP_NAME}" <vayallevando.notificaciones@gmail.com>`, // sender address
            to: mail.destinatario, // list of receivers
            bcc: 'vayallevando.moderate@gmail.com',
            subject: mail.asunto, // Subject line
            text: 'Hello world?', // plain text body
            html: mail.html // html body
        };

        // send mail with defined transport object
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                return console.log(error);
            }
            console.log('Message sent: %s', info.messageId);
            // Preview only available when sending through an Ethereal account
            console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));

            // Message sent: <b658f8ca-6296-ccf4-8306-87d57a0b4321@blurdybloop.com>
            // Preview URL: https://ethereal.email/message/WaQKMgKddxQDoou...
        });
    });
}

exports.enviarMail = enviarMail;