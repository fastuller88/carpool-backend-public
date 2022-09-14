"use strict";
const nodemailer = require("nodemailer");
const config = require("../../config");

function enviarMail(mail) {
  nodemailer.createTestAccount((err, account) => {
    let transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      auth: {
        user: process.env.EMAIL_NOTIFICATIONS_USER,
        pass: process.env.EMAIL_NOTIFICATIONS_PASS,
      },
    });

    let mailOptions = {
      from: `"${config.APP_NAME}" <${process.env.EMAIL_NOTIFICATIONS_USER}>`, // sender address
      to: mail.destinatario, // list of receivers
      bcc: process.env.EMAIL_BCC_USER, 
      subject: mail.asunto, // Subject line
      text: "Hello world?", // plain text body
      html: mail.html, // html body
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        return console.log(error);
      }
      console.log("Message sent: %s", info.messageId);
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    });
  });
}

exports.enviarMail = enviarMail;
