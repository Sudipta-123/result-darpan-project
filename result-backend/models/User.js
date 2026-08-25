const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
username:String,
email:String,
phone:String,
password:String,
role:String,
userId:String
});

module.exports = mongoose.model("User", userSchema);