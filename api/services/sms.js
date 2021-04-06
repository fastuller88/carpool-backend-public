const jwt = require('jwt-simple')
const moment = require('moment')
const config = require('../../config');
const roles = require('./roles');
let mongoose = require('mongoose');
const Nexmo = require('nexmo');
let Settings = mongoose.model("Settings");
var documentStatus = require('../../config/documentStatus.json');
var answerCodes = require('../../config/answer_codes.json');


/*function smsNotification(sms){
  Settings.findOne({name: "sms_vonage"}, function(err, settings) {
    var resp = {'status': Number, 'code' : String, "message": String, "data": Object};
    if (err){
        console.log("ERR: Sms notification: " +err.toString());
        resp = {'status': 500, 'code' : answerCodes.ERROR_GENERICO.code, 'message': err.toString(), 'data': []};
    }else{
      if (settings!=null){
        console.log("SMS Sending Notification to: ", sms.to);
        var apiKey="";
        var apiSecret="";
        for (var i = 0; i < settings.array_values.length; i++) {
          if (settings.array_values[i].description=='apikey' && settings.array_values[i].status==documentStatus.ACTIVE) apiKey= settings.array_values[i].value;
          if (settings.array_values[i].description=='apisecret' && settings.array_values[i].status==documentStatus.ACTIVE) apiSecret= settings.array_values[i].value;
        }
        if (apiKey!="" && apiSecret!=""){
          const nexmo = new Nexmo({
            apiKey: apiKey,
            apiSecret: apiSecret,
          });
          const from = sms.from;
          const to = sms.to;
          const text = sms.text;
          nexmo.message.sendSms({sender: from, recipient: to, message: text}, (err, result) => {
            console.log("SMS Notification send to: ", sms.to);
            resp = {'status': 200, 'code' : answerCodes.OK.code, 'message': answerCodes.OK.message, 'data': result};
          });
        
          console.log("ERROR: Sending SMS notification ", sms.to, error.toString());
          
        }else{
          console.log("ERROR: ApiKey or ApiSecret empty, smsNotification. SMS cannot be send to ", sms.to);
        }
      }else{
        console.log("Error System Setting not found, smsNotification");
      }
    }
    return resp;
  });
} */

function smsPhoneValidation(sms){
  return new Promise(function(resolve, reject) {
    var resp = {'status': Number, 'code' : String, "message": String, "data": Object};
    Settings.findOne({name: "sms_vonage"}, function(err, settings) {
      if (err){
          console.log("ERR: Sms phone validation: " +err.toString());
          resp = {'status': 500, 'code' : answerCodes.ERROR_GENERICO.code, 'message': err.toString(), 'data': []};
          resolve(resp);
      }else{
        if (settings!=null){
          console.log("SMS Sending phone validation code to: ", sms.to);
          var apiKey="";
          var apiSecret="";
          for (var i = 0; i < settings.array_values.length; i++) {
            if (settings.array_values[i].description=='apikey' && settings.array_values[i].status==documentStatus.ACTIVE) apiKey= settings.array_values[i].value;
            if (settings.array_values[i].description=='apisecret' && settings.array_values[i].status==documentStatus.ACTIVE) apiSecret= settings.array_values[i].value;
          }
          if (apiKey!="" && apiSecret!=""){
            const nexmo = new Nexmo({
              apiKey: apiKey,
              apiSecret: apiSecret,
            });
            nexmo.verify.request({
              number: sms.to,
              brand: sms.from,
              code_length: '4'
            }, (err, result) => {
              if (err){
                console.log('ERROR: sms phone validation code', err.toString());
              }else{
                if (result.status=='0'){
                  console.log('SMS phone validation code send to ', sms.to);
                  resp = {'status': 200, 'code' : answerCodes.OK.code, 'message': answerCodes.OK.message, 'data': result};
                  resolve(resp);
                }else{
                  console.log('SMS ISSUE phone validation code to', sms.to, "ISSUE: ", result);
                  resp = {'status': 500, 'code' : answerCodes.ERROR_GENERICO.code, 'message': "Error al enviar mensaje con código de verificación de teléfono", 'data': result};
                  resolve(resp);
                }
              }
            });
          }else{
              console.log("ERROR: ApiKey or ApiSecret empty, phone validation request. SMS cannot be send to ", sms.to);
              resp = {'status': 500, 'code' : answerCodes.SETTINGS_SMS_EMPTYKEYS.code, 'message': answerCodes.SETTINGS_SMS_EMPTYKEYS.message, 'data': []};
              resolve(resp);
          }
        }else{
          console.log("Error System Setting not found, smsPhone Validation");
          resp = {'status': 500, 'code' : answerCodes.SETTINGS_SMS_NOTFOUND.code, 'message': answerCodes.SETTINGS_SMS_NOTFOUND.message, 'data': []};
          resolve(resp);
        }
      }});
  });
}

