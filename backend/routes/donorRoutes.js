const express = require("express");
const router = express.Router();

const Donor = require("../models/Donor");

// GET all donors
router.get("/", async (req, res) => {
  try {
    const donors = await Donor.find();
    res.json(donors);
  } catch (error) {
    console.error("Error fetching donors:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// SEARCH donors by blood group (route parameter)
router.get("/search/:bloodGroup", async (req, res) => {
  try {
    const { bloodGroup } = req.params;

    if (!bloodGroup || bloodGroup.trim() === "") {
      console.log("[SEARCH] Blood group parameter is empty");
      return res.status(400).json({
        success: false,
        message: "Blood group is required",
        data: [],
      });
    }

    // Normalize: trim whitespace and handle URL encoding
    const normalizedBloodGroup = decodeURIComponent(bloodGroup.trim());
    
    console.log(`[SEARCH] Searching for blood group: "${normalizedBloodGroup}"`);

    // Create case-insensitive regex query
    // Escape regex special characters to match literal + and -
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const escapedGroup = escapeRegex(normalizedBloodGroup);

    const query = {
      bloodGroup: { $regex: new RegExp(`^${escapedGroup}$`, "i") },
    };

    console.log(`[SEARCH] MongoDB query: ${JSON.stringify(query)}`);

    // Execute MongoDB query
    const donors = await Donor.find(query)
      .select("name bloodGroup city phone date availability address latitude longitude")
      .lean();

    console.log(`[SEARCH] Found ${donors.length} donor(s) for blood group "${normalizedBloodGroup}"`);

    return res.json({
      success: true,
      count: donors.length,
      data: donors,
      message: donors.length === 0 ? "No donors available" : "Donors found",
    });
  } catch (error) {
    console.error("[SEARCH] Error searching donors:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while searching donors",
      data: [],
      error: error.message,
    });
  }
});

// ADD donor
router.post("/", async (req, res) => {
  try {
    console.log(req.body);

    const donor = new Donor({
      name: req.body.name,
      bloodGroup: req.body.bloodGroup,
      city: req.body.city,
      phone: req.body.phone,
      date: req.body.date ? new Date(req.body.date) : null,
      availability: req.body.availability || "Available",
      latitude: req.body.latitude ? Number(req.body.latitude) : null,
      longitude: req.body.longitude ? Number(req.body.longitude) : null,
      address: req.body.address || "",
    });

    const savedDonor = await donor.save();

    res.status(201).json(savedDonor);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;