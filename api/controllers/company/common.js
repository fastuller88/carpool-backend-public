const moment = require("moment-timezone");
const URL_IMAGES = process.env.URL_IMAGES;
let urlweb = URL_IMAGES;
moment.locale("es");

function formatCompany(company) {
  const isNewUser = company.ranking.total === 0;

  return {
    ...(company._doc ? company._doc : company),
    logo: composeLogo(company.logo),
    isNewUser,
    ratingDonate: formatLevelUser(company.ranking_donate.ranking),
    preferences: company.preferences ? getPrefereces(company.preferences) : {},
    birthday: getBirthDay(company.birthday),
  };
}

function formatLevelUser(companyRatingDonate) {
  let ratingDonate = companyRatingDonate;

  ratingDonate = ratingDonate !== undefined ? Math.round(ratingDonate * 4) : 0;

  let ratingDonateRaw = companyRatingDonate * 100;

  ratingDonateRaw = ratingDonateRaw > 100 ? 100 : ratingDonateRaw;

  ratingDonate = ratingDonate > 0 ? ratingDonate - 1 : ratingDonate;

  ratingDonate = ratingDonate > 3 ? 3 : ratingDonate;

  const description = getDescriptionLevel(ratingDonate);

  return {
    ratingDonate,
    ratingDonateRaw,
    ...description,
  };
}

function getDescriptionLevel(level) {
  const description = "Insignia de protector";

  const love = [
    { text: "Conocido", color: "userLevel1", description: description },
    { text: "Amigo", color: "userLevel2", description: description },
    { text: "Familia", color: "userLevel3", description: description },
    { text: "Guardián", color: "userLevel4", description: description },
  ];

  return love[level];
}

function getPrefereces(preference) {
  const preferences = {
    smoke: { icon: "", color: "", text: "" },
    petFriendly: { icon: "", color: "", text: "" },
    music: { icon: "", color: "", text: "" },
    talk: { icon: "", color: "", text: "" },
  };

  preferences.smoke.icon =
    preference.smoke == "no" ? "fas fa-smoking-ban" : "fas fa-smoking";

  preferences.smoke.color =
    preference.smoke == "no"
      ? "textpres3"
      : preference.smoke == "sometimes"
      ? "textyellow"
      : "textgreen";

  preferences.smoke.text =
    preference.smoke == "no"
      ? "Por favor, no fumar en el auto"
      : preference.smoke == "sometimes"
      ? "Puedo hacer paradas para fumar"
      : "No hay problema con fumar";

  preferences.petFriendly.icon =
    preference.pet_friendly == "no" ? "fas fa-paw" : "fas fa-paw";

  preferences.petFriendly.color =
    preference.pet_friendly == "no"
      ? "textpres3"
      : preference.pet_friendly == "sometimes"
      ? "textyellow"
      : "textgreen";

  preferences.petFriendly.text =
    preference.pet_friendly == "no"
      ? "Lo siento, prefiero no viajar con mascotas"
      : preference.pet_friendly == "sometimes"
      ? "Depende de la mascota"
      : "Amo las mascotas";

  preferences.music.icon =
    preference.music == "no" ? "fas fa-music" : "fas fa-music";

  preferences.music.color =
    preference.music == "no"
      ? "textpres3"
      : preference.music == "sometimes"
      ? "textyellow"
      : "textgreen";

  preferences.music.text =
    preference.music == "no"
      ? "Prefiero el silencio"
      : preference.music == "sometimes"
      ? "Escucho música dependiendo del día"
      : "Con música a todas partes";

  preferences.talk.icon =
    preference.talk == "no" ? "fas fa-comments" : "fas fa-comments";

  preferences.talk.color =
    preference.talk == "no"
      ? "textpres3"
      : preference.talk == "sometimes"
      ? "textyellow"
      : "textgreen";

  preferences.talk.text =
    preference.talk == "no"
      ? "No soy de los que hablan mucho"
      : preference.talk == "sometimes"
      ? "Hablo dependiendo del tema"
      : "Me encanta hablar de cualquier tema";

  return preferences;
}

function getLevelDriver(val) {
  let result = "";
  val = Number(val);

  if (val >= 0 && val <= 1) result = "Mal conductor";
  else if (val > 1 && val <= 2) result = "Buen conductor";
  else if (val > 2) result = "Excelente conductor";

  return result;
}

function getWordsTours(val) {
  let result = "";
  if (val == 1) result = "viaje publicado";
  else result = "viajes publicados";
  return result;
}

function formatCertificatons(val) {
  const result = {
    email: { icon: "", color: "", text: "" },
    phone: { icon: "", color: "", text: "" },
    identification: { icon: "", color: "", text: "" },
    license: { icon: "", color: "", text: "" },
  };

    console.log(val)

  result.email.color = val.email.valid == "valid" ? "textgreen" : "textorange";
  result.phone.color = val.phone.valid == "valid" ? "textgreen" : "textorange";
  result.identification.color =
    val.identification.valid == "valid" ? "textgreen" : "textorange";
  result.license.color =
    val.license.valid == "valid" ? "textgreen" : "textorange";

  result.email.icon =
    val.email.valid == "valid"
      ? "fas fa-check-circle"
      : "fas fa-exclamation-circle";

  result.phone.icon =
    val.phone.valid == "valid"
      ? "fas fa-check-circle"
      : "fas fa-exclamation-circle";

  result.identification.icon =
    val.identification.valid == "valid"
      ? "fas fa-check-circle"
      : "fas fa-exclamation-circle";

  result.license.icon =
    val.license.valid == "valid"
      ? "fas fa-check-circle"
      : "fas fa-exclamation-circle";

  result.email.text =
    val.email.valid == "valid" ? "Email verificado" : "Email no verificado";

  result.phone.text =
    val.phone.valid == "valid"
      ? "Teléfono verificado"
      : "Teléfono no verificado";

  result.identification.text =
    val.identification.valid == "valid"
      ? "Doc. identidad verificado"
      : "Doc. identidad no verificado";

  result.license.text =
    val.license.valid == "valid"
      ? "Licencia de conducir verificada"
      : "Licencia de conducir no verificada";

  return result;
}

function composeLogo(url) {
  url = url === "" ? urlweb : url;
  let logo = url == urlweb ? urlweb + "company_default.svg" : urlweb + url;
  return logo;
}

function getBirthDay(birthday) {
  return moment().diff(moment(birthday, "DD-MM-YYYY"), "years") + " años";
}

function getFriendlyDateAndHour(val) {
  const utcDeparture = "America/Guayaquil";
  return (
    moment(val).tz(utcDeparture).format("ddd DD MMM YYYY") +
    " a las " +
    moment(val).tz(utcDeparture).format("HH:mm")
  );
}

exports.formatCompany = formatCompany;
exports.formatPreferences = getPrefereces;
exports.formatLevelUser = formatLevelUser;
exports.formatLevelDriver = getLevelDriver;
exports.formatAmoutTours = getWordsTours;
exports.formatCertificatons = formatCertificatons;
exports.composeLogo = composeLogo;
exports.getFriendlyDateAndHour = getFriendlyDateAndHour;
