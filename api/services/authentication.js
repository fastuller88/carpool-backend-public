// middleware for authentication
module.exports = async function authorize(req, res, next) {
  let mongoose = require('mongoose');
  const Users = mongoose.model('Users');  
  console.log("aqui vamos viendo--------------------")
  console.log(req.headers);
  const token = req.headers.authorization.split(" ")[1];
  var query = { "token": token};
  Users.findOne((query),
   function(err, user) {
   	if(err)
   		req.user = null;
   	else
      	req.user = user;
      next();
  });
}
