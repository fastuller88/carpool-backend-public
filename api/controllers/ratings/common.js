const ratingWords = ["none", "Mal", "Regular", "Bien", "Muy bien", "Genial"];

function getRatingWords(val){
  return ratingWords[val];
}

exports.getRatingWords = getRatingWords;
