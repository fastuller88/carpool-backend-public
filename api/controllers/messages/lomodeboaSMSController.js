"use strict";
var uuid = require("uuid");
var mongoose = require("mongoose");
var _ = require("underscore");
const moment = require("moment-timezone");

let Company = mongoose.model("Companies_");
var answerCodes = require("../../../config/answer_codes.json");
var documentStatus = require("../../../config/documentStatus.json");
var smsService = require("../../services/sms");
const config = require("../../../config");
const { anySeries } = require("async");
const { response, query } = require("express");
const { number } = require("mathjs");

////////////SMS///////////////////

exports.smsPhoneValRequest = function (req, res) {
  var data = req.body;
  Company.findOne({ _id: data.client }, (err, comp) => {
    if (err) {
      console.log("Error: " + err.toString());
      res.status(500).send(err);
    } else {
      var phFormat = comp.phone.number;
      phFormat = phFormat.replace(/ /g, "").substring(1);
      //Validates if It has a Cellphone number format
      if (phFormat.length != 9) {
        console.log(
          `Phone number [${comp.phone.number}] length is not a cellphone`
        );
        res
          .status(500)
          .send({
            code: answerCodes.COMPANY_NOT_CELLPHONE.code,
            message: answerCodes.COMPANY_NOT_CELLPHONE.message,
            data: [],
          });
      } else {
        console.log("Processing phone validation request");
        if (comp.phone.valid == documentStatus.VALID) {
          ////IN CASE VALID
          console.log(
            `Phone number [${comp.phone.number}] was already validated`
          );
          res
            .status(500)
            .send({
              code: answerCodes.COMPANY_PHONE_VALID.code,
              message: answerCodes.COMPANY_PHONE_VALID.message,
              data: [],
            });
        } else if (comp.phone.valid == documentStatus.INITIAL) {
          /////IN CASE INITIAL
          var phone = comp.phone.number.toString();
          phone = comp.phone.dialcode + phone.replace(/ /g, "").substring(1);
          smsService
            .smsPhoneValidation({ to: phone, from: config.APP_NAME })
            .then(function (result) {
              if (result.data.status == "0") {
                Company.updateOne(
                  { _id: data.client },
                  {
                    $set: {
                      "phone.valid": documentStatus.PENDING,
                      "phone.requestid": result.data.request_id,
                    },
                  },
                  (err, compan) => {
                    if (err) {
                      console.log(
                        "Error: SMS phone validation request " +
                          answerCodes.COMPANY_UP_ERROR.message +
                          err.toString()
                      );
                    } else {
                      console.log(
                        "Phone number was set to PENDING. Company ID: " +
                          data.client
                      );
                    }
                  }
                );
              }
              //In case status 6 user must wait and it is not an error type 500
              //var st = result.data.status == '6' ? 200 : result.status;
              res
                .status(result.status)
                .send({
                  code: result.code,
                  message: result.message,
                  data: result.data,
                });
            });
        } else if (comp.phone.valid == documentStatus.PENDING) {
          //// IN CASE PENDING: FIRST CANCEL AND THEN REQUEST AGAIN
          var phone = comp.phone.number.toString();
          phone = comp.phone.dialcode + phone.replace(/ /g, "").substring(1);
          smsService
            .smsPhoneValidationCancel({ requestId: data.requestId, to: phone })
            .then(function (result) {
              if (result.data.status == "0") {
                var phone2 = comp.phone.number.toString();
                phone2 =
                  comp.phone.dialcode + phone2.replace(/ /g, "").substring(1);
                smsService
                  .smsPhoneValidation({ to: phone2, from: config.APP_NAME })
                  .then(function (resultVal) {
                    Company.updateOne(
                      { _id: data.client },
                      {
                        $set: {
                          "phone.valid": documentStatus.PENDING,
                          "phone.requestid": resultVal.data.request_id,
                        },
                      },
                      (err, compan) => {
                        if (err) {
                          console.log(
                            "Error: SMS phone validation request " +
                              answerCodes.COMPANY_UP_ERROR.message +
                              err.toString()
                          );
                        } else {
                          console.log(
                            "Phone number was set to PENDING. Company ID: " +
                              data.client
                          );
                        }
                      }
                    );
                    res
                      .status(resultVal.status)
                      .send({
                        code: resultVal.code,
                        message: resultVal.message,
                        data: resultVal.data,
                      });
                  });
              } else {
                if (result.data.status == "6") {
                  Company.updateOne(
                    { _id: data.client },
                    {
                      $set: {
                        "phone.valid": documentStatus.INITIAL,
                        "phone.requestid": result.data.request_id,
                      },
                    },
                    (err, compan) => {
                      if (err) {
                        console.log(
                          "Error: SMS phone validation request " +
                            answerCodes.COMPANY_UP_ERROR.message +
                            err.toString()
                        );
                      } else {
                        console.log(
                          "Phone number was set to PENDING. Company ID: " +
                            data.client
                        );
                      }
                    }
                  );
                }
                //In case status 6 user must wait and it is not an error type 500
                var st = result.data.status == "6" ? 200 : result.status;
                res
                  .status(result.status)
                  .send({
                    code: result.code,
                    message: result.message,
                    data: result.data,
                  });
              }
            });
        } else {
          console.log(
            "ERROR: User phone status TYPE UNKNWONN CompanyId: ",
            data.client
          );
          res
            .status(500)
            .send({
              code: answerCodes.ERROR_GENERICO.code,
              message: `El status del teléfono del usuario es desconocido. Status actual: ${comp.phone.valid} `,
              data: [],
            });
        }
      }
    }
  });
};

exports.smsPhoneValResponse = function (req, res) {
  var data = req.body;
  Company.findOne({ _id: data.client }, (err, comp) => {
    if (err) {
      console.log("Error: " + err.toString());
      res.status(500).send(err);
    } else {
      console.log("Processing phone validation response code");
      if (comp.phone.valid == documentStatus.PENDING) {
        ///// IN CASE PENDING SEND CODE TO VALIDATE
        smsService
          .smsPhoneValidationResponse({
            requestId: data.requestId,
            code: data.code,
          })
          .then(function (result) {
            if (result.data.status == "0") {
              Company.updateOne(
                { _id: data.client },
                { "phone.valid": documentStatus.VALID },
                (err, compan) => {
                  if (err) {
                    console.log(
                      "Error: SMS phone val response " +
                        answerCodes.COMPANY_UP_ERROR.message +
                        err.toString()
                    );
                  } else {
                    console.log(
                      "Phone number was set to VALID. Company ID: " +
                        data.client
                    );
                  }
                }
              );
            }
            res
              .status(result.status)
              .send({
                code: result.code,
                message: result.message,
                data: result.data,
              });
          });
      } else {
        console.log(
          "ERROR: User phone status is not PENDIG. CompanyId: ",
          data.client
        );
        res
          .status(500)
          .send({
            code: answerCodes.ERROR_GENERICO.code,
            message: `El status del teléfono del usuario debe ser PENDING. Status actual: ${comp.phone.valid} `,
            data: [],
          });
      }
    }
  });
};
