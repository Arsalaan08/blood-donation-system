const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema({
    name: String,
    bloodGroup: String,
    city: String,
    phone: String,
    available: Boolean
});

module.exports = mongoose.model("Donor", donorSchema);