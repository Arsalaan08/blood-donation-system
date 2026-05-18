const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please provide donor name"],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, "Please provide phone number"],
    trim: true,
  },
  bloodGroup: {
    type: String,
    required: [true, "Please provide blood group"],
    trim: true,
  },
  city: {
    type: String,
    required: [true, "Please provide city"],
    trim: true,
  },
  address: {
    type: String,
    trim: true,
    default: "",
  },
  latitude: {
    type: Number,
    default: null,
  },
  longitude: {
    type: Number,
    default: null,
  },
  availability: {
    type: String,
    enum: ["Available", "Unavailable"],
    default: "Available",
  },
  date: {
    type: Date,
    default: null,
  },
});

donorSchema.index({ bloodGroup: 1, city: 1 });

module.exports = mongoose.model("Donor", donorSchema);