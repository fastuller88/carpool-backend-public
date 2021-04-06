let mongoose = require('mongoose');
let Counters = mongoose.model('Counters');

exports.getNextSequenceValue = function getNextSequenceValue(data, callback) {
    console.log("into function getNext")
    Counters.findOneAndUpdate({ "_id": data.sequenceName, "id_company": data.idCompany }, { $inc: { sequence_value: 1 } }, { new: true },
        function(err, counter) {
            if (err) {
                console.log("Error al incremetar contador")
            } else {
                if (counter)
                    callback(err, counter);
                else {
                    let counterCollection = {
                        _id: data.sequenceName,
                        id_company: data.idCompany,
                        sequence_value: 100
                    }
                    Counters.insertMany(counterCollection, function(err) {
                        callback(err, counterCollection);
                    });
                }
            }
        });
}


exports.getNextSequenceValuePromise = function getNextSequenceValue(data) {
    return new Promise((resolve, reject) => {
        console.log(" ++++++++++++++ into function getNext Promise ++++++++++++++++ ")
        Counters.findOneAndUpdate({ "_id": data.sequenceName, "id_company": data.idCompany }, { $inc: { sequence_value: 1 } }, { new: true },
            function(err, counter) {
                if (err) {
                    console.log("Error al incremetar contador");
                    reject(err);
                } else {
                    if (counter)
                        resolve(counter);
                    else {
                        let counterCollection = {
                            _id: data.sequenceName,
                            id_company: data.idCompany,
                            sequence_value: 100
                        }
                        Counters.insertMany(counterCollection, function(err) {
                          if(err){
                            console.log(err);
                            reject(err)
                          }
                          else{
                            resolve(counterCollection)
                          }
                        });
                    }
                }
            });
    });
}