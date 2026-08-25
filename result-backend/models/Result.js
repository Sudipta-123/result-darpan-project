const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({

name: String,
regno: String,

bengali: Number,
english: Number,
math: Number,
history: Number,
geography: Number,
biology: Number,
physics: Number,

total: Number,
status: String

});

module.exports = mongoose.model("Result", resultSchema);