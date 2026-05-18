const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  patientName: {
    type: String,
    required: [true, "Please provide patient name"],
    trim: true,
  },
  bloodGroup: {
    type: String,
    required: [true, "Please provide blood group needed"],
    trim: true,
  },
  hospital: {
    type: String,
    required: [true, "Please provide hospital name"],
    trim: true,
  },
  city: {
    type: String,
    required: [true, "Please provide city"],
    trim: true,
  },
  contactNumber: {
    type: String,
    default: "Not provided",
    trim: true,
  },
  urgencyLevel: {
    type: String,
    enum: ["Critical", "High", "Medium", "Low"],
    default: "High",
  },
  status: {
    type: String,
    enum: ["Open", "Matched", "Closed"],
    default: "Open",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Request", requestSchema);