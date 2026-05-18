const express = require("express");
const router = express.Router();

const Request = require("../models/Request");

// POST /api/requests - Add new request
router.post("/", async (req, res) => {
  try {
    console.log("Adding request with data:", req.body);

    const request = new Request({
      patientName: req.body.patientName,
      bloodGroup: req.body.bloodGroup,
      hospital: req.body.hospital,
      city: req.body.city,
      contactNumber: req.body.contactNumber || "Not provided",
      urgencyLevel: req.body.urgencyLevel || "High",
    });

    const savedRequest = await request.save();
    console.log("Request saved successfully:", savedRequest);

    const io = req.app.get("io");
    if (io) {
      io.emit("new-emergency-request", {
        patientName: savedRequest.patientName,
        bloodGroup: savedRequest.bloodGroup,
        city: savedRequest.city,
        urgencyLevel: savedRequest.urgencyLevel,
        contactNumber: savedRequest.contactNumber,
        requestId: savedRequest._id,
      });
    }

    res.status(201).json({
      success: true,
      message: "Emergency request added successfully",
      data: savedRequest,
    });
  } catch (error) {
    console.error("Error adding request:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to add request",
    });
  }
});

// GET /api/requests - Get all requests sorted by newest first
router.get("/", async (req, res) => {
  try {
    console.log("Fetching all emergency requests");

    const requests = await Request.find()
      .sort({ createdAt: -1 }) // Sort by newest first
      .lean(); // For better performance

    console.log(`Found ${requests.length} emergency requests`);

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    console.error("Error fetching requests:", err.message);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch requests",
    });
  }
});

module.exports = router;