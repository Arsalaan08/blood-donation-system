const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  patientName: String,
  bloodGroup: String,
  hospital: String,
  city: String
});

module.exports = mongoose.model("Request", requestSchema);