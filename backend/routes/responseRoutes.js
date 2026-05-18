const express = require("express");
const router = express.Router();

const Response = require("../models/Response");
const Request = require("../models/Request");

// POST /api/responses - Save a donor response to an emergency request
router.post("/", async (req, res) => {
  try {
    const responseData = {
      requestId: req.body.requestId,
      patientName: req.body.patientName,
      donorName: req.body.donorName,
      phone: req.body.phone,
      bloodGroup: req.body.bloodGroup,
      city: req.body.city,
      availability: req.body.availability || "Available",
    };

    const savedResponse = await new Response(responseData).save();

    const updatedRequest = await Request.findByIdAndUpdate(
      req.body.requestId,
      { status: "Matched" },
      { new: true }
    );

    const io = req.app.get("io");
    if (io) {
      io.emit("new-donor-response", {
        ...savedResponse.toObject(),
        requestStatus: updatedRequest?.status || "Matched",
      });
    }

    res.status(201).json({
      success: true,
      message: "Response saved successfully",
      data: savedResponse,
      requestStatus: updatedRequest?.status,
    });
  } catch (error) {
    console.error("Error saving response:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to save response",
    });
  }
});

// GET /api/responses - List donor responses, optionally filter by requestId
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.requestId) {
      filter.requestId = req.query.requestId;
    }
    const responses = await Response.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: responses.length, data: responses });
  } catch (error) {
    console.error("Error fetching responses:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch responses",
    });
  }
});

module.exports = router;