function smsPhoneValidationResponse(sms){
  return new Promise(function(resolve, reject) {
    var resp = {'status': Number, 'code' : String, "message": String, "data": Object};
    Settings.findOne({name: "sms_vonage"}, function(err, settings) {
      if (err){
          console.log("ERR: Sms phone validation response: " +err.toString());
          resp = {'status': 500, 'code' : answerCodes.ERROR_GENERICO.code, 'message': err.toString(), 'data': []};
          resolve(resp);
      }else{
        if (settings!=null){
          console.log("SMS Sending phone validation code response. rID ", sms.requestId);
          var apiKey="";
          var apiSecret="";
          for (var i = 0; i < settings.array_values.length; i++) {
            if (settings.array_values[i].description=='apikey' && settings.array_values[i].status==documentStatus.ACTIVE) apiKey= settings.array_values[i].value;
            if (settings.array_values[i].description=='apisecret' && settings.array_values[i].status==documentStatus.ACTIVE) apiSecret= settings.array_values[i].value;
          }
          if (apiKey!="" && apiSecret!=""){
            const nexmo = new Nexmo({
              apiKey: apiKey,
              apiSecret: apiSecret,
            });
            nexmo.verify.check({
              request_id: sms.requestId,
              code: sms.code
            }, (err, result) => {
              if (err){
                console.log('ERROR: sms phone validation response code', err.toString());
              }else{
                if (result.status=='0'){
                  console.log('SMS VALID phone validation response code from rID ', sms.requestId);
                  resp = {'status': 200, 'code' : answerCodes.OK.code, 'message': answerCodes.OK.message, 'data': result};
                  resolve(resp);
                }else if (result.status=='16'){
                  console.log('SMS WRONGCODE phone validation response code from rID ', sms.requestId);
                  resp = {'status': 200, 'code' : answerCodes.ERROR_GENERICO.code, 'message': "Código de verificación incorrecto", 'data': result};
                  resolve(resp);
                }else {
                  console.log('SMS ISSUE phone validation response code from rID ', sms.requestId, "ISSUE: ", result);
                  resp = {'status': 500, 'code' : answerCodes.ERROR_GENERICO.code, 'message': "Error al validar código de verificación de teléfono", 'data': result};
                  resolve(resp);
                }
              }
            });
          }else{
              console.log("ERROR: ApiKey or ApiSecret empty, phone validation request. SMS cannot be send to ", sms.to);
              resp = {'status': 500, 'code' : answerCodes.SETTINGS_SMS_EMPTYKEYS.code, 'message': answerCodes.SETTINGS_SMS_EMPTYKEYS.message, 'data': []};
              resolve(resp);
          }
        }else{
          console.log("Error System Setting not found, smsPhone Validation");
          resp = {'status': 500, 'code' : answerCodes.SETTINGS_SMS_NOTFOUND.code, 'message': answerCodes.SETTINGS_SMS_NOTFOUND.message, 'data': []};
          resolve(resp);
        }
      }});
  });
}

function smsPhoneValidationCancel(sms){
  return new Promise(function(resolve, reject) {
    var resp = {'status': Number, 'code' : String, "message": String, "data": Object};
    Settings.findOne({name: "sms_vonage"}, function(err, settings) {
      if (err){
          console.log("ERR: Sms phone validation CANCEL: " +err.toString());
          resp = {'status': 500, 'code' : answerCodes.ERROR_GENERICO.code, 'message': err.toString(), 'data': []};
          resolve(resp);
      }else{
        if (settings!=null){
          console.log("SMS Sending phone validation CANCEL from ", sms.to);
          var apiKey="";
          var apiSecret="";
          for (var i = 0; i < settings.array_values.length; i++) {
            if (settings.array_values[i].description=='apikey' && settings.array_values[i].status==documentStatus.ACTIVE) apiKey= settings.array_values[i].value;
            if (settings.array_values[i].description=='apisecret' && settings.array_values[i].status==documentStatus.ACTIVE) apiSecret= settings.array_values[i].value;
          }
          if (apiKey!="" && apiSecret!=""){
            const nexmo = new Nexmo({
              apiKey: apiKey,
              apiSecret: apiSecret,
            });
            nexmo.verify.control({
              request_id: sms.requestId,
              cmd: 'cancel'
            }, (err, result) => {
              if (err){
                console.log('ERROR: sms phone validation CANCEL', err.toString());
              }else{
                if (result.status=='0'){
                  console.log('SMS VALID phone validation response code from rID', sms.requestId);
                  resp = {'status': 200, 'code' : answerCodes.OK.code, 'message': answerCodes.OK.message, 'data': result};
                  resolve(resp);
                }else if (result.status=='19'){
                  console.log('SMS TOO MANY ATTEMPTS (user must wait) phone validation response code from rID ', sms.requestId);
                  resp = {'status': 200, 'code' : answerCodes.ERROR_GENERICO.code, 'message': "No se pudo cancelar el request el usuario debe esperar", 'data': result};
                  resolve(resp);
                }else {
                  console.log('SMS ISSUE phone validation CANCEL from rID', sms.requestId, "ISSUE: ", result);
                  resp = {'status': 500, 'code' : answerCodes.ERROR_GENERICO.code, 'message': "Error al cancelar pedido de validación", 'data': result};
                  resolve(resp);
                }
              }
            });
          }else{
              console.log("ERROR: ApiKey or ApiSecret empty, phone validation CANCEL.");
              resp = {'status': 500, 'code' : answerCodes.SETTINGS_SMS_EMPTYKEYS.code, 'message': answerCodes.SETTINGS_SMS_EMPTYKEYS.message, 'data': []};
              resolve(resp);
          }
        }else{
          console.log("Error System Setting not found, smsPhone Validation");
          resp = {'status': 500, 'code' : answerCodes.SETTINGS_SMS_NOTFOUND.code, 'message': answerCodes.SETTINGS_SMS_NOTFOUND.message, 'data': []};
          resolve(resp);
        }
      }});
  });
}

//exports.smsNotification = smsNotification;
exports.smsPhoneValidation =smsPhoneValidation;
exports.smsPhoneValidationResponse = smsPhoneValidationResponse;
exports.smsPhoneValidationCancel = smsPhoneValidationCancel;
