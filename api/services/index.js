'use strict'

const jwt = require('jwt-simple')
const moment = require('moment')
const config = require('../../config');
const { extendOwn } = require('underscore');
var dias_expiracion = 1095;

function createToken (user) {
	const payload = {
		sub: user._id,
		iat: moment().unix(),
		exp: moment().add(dias_expiracion, 'days').unix(),
	}
	return jwt.encode(payload, config.SECRET_TOKEN)
}

function createTokenReset (email) {
	const payload = {
		sub: email,
		iat: moment().unix(),
		exp: moment().add(15, 'minutes').unix(),
	}
	return jwt.encode(payload, config.SECRET_TOKEN)
}

function createTokenEmailValidation (pay) {
	const payload = {
		sub: pay,
		iat: moment().unix(),
		exp: moment().add(15, 'minutes').unix(),
	}
	return jwt.encode(payload, config.SECRET_TOKEN)
}

function createTokenDocumentsValidation (pay) {
	const payload = {
		sub: pay,
		iat: moment().unix(),
		exp: moment().add(7, 'days').unix(),
	}
	return jwt.encode(payload, config.SECRET_TOKEN)
}

function createTokenPhoneManualValidation (pay) {
	const payload = {
		sub: pay,
		iat: moment().unix(),
		exp: moment().add(7, 'days').unix(),
	}
	return jwt.encode(payload, config.SECRET_TOKEN)
}

function verificarTokenReset (token) {
  var respuesta = false;
  try{
	  var payload = jwt.decode(token, config.SECRET_TOKEN);
	  if(payload.exp >= moment().unix()) 
	     respuesta = true;
	  else respuesta = false;
	  return respuesta;
	}
	catch(e){
	  return false;
	}
}

function verificarTokenEmail (token) {
	var respuesta = false;
	var s;
	try{
		var payload = jwt.decode(token, config.SECRET_TOKEN);
		//console.log("Payload expre: " + payload.exp);
		//console.log("moment: " + moment().unix());
		if(payload.exp >= moment().unix()){
		   respuesta = true;
		   s = payload.sub;
		}
		else respuesta = false;
		return {respuesta: respuesta, sub: s};
	  }
	  catch(e){
		console.log('Err validating token email catch: ' + e);
		return {respuesta: respuesta, sub: s};
	  }
  }

function verificarTokenDocuments (token) {
  console.log("este es el token que se recibe", token)
	var respuesta = false;
	var s;
	try{
		var payload = jwt.decode(token, config.SECRET_TOKEN);
		if(payload.exp >= moment().unix()){
		   respuesta = true;
		   s= payload.sub;
		}
		else respuesta = false;
		return {respuesta: respuesta, sub: s};
	  }
	  catch(e){
		console.log('Err validating token documents catch: ' + e);
		return {respuesta: respuesta, sub: s};
	  }
  }

exports.createToken = createToken;
exports.createTokenReset = createTokenReset;
exports.verificarTokenReset = verificarTokenReset;
exports.createTokenEmailValidation = createTokenEmailValidation;
exports.createTokenPhoneManualValidation = createTokenPhoneManualValidation;
exports.createTokenDocumentsValidation = createTokenDocumentsValidation;
exports.verificarTokenEmail = verificarTokenEmail;
exports.verificarTokenDocuments= verificarTokenDocuments;
